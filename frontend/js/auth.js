const Auth = {
  getToken() {
    return localStorage.getItem('token');
  },
  getUser() {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      return null;
    }
  },
  isLoggedIn() {
    return this.getToken() !== null && this.getUser() !== null;
  },
  isAdmin() {
    return this.getUser()?.role === 'admin';
  },
  save(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

// Shows/hides navbar items: data-show="guest" | "user" | "admin"
function updateNav() {
  const loggedIn = Auth.isLoggedIn();
  const admin = Auth.isAdmin();

  document.querySelectorAll('[data-show]').forEach((el) => {
    const who = el.dataset.show;
    const visible =
      (who === 'guest' && !loggedIn) ||
      (who === 'user' && loggedIn) ||
      (who === 'admin' && admin);
    el.classList.toggle('d-none', !visible);
  });

  const label = document.getElementById('nav-user');
  const user = Auth.getUser();
  label.textContent = loggedIn && user ? `${user.name} (${user.role})` : '';
}

function logout() {
  Auth.clear();
  updateNav();
  location.hash = '#/login';
}

document.getElementById('logout-btn').addEventListener('click', logout);
updateNav();