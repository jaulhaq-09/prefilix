/**
 * Profilix API Client & Shared Utilities
 */
const ProfilixAPI = (function() {
  const API_BASE = window.location.origin.includes('5000') || window.location.origin.includes('localhost') 
    ? '' 
    : 'http://localhost:5000';

  function getToken() {
    return localStorage.getItem('profilix_token');
  }

  function getUser() {
    try {
      return JSON.parse(localStorage.getItem('profilix_user') || 'null');
    } catch (e) {
      return null;
    }
  }

  function setAuth(token, user) {
    if (token) localStorage.setItem('profilix_token', token);
    if (user) localStorage.setItem('profilix_user', JSON.stringify(user));
  }

  function clearAuth() {
    localStorage.removeItem('profilix_token');
    localStorage.removeItem('profilix_user');
  }

  async function request(endpoint, options = {}) {
    const url = API_BASE + endpoint;
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    const token = getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, { ...options, headers });
      const data = await response.json();
      return { ok: response.ok, status: response.status, data };
    } catch (err) {
      console.warn('API request failed, fallback mode available:', err);
      return { ok: false, status: 0, data: { success: false, message: 'Server unreachable. Ensure backend is running.' } };
    }
  }

  // Auth Methods
  async function login(email, password) {
    const res = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (res.ok && res.data.token) {
      setAuth(res.data.token, res.data.user);
    }
    return res;
  }

  async function register(fullname, email, password, avatar) {
    const res = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullname, email, password, avatar })
    });
    if (res.ok && res.data.token) {
      setAuth(res.data.token, res.data.user);
    }
    return res;
  }

  async function getMe() {
    return await request('/api/auth/me');
  }

  function logout() {
    clearAuth();
    window.location.reload();
  }

  // People & Categories Methods
  async function getCategories() {
    return await request('/api/people/categories');
  }

  async function getPeople(category = '', search = '') {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (search) params.append('search', search);
    return await request(`/api/people?${params.toString()}`);
  }

  // Bookmarks Methods
  async function getBookmarks() {
    return await request('/api/bookmarks');
  }

  async function addBookmark(title, url, category = '', notes = '') {
    return await request('/api/bookmarks', {
      method: 'POST',
      body: JSON.stringify({ title, url, category, notes })
    });
  }

  async function deleteBookmark(id) {
    return await request(`/api/bookmarks/${id}`, {
      method: 'DELETE'
    });
  }

  // Generate SVG avatar placeholder for missing images
  function getPlaceholderAvatar(name) {
    const cleanName = (name || 'P').trim();
    const initials = cleanName
      .split(' ')
      .slice(0, 2)
      .map(w => w[0] ? w[0].toUpperCase() : '')
      .join('') || 'P';

    const colors = ['#0077b6', '#0096c7', '#00b4d8', '#48cae4', '#2a9d8f', '#e76f51', '#7209b7', '#3f37c9'];
    let hash = 0;
    for (let i = 0; i < cleanName.length; i++) {
      hash = cleanName.charCodeAt(i) + ((hash << 5) - hash);
    }
    const color = colors[Math.abs(hash) % colors.length];

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
        <rect width="160" height="160" rx="20" fill="${color}" />
        <text x="50%" y="54%" font-family="Segoe UI, Arial, sans-serif" font-size="52" font-weight="700" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">${initials}</text>
      </svg>
    `.trim();

    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  // Initialize unified navbar auth info and fallback handlers
  function initPage() {
    // 1. Image fallback handlers
    document.querySelectorAll('.profile-card img, img.profile-modal-img').forEach(img => {
      const alt = img.getAttribute('alt') || 'Icon';
      img.onerror = function() {
        this.onerror = null;
        this.src = getPlaceholderAvatar(alt);
      };
      if (!img.getAttribute('src') || img.getAttribute('src').includes('famous-people')) {
        img.src = getPlaceholderAvatar(alt);
      }
    });

    // 2. Render navbar user badge
    const navbar = document.querySelector('.navbar');
    if (navbar && !navbar.querySelector('.user-auth-badge')) {
      const user = getUser();
      const badgeContainer = document.createElement('div');
      badgeContainer.className = 'user-auth-badge';
      badgeContainer.style.cssText = 'display:flex;align-items:center;gap:12px;margin-left:auto;';

      if (user) {
        badgeContainer.innerHTML = `
          <div style="display:flex;align-items:center;gap:8px;background:rgba(255,255,255,0.15);padding:5px 12px;border-radius:20px;">
            <img src="${user.avatar || 'https://emojiapi.dev/api/v1/1f464/64.png'}" alt="Avatar" style="width:26px;height:26px;border-radius:50%;object-fit:cover;">
            <span style="font-weight:600;font-size:0.95rem;color:#fff;">${user.fullname.split(' ')[0]}</span>
          </div>
          <button id="logoutBtn" style="background:#ff4d4d;color:#fff;border:none;border-radius:14px;padding:6px 14px;font-size:0.88rem;font-weight:700;cursor:pointer;">Log Out</button>
        `;
        navbar.appendChild(badgeContainer);
        document.getElementById('logoutBtn').onclick = logout;
      } else {
        badgeContainer.innerHTML = `
          <a href="home.html" style="background:#fff;color:#0077b6;text-decoration:none;font-weight:700;font-size:0.9rem;padding:7px 16px;border-radius:18px;box-shadow:0 2px 6px rgba(0,0,0,0.1);transition:transform .15s;">Sign In</a>
          <a href="register.html" style="background:rgba(255,255,255,0.2);color:#fff;text-decoration:none;font-weight:600;font-size:0.9rem;padding:7px 14px;border-radius:18px;border:1px solid rgba(255,255,255,0.6);">Sign Up</a>
        `;
        navbar.appendChild(badgeContainer);
      }
    }
  }

  document.addEventListener('DOMContentLoaded', initPage);

  return {
    API_BASE,
    getToken,
    getUser,
    setAuth,
    clearAuth,
    login,
    register,
    getMe,
    logout,
    getCategories,
    getPeople,
    getBookmarks,
    addBookmark,
    deleteBookmark,
    getPlaceholderAvatar,
    initPage
  };
})();

window.ProfilixAPI = ProfilixAPI;
