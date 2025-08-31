// Configure your backend base URL
const API_BASE = localStorage.getItem('API_BASE') || 'http://localhost:5000';

async function apiRequest(endpoint, method = 'GET', body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  const auth = token || localStorage.getItem('token');
  if (auth) headers['Authorization'] = `Bearer ${auth}`;

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  });

  if (!res.ok) {
    const text = await res.text().catch(()=>'')
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }
  return res.json();
}
