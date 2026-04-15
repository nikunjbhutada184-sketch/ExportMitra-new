import { NextRequest, NextResponse } from "next/server";
import { getExportDocuments } from "@/lib/getExportDocuments";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { hsCode, productName, country } = body;

    if (!hsCode || !productName || !country) {
      return NextResponse.json(
        { error: "hsCode, productName, and country are required." },
        { status: 400 }
      );
    }

    const result = await getExportDocuments(hsCode, productName, country);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Something went wrong while generating export documents." },
      { status: 500 }
    );
  }
}