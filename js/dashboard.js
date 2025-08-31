async function loadDashboard() {
  const token = localStorage.getItem('token');

  const [stats, scans] = await Promise.all([
    apiRequest('/dashboard/stats', 'GET', null, token),
    apiRequest('/dashboard/scans', 'GET', null, token)
  ]);

  // Chart.js
  const ctx = document.getElementById('scanChart');
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: stats.labels || [],
      datasets: [{
        label: 'Scans',
        data: stats.values || [],
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });

  // Table
  const tbody = document.getElementById('scanTable');
  tbody.innerHTML = '';
  (scans || []).forEach(s => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="py-2 px-4">${s.tag}</td>
      <td class="py-2 px-4">${s.status}</td>
      <td class="py-2 px-4">${new Date(s.timestamp).toLocaleString()}</td>
    `;
    tbody.appendChild(tr);
  });
}

function logout() {
  localStorage.removeItem('token');
  window.location.replace('index.html');
}

document.getElementById('refreshBtn')?.addEventListener('click', loadDashboard);
window.addEventListener('load', loadDashboard);
