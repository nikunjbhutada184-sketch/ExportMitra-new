// ==============================================================
// DigiLocker Sandbox Testbed — Express Backend
// ==============================================================
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --------------- Configuration ---------------
const SANDBOX_BASE = process.env.SANDBOX_BASE_URL || 'https://api.sandbox.co.in';
const API_KEY = process.env.SANDBOX_API_KEY;
const API_SECRET = process.env.SANDBOX_API_SECRET;
const PORT = process.env.PORT || 3000;
const REDIRECT_URL = `http://localhost:${PORT}/callback.html`;

// --------------- In-Memory Token Cache ---------------
let cachedToken = null;
let tokenExpiresAt = 0;

// --------------- Helper: Sandbox API Fetch ---------------
async function sandboxFetch(endpoint, options = {}) {
  const url = `${SANDBOX_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    'x-api-key': API_KEY,
    ...options.headers,
  };

  console.log(`[Sandbox] ${options.method || 'GET'} ${url}`);

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text };
  }

  if (!res.ok) {
    console.error(`[Sandbox] Error ${res.status}:`, data);
    const err = new Error(data.message || `Sandbox API error: ${res.status}`);
    err.status = res.status;
    err.body = data;
    throw err;
  }

  return data;
}

// ==============================================================
// Route 1: Authenticate — Get JWT from Sandbox
// ==============================================================
app.post('/api/auth/token', async (req, res) => {
  try {
    // Return cached token if still valid (with 5-min buffer)
    if (cachedToken && Date.now() < tokenExpiresAt - 5 * 60 * 1000) {
      return res.json({ success: true, access_token: cachedToken, cached: true });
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
    // Sandbox tokens last 24h; we'll cache for 23h
    tokenExpiresAt = Date.now() + 23 * 60 * 60 * 1000;

    console.log('[Auth] JWT token obtained successfully');
    res.json({ success: true, access_token: cachedToken });
  } catch (err) {
    console.error('[Auth] Failed to get token:', err.message);
    res.status(err.status || 500).json({
      success: false,
      error: err.message,
      details: err.body,
    });
  }
});

// ==============================================================
// Route 2: Create DigiLocker Session
// ==============================================================
app.post('/api/session/create', async (req, res) => {
  try {
    // Ensure we have a valid token
    if (!cachedToken || Date.now() >= tokenExpiresAt) {
      // Auto-authenticate
      const authData = await sandboxFetch('/authenticate', {
        method: 'POST',
        headers: {
          'x-api-key': API_KEY,
          'x-api-secret': API_SECRET,
          'x-api-version': '1.0',
        },
      });
      cachedToken = authData.access_token;
      tokenExpiresAt = Date.now() + 23 * 60 * 60 * 1000;
    }

    const docTypes = req.body.doc_types || ['aadhaar', 'pan'];

    const data = await sandboxFetch('/kyc/digilocker/sessions/init', {
      method: 'POST',
      headers: {
        Authorization: cachedToken,
      },
      body: JSON.stringify({
        '@entity': 'in.co.sandbox.kyc.digilocker.session.request',
        flow: 'signin',
        doc_types: docTypes,
        redirect_url: REDIRECT_URL,
      }),
    });

    console.log('[Session] Created:', data);
    res.json({
      success: true,
      session_id: data.data?.session_id || data.session_id,
      authorization_url: data.data?.authorization_url || data.authorization_url,
      raw: data,
    });
  } catch (err) {
    console.error('[Session] Creation failed:', err.message);
    res.status(err.status || 500).json({
      success: false,
      error: err.message,
      details: err.body,
    });
  }
});

// ==============================================================
// Route 3: Check Session Status
// ==============================================================
app.get('/api/session/:id/status', async (req, res) => {
  try {
    if (!cachedToken) {
      return res.status(401).json({ success: false, error: 'Not authenticated. Call /api/auth/token first.' });
    }

    const { id } = req.params;
    const data = await sandboxFetch(`/kyc/digilocker/sessions/${id}/status`, {
      method: 'GET',
      headers: {
        Authorization: cachedToken,
      },
    });

    console.log('[Status]', id, '→', data);
    res.json({
      success: true,
      status: data.data?.status || data.status,
      raw: data,
    });
  } catch (err) {
    console.error('[Status] Check failed:', err.message);
    res.status(err.status || 500).json({
      success: false,
      error: err.message,
      details: err.body,
    });
  }
});

// ==============================================================
// Route 4: Fetch Document (Aadhaar / PAN)
// ==============================================================
app.get('/api/documents/:sessionId/:docType', async (req, res) => {
  try {
    if (!cachedToken) {
      return res.status(401).json({ success: false, error: 'Not authenticated.' });
    }

    const { sessionId, docType } = req.params;
    const data = await sandboxFetch(`/kyc/digilocker/sessions/${sessionId}/documents/${docType}`, {
      method: 'GET',
      headers: {
        Authorization: cachedToken,
      },
    });

    console.log(`[Document] ${docType} for session ${sessionId}:`, JSON.stringify(data).substring(0, 200));
    res.json({
      success: true,
      doc_type: docType,
      data: data.data || data,
      raw: data,
    });
  } catch (err) {
    console.error(`[Document] Fetch ${req.params.docType} failed:`, err.message);
    res.status(err.status || 500).json({
      success: false,
      error: err.message,
      details: err.body,
    });
  }
});

// ==============================================================
// Health Check
// ==============================================================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    configured: !!(API_KEY && API_SECRET),
    hasToken: !!cachedToken,
    tokenExpiry: tokenExpiresAt ? new Date(tokenExpiresAt).toISOString() : null,
  });
});

// ==============================================================
// Serve Frontend (fallback)
// ==============================================================
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/callback.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'callback.html'));
});

// ==============================================================
// Start Server
// ==============================================================
app.listen(PORT, () => {
  console.log('');
  console.log('╔════════════════════════════════════════════════════╗');
  console.log('║   DigiLocker Sandbox Testbed — Server Running     ║');
  console.log('╠════════════════════════════════════════════════════╣');
  console.log(`║   URL:    http://localhost:${PORT}                    ║`);
  console.log(`║   API:    ${SANDBOX_BASE}             ║`);
  console.log(`║   Key:    ${API_KEY ? API_KEY.substring(0, 8) + '...' : '❌ NOT SET'}                          ║`);
  console.log(`║   Secret: ${API_SECRET ? '✅ configured' : '❌ NOT SET'}                          ║`);
  console.log('╚════════════════════════════════════════════════════╝');
  console.log('');

  if (!API_KEY || !API_SECRET) {
    console.warn('⚠️  WARNING: SANDBOX_API_KEY and/or SANDBOX_API_SECRET not set in .env');
    console.warn('   Copy .env.example to .env and add your Sandbox.co.in credentials.');
  }
});
