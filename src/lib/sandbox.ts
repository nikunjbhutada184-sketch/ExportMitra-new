/**
 * Sandbox.co.in — Shared server-side helper for DigiLocker integration.
 * Ported from Digilockerdemo/server.js into a reusable module.
 *
 * ⚠️  This file must ONLY be imported in server-side code (API routes).
 *     It reads process.env secrets that are never exposed to the client.
 */

// --------------- Configuration ---------------
const SANDBOX_BASE = process.env.SANDBOX_BASE_URL || 'https://api.sandbox.co.in';
const API_KEY = process.env.SANDBOX_API_KEY || '';
const API_SECRET = process.env.SANDBOX_API_SECRET || '';
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

// --------------- In-Memory Token Cache ---------------
let cachedToken: string | null = null;
let tokenExpiresAt = 0;

// --------------- Generic Sandbox Fetch ---------------
export async function sandboxFetch(endpoint: string, options: { method?: string; headers?: Record<string, string>; body?: string } = {}) {
  const url = `${SANDBOX_BASE}${endpoint}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-api-key': API_KEY,
    ...(options.headers || {}),
  };

  console.log(`[Sandbox] ${options.method || 'GET'} ${url}`);

  const res = await fetch(url, { ...options, headers });
  const text = await res.text();

  let data: any;
  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text };
  }

  if (!res.ok) {
    console.error(`[Sandbox] Error ${res.status}:`, data);
    const err: any = new Error(data.message || `Sandbox API error: ${res.status}`);
    err.status = res.status;
    err.body = data;
    throw err;
  }

  return data;
}

// --------------- Get / Refresh Auth Token ---------------
export async function getAuthToken(): Promise<string> {
  // Return cached token if still valid (5-min buffer)
  if (cachedToken && Date.now() < tokenExpiresAt - 5 * 60 * 1000) {
    console.log('[Auth] Using cached JWT token');
    return cachedToken;
  }

  const data = await sandboxFetch('/authenticate', {
    method: 'POST',
    headers: {
      'x-api-key': API_KEY,
      'x-api-secret': API_SECRET,
      'x-api-version': '1.0',
    },
  });

  cachedToken = data.access_token;
  // Sandbox tokens last 24h; cache for 23h
  tokenExpiresAt = Date.now() + 23 * 60 * 60 * 1000;

  console.log('[Auth] JWT token obtained successfully');
  return cachedToken!;
}

// --------------- Create DigiLocker Session ---------------
export async function createDigiLockerSession(docTypes: string[] = ['aadhaar', 'pan']) {
  const token = await getAuthToken();
  const redirectUrl = `${BASE_URL}/kyc-callback`;

  const data = await sandboxFetch('/kyc/digilocker/sessions/init', {
    method: 'POST',
    headers: { Authorization: token },
    body: JSON.stringify({
      '@entity': 'in.co.sandbox.kyc.digilocker.session.request',
      flow: 'signin',
      doc_types: docTypes,
      redirect_url: redirectUrl,
    }),
  });

  return {
    session_id: data.data?.session_id || data.session_id,
    authorization_url: data.data?.authorization_url || data.authorization_url,
    raw: data,
  };
}

// --------------- Check Session Status ---------------
export async function checkSessionStatus(sessionId: string) {
  const token = await getAuthToken();

  const data = await sandboxFetch(`/kyc/digilocker/sessions/${sessionId}/status`, {
    method: 'GET',
    headers: { Authorization: token },
  });

  return {
    status: data.data?.status || data.status,
    raw: data,
  };
}

// --------------- Fetch Document ---------------
export async function fetchDocument(sessionId: string, docType: string) {
  const token = await getAuthToken();

  const data = await sandboxFetch(`/kyc/digilocker/sessions/${sessionId}/documents/${docType}`, {
    method: 'GET',
    headers: { Authorization: token },
  });

  return {
    doc_type: docType,
    data: data.data || data,
    raw: data,
  };
}

// --------------- Check if sandbox is configured ---------------
export function isSandboxConfigured(): boolean {
  return !!(API_KEY && API_SECRET);
}
