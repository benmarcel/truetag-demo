// Minimal IndexedDB helper for an 'offline' database with a 'verifyQueue' store
const DB_NAME = 'truetag-offline';
const DB_VERSION = 1;
const STORE = 'verifyQueue';

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function queueVerification(payload) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).add({ createdAt: Date.now(), payload });
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

async function readAllQueue() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

async function clearQueue() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).clear();
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

function setResult(statusEl, detailsEl, ok, text) {
  statusEl.textContent = ok ? '✅ Tag is VALID' : '❌ Tag is INVALID';
  statusEl.className = ok ? 'text-emerald-700 font-semibold' : 'text-red-600 font-semibold';
  detailsEl.textContent = text || '';
}

window.addEventListener('online', () => document.body.classList.remove('offline'));
window.addEventListener('offline', () => document.body.classList.add('offline'));

async function flushQueue(token) {
  const items = await readAllQueue();
  if (!items.length) return { sent: 0 };
  let sent = 0;
  for (const item of items) {
    try {
      await apiRequest(`/tags/${encodeURIComponent(item.payload.code)}/verify`, 'GET', null, token);
      sent++;
    } catch (e) {
      console.warn('Flush failed for item', item, e);
    }
  }
  if (sent) await clearQueue();
  return { sent };
}
