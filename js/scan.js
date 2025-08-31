const video = document.getElementById('camera');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const syncBtn = document.getElementById('syncBtn');
const resultCard = document.getElementById('resultCard');
const scanStatus = document.getElementById('scanStatus');
const scanDetails = document.getElementById('scanDetails');

const manualInput = document.getElementById('manualCode');
const manualVerify = document.getElementById('manualVerify');

let stream = null;
let scanning = false;
let rafId = null;
let detector = null;

async function setupCamera() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    video.srcObject = stream;
    await video.play();
  } catch (err) {
    console.error('Camera error', err);
    alert('Unable to access camera. Use manual input.');
  }
}

async function initDetector() {
  if ('BarcodeDetector' in window) {
    const formats = ['qr_code'];
    detector = new window.BarcodeDetector({ formats });
  } else {
    detector = null; // fallback: manual only to keep vanilla
    console.warn('BarcodeDetector not supported; use manual input or add a JS QR library.');
  }
}

async function verifyCode(code) {
  const token = localStorage.getItem('token');
  try {
    const res = await apiRequest(`/tags/${encodeURIComponent(code)}/verify`, 'GET', null, token);
    resultCard.classList.remove('hidden');
    setResult(scanStatus, scanDetails, !!res.valid, res.message || `code: ${code}`);
  } catch (err) {
    // Offline or server error: queue for later
    await queueVerification({ code });
    resultCard.classList.remove('hidden');
    scanStatus.textContent = '⏳ Offline — queued for verification';
    scanStatus.className = 'text-amber-600 font-semibold';
    scanDetails.textContent = `Stored locally. Will sync when you are back online.`;
  }
}

async function scanLoop() {
  if (!scanning || !detector) return;
  try {
    const bitmaps = await createImageBitmap(video);
    const [barcode] = await detector.detect(bitmaps);
    if (barcode && barcode.rawValue) {
      scanning = false;
      await verifyCode(barcode.rawValue);
    }
  } catch (e) {
    // ignore frame errors
  } finally {
    if (scanning) rafId = requestAnimationFrame(scanLoop);
  }
}

startBtn?.addEventListener('click', async () => {
  await setupCamera();
  await initDetector();
  scanning = true;
  scanLoop();
});

stopBtn?.addEventListener('click', () => {
  scanning = false;
  if (rafId) cancelAnimationFrame(rafId);
  if (stream) stream.getTracks().forEach(t => t.stop());
});

manualVerify?.addEventListener('click', async () => {
  const code = manualInput.value.trim();
  if (code) await verifyCode(code);
});

syncBtn?.addEventListener('click', async () => {
  const token = localStorage.getItem('token');
  const res = await flushQueue(token);
  alert(`Synced ${res.sent} queued item(s).`);
});
