document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const msg = document.getElementById('loginMessage');

  try {
    const data = await apiRequest('/auth/login', 'POST', { email, password });
    localStorage.setItem('token', data.token);
    window.location.href = 'dashboard.html';
  } catch (err) {
    console.error(err);
    msg.textContent = 'Login failed. Check your credentials.';
  }
});

document.getElementById('registerForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const msg = document.getElementById('registerMessage');

  try {
    const data = await apiRequest('/auth/register', 'POST', { email, password });
    localStorage.setItem('token', data.token);
    window.location.href = 'dashboard.html';
  } catch (err) {
    console.error(err);
    msg.textContent = 'Registration failed. Check your credentials.';
  }
});
