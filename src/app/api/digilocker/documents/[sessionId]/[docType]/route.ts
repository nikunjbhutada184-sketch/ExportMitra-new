import { NextResponse } from 'next/server';
import { fetchDocument } from '@/lib/sandbox';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';

/**
 * Extracts human-readable fields from a DigiLocker document response.
 * Sandbox can return XML strings, base64, nested JSON, file URLs, etc.
 * This normaliser handles all known response shapes.
 */
function extractDocumentInfo(docType: string, rawData: any): {
  name: string;
  number: string;
  dob: string;
  address: string;
  gender: string;
  fileUrl: string | null;
  rawText: string;
} {
  const result = {
    name: '',
    number: '',
    dob: '',
    address: '',
    gender: '',
    fileUrl: null as string | null,
    rawText: JSON.stringify(rawData, null, 2),
  };

  // Try to find file URLs (Sandbox sometimes returns downloadable URLs)
  const files = rawData?.files || rawData?.data?.files || [];
  if (files.length > 0) {
    result.fileUrl = files[0].url || files[0].file_url || null;
    // Extract metadata from files
    const meta = files[0].metadata || {};
    result.name = meta.name || meta.full_name || meta.Name || '';
    result.number = meta.number || meta.id_number || meta.pan_number || meta.aadhaar_number || '';
    result.dob = meta.dob || meta.date_of_birth || meta.DOB || '';
    result.gender = meta.gender || meta.Gender || '';
    result.address = meta.address || meta.Address || '';
  }

  // Fallback: dig through top‑level fields
  if (!result.name) {
    result.name =
      rawData?.name || rawData?.full_name || rawData?.Name ||
      rawData?.data?.name || rawData?.data?.full_name || '';
  }
  if (!result.number) {
    result.number =
      rawData?.number || rawData?.id_number ||
      rawData?.pan_number || rawData?.aadhaar_number ||
      rawData?.data?.number || rawData?.data?.id_number ||
      rawData?.data?.pan_number || rawData?.data?.aadhaar_number || '';
  }
  if (!result.dob) {
    result.dob =
      rawData?.dob || rawData?.date_of_birth || rawData?.DOB ||
      rawData?.data?.dob || rawData?.data?.date_of_birth || '';
  }
  if (!result.gender) {
    result.gender = rawData?.gender || rawData?.data?.gender || '';
  }
  if (!result.address) {
    result.address = rawData?.address || rawData?.data?.address || '';
  }

  return result;
}

/**
 * Builds a simple text-based representation of a document for storage.
 * When pdfmake is available on the client this gets rendered into a proper PDF.
 * Server-side we store the raw data + a clean summary.
 */
function buildDocumentSummary(docType: string, info: ReturnType<typeof extractDocumentInfo>): string {
  const label = docType === 'aadhaar' ? 'Aadhaar Card' : 'PAN Card';
  const lines: string[] = [
    `=== ${label} — Fetched via DigiLocker ===`,
    '',
    `Name : ${info.name || 'N/A'}`,
    `Number : ${info.number || 'N/A'}`,
    `DOB : ${info.dob || 'N/A'}`,
  ];
  if (info.gender) lines.push(`Gender : ${info.gender}`);
  if (info.address) lines.push(`Address: ${info.address}`);
  lines.push('', `Source : DigiLocker via Sandbox.co.in`);
  lines.push(`Fetched: ${new Date().toISOString()}`);
  return lines.join('\n');
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sessionId: string; docType: string }> }
) {
  const resolvedParams = await params;
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { sessionId, docType } = resolvedParams;
    const validDocTypes = ['aadhaar', 'pan'];
    if (!validDocTypes.includes(docType)) {
      return NextResponse.json(
        { success: false, error: `Invalid doc type: ${docType}. Must be one of: ${validDocTypes.join(', ')}` },
        { status: 400 }
      );
    }

    // Fetch from Sandbox
    const result = await fetchDocument(sessionId, docType);
    const info = extractDocumentInfo(docType, result.data);
    const summary = buildDocumentSummary(docType, info);

    const docLabel = docType === 'aadhaar' ? 'Aadhaar Card' : 'PAN Card';
    const docTypeName = docType === 'aadhaar' ? 'Aadhaar' : 'PAN';

    // ---- Save document to DB ----
    const existingDoc = await prisma.document.findFirst({
      where: {
        userId: session.id,
        type: docTypeName,
        requestedFrom: 'digilocker',
      },
    });

    if (existingDoc) {
      // Update existing
      await prisma.document.update({
        where: { id: existingDoc.id },
        data: {
          status: 'completed',
          fileUrl: info.fileUrl,
          remarks: summary,
          updatedAt: new Date(),
        },
      });
    } else {
      // Create new
      await prisma.document.create({
        data: {
          userId: session.id,
          uploadedById: session.id,
          name: docLabel,
          type: docTypeName,
          status: 'completed',
          fileUrl: info.fileUrl,
          remarks: summary,
          requestedFrom: 'digilocker',
        },
      });
    }

    // ---- Auto-mark matching checklist items as completed ----
    const checklistItems = await prisma.checklistItem.findMany({
      where: {
        userId: session.id,
        OR: [
          { title: { contains: docType === 'aadhaar' ? 'Aadhaar' : 'PAN' } },
          { linkedDocType: docTypeName },
        ],
      },
    });

    for (const item of checklistItems) {
      await prisma.checklistItem.update({
        where: { id: item.id },
        data: { docStatus: 'available', completed: true },
      });
    }

    // ---- Create or update DocumentRequest for CA portal ----
    const existingRequest = await prisma.documentRequest.findFirst({
      where: {
        userId: session.id,
        documentType: docTypeName,
      },
    });

    if (existingRequest) {
      await prisma.documentRequest.update({
        where: { id: existingRequest.id },
        data: {
          status: 'final-uploaded',
          finalDocUrl: info.fileUrl,
          finalDocName: `${docLabel} (DigiLocker)`,
          remarks: `Fetched via DigiLocker on ${new Date().toLocaleDateString()}.\n\n${summary}`,
          updatedAt: new Date(),
        },
      });
    } else {
      await prisma.documentRequest.create({
        data: {
          userId: session.id,
          documentType: docTypeName,
          documentName: docLabel,
          status: 'final-uploaded',
          finalDocUrl: info.fileUrl,
          finalDocName: `${docLabel} (DigiLocker)`,
          remarks: `Fetched via DigiLocker on ${new Date().toLocaleDateString()}.\n\n${summary}`,
        },
      });
    }

    // ---- Create notification ----
    await prisma.notification.create({
      data: {
        userId: session.id,
        title: `${docLabel} fetched via DigiLocker`,
        message: `Your ${docLabel} has been successfully fetched from DigiLocker and saved to your documents.`,
        type: 'success',
        link: '/compliance',
      },
    });

    console.log(`[DigiLocker] ${docType} fetched and saved for user ${session.id}`);

    return NextResponse.json({
      success: true,
      doc_type: docType,
      info: {
        name: info.name,
        number: info.number,
        dob: info.dob,
        gender: info.gender,
        address: info.address,
        fileUrl: info.fileUrl,
      },
      summary,
    });
  } catch (err: any) {
    console.error(`[DigiLocker Document] Fetch failed:`, err.message);
    return NextResponse.json(
      { success: false, error: err.message, details: err.body },
      { status: err.status || 500 }
    );
  }
}
