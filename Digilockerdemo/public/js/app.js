// ==============================================================
// DigiLocker Sandbox Testbed — Frontend Logic
// ==============================================================

const API_BASE = ''; // Same origin

// ---- State ----
let currentSessionId = null;
let isProcessing = false;

// ============================================================
// Toast Notifications
// ============================================================
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;

  const icons = { success: '✅', error: '❌', info: 'ℹ️', warn: '⚠️' };
  toast.innerHTML = `<span>${icons[type] || ''}</span> <span>${message}</span>`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast-exit');
    setTimeout(() => toast.remove(), 300);
  }, 4500);
}

// ============================================================
// Activity Log
// ============================================================
function log(message, type = '') {
  const console = document.getElementById('logConsole');
  const entry = document.createElement('div');
  entry.className = `log-entry ${type ? 'log-entry--' + type : ''}`;

  const now = new Date();
  const time = now.toLocaleTimeString('en-IN', { hour12: false });

  entry.innerHTML = `
    <span class="log-entry__time">[${time}]</span>
    <span class="log-entry__msg">${message}</span>
  `;

  console.appendChild(entry);
  console.scrollTop = console.scrollHeight;
}

// ============================================================
// Step Timeline
// ============================================================
function setStep(activeStep) {
  for (let i = 1; i <= 4; i++) {
    const stepEl = document.getElementById(`step${i}`);
    stepEl.classList.remove('step--active', 'step--done');

    if (i < activeStep) {
      stepEl.classList.add('step--done');
    } else if (i === activeStep) {
      stepEl.classList.add('step--active');
    }
  }

  for (let i = 1; i <= 3; i++) {
    const conn = document.getElementById(`conn${i}-${i + 1}`);
    if (conn) {
      conn.classList.toggle('step__connector--done', i < activeStep);
    }
  }
}

// ============================================================
// Status Bar
// ============================================================
function setStatus(id, dotClass, text) {
  const dotEl = document.getElementById(`statusDot${id}`);
  const textEl = document.getElementById(`status${id}`);

  dotEl.className = `status-dot status-dot--${dotClass}`;
  textEl.textContent = text;
}

// ============================================================
// Document Card Status
// ============================================================
function setDocStatus(docType, status, label) {
  const el = document.getElementById(`status${docType}`);
  el.className = `doc-card__status doc-card__status--${status}`;

  const dotClass = {
    pending: 'info',
    loading: 'info',
    success: 'ok',
    error: 'err',
  }[status] || 'info';

  el.innerHTML = `<span class="status-dot status-dot--${dotClass}" style="width:6px;height:6px;"></span> ${label}`;
}

// ============================================================
// Health Check (on page load)
// ============================================================
async function checkHealth() {
  try {
    const res = await fetch(`${API_BASE}/api/health`);
    const data = await res.json();

    if (data.status === 'ok') {
      setStatus('Server', 'ok', 'Server: online');
      log('Server is online and responding.', 'success');

      if (data.configured) {
        setStatus('Auth', 'warn', 'Auth: keys configured');
        log('API keys detected in .env', 'info');
      } else {
        setStatus('Auth', 'err', 'Auth: keys missing!');
        log('⚠️ SANDBOX_API_KEY / SANDBOX_API_SECRET not found in .env!', 'error');
        showToast('API keys not configured! Add them to .env file.', 'error');
      }

      if (data.hasToken) {
        setStatus('Auth', 'ok', 'Auth: token active');
        log('JWT token already cached.', 'success');
      }
    }
  } catch (err) {
    setStatus('Server', 'err', 'Server: offline');
    log(`Server unreachable: ${err.message}`, 'error');
    showToast('Backend server is not running!', 'error');
  }
}

// ============================================================
// Main Flow: Start DigiLocker
// ============================================================
async function startDigiLockerFlow() {
  if (isProcessing) return;
  isProcessing = true;

  const btn = document.getElementById('btnStart');
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner"></div> Processing…';

  try {
    // --- Step 1: Authenticate ---
    setStep(1);
    log('Step 1: Authenticating with Sandbox.co.in…', 'info');
    setStatus('Auth', 'warn', 'Auth: authenticating…');

    const authRes = await fetch(`${API_BASE}/api/auth/token`, { method: 'POST' });
    const authData = await authRes.json();

    if (!authData.success) {
      throw new Error(authData.error || 'Authentication failed');
    }

    setStatus('Auth', 'ok', `Auth: ✅ token obtained${authData.cached ? ' (cached)' : ''}`);
    log(`JWT token obtained ${authData.cached ? '(from cache)' : '(fresh)'}`, 'success');
    showToast('Authentication successful!', 'success');

    // --- Step 2: Create Session ---
    setStep(2);
    log('Step 2: Creating DigiLocker session…', 'info');
    setStatus('Session', 'warn', 'Session: creating…');

    const sessionRes = await fetch(`${API_BASE}/api/session/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ doc_types: ['aadhaar', 'pan'] }),
    });
    const sessionData = await sessionRes.json();

    if (!sessionData.success) {
      throw new Error(sessionData.error || 'Session creation failed');
    }

    currentSessionId = sessionData.session_id;
    const authUrl = sessionData.authorization_url;

    if (!currentSessionId || !authUrl) {
      log('Response: ' + JSON.stringify(sessionData.raw, null, 2), 'info');
      throw new Error('Missing session_id or authorization_url in response. Check the raw response in the log.');
    }

    // Store session ID for callback page
    localStorage.setItem('dl_session_id', currentSessionId);

    setStatus('Session', 'ok', `Session: ${currentSessionId.substring(0, 12)}…`);
    log(`Session created: ${currentSessionId}`, 'success');
    log(`Authorization URL: ${authUrl}`, 'info');
    showToast('Session created! Redirecting to DigiLocker…', 'success');

    setDocStatus('Aadhaar', 'loading', 'Awaiting consent…');
    setDocStatus('Pan', 'loading', 'Awaiting consent…');

    // --- Step 3: Redirect to DigiLocker ---
    setStep(3);
    log('Step 3: Redirecting to DigiLocker for user consent…', 'info');

    // Short delay so user sees the status before redirect
    await new Promise(r => setTimeout(r, 1500));

    window.location.href = authUrl;
  } catch (err) {
    console.error('Flow error:', err);
    log(`❌ Error: ${err.message}`, 'error');
    showToast(err.message, 'error');
    setStatus('Session', 'err', 'Session: failed');

    btn.disabled = false;
    btn.innerHTML = '🔄 Retry DigiLocker Flow';
    isProcessing = false;
  }
}

// ============================================================
// Check for returning from callback (if navigated back)
// ============================================================
function checkForCompletedSession() {
  const stored = localStorage.getItem('dl_session_completed');
  if (stored) {
    try {
      const data = JSON.parse(stored);
      localStorage.removeItem('dl_session_completed');
      log('Found completed session from callback.', 'success');
      showToast('Documents were fetched! Check results.', 'success');
      setStep(4);
      // Could render results here too
    } catch (e) {
      // ignore
    }
  }
}

// ============================================================
// Initialize on page load
// ============================================================
window.addEventListener('DOMContentLoaded', () => {
  setStatus('Server', 'warn', 'Server: checking…');
  setStatus('Auth', 'warn', 'Auth: pending');
  setStatus('Session', 'info', 'Session: none');
  checkHealth();
  checkForCompletedSession();
});
