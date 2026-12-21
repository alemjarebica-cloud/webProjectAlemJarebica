// access: 'guest' = only for logged-out users, 'user' = any logged-in user, 'admin' = admins only
const routes = {
  '/login': { file: 'views/login.html', access: 'guest' },
  '/register': { file: 'views/register.html', access: 'guest' },
  '/dashboard': { file: 'views/dashboard.html', access: 'user' },
  '/quizzes': { file: 'views/quizzes.html', access: 'user' },
  '/quiz': { file: 'views/quiz.html', access: 'user' },
  '/result': { file: 'views/result.html', access: 'user' },
  '/leaderboard': { file: 'views/leaderboard.html', access: 'user' },
  '/profile': { file: 'views/profile.html', access: 'user' },
  '/admin/quizzes': { file: 'views/admin-quizzes.html', access: 'admin' },
  '/admin/categories-users': { file: 'views/admin-categories-users.html', access: 'admin' },
  '/admin/import': { file: 'views/admin-import.html', access: 'admin' },
  '/admin/attempts': { file: 'views/admin-attempts.html', access: 'admin' }
};

// Each page registers its code here: Pages['/quizzes'] = { init(params) {...} }
const Pages = {};

function parseHash() {
  const fallback = Auth.isLoggedIn() ? '/dashboard' : '/login';
  const raw = location.hash.slice(1) || fallback;
  const [path, query = ''] = raw.split('?');
  return { path, params: new URLSearchParams(query) };
}

async function loadRoute() {
  const { path, params } = parseHash();
  const route = routes[path];
  const app = document.getElementById('app');

  if (!route) {
    app.innerHTML = '<h2>404 - Page not found</h2>';
    return;
  }

  // Route guard. This is only for user experience, the real protection is on the server.
  if (route.access === 'guest' && Auth.isLoggedIn()) {
    location.hash = '#/dashboard';
    return;
  }
  if (route.access !== 'guest' && !Auth.isLoggedIn()) {
    location.hash = '#/login';
    return;
  }
  if (route.access === 'admin' && !Auth.isAdmin()) {
    showAlert('This page is for administrators only.');
    location.hash = '#/dashboard';
    return;
  }

  const response = await fetch(route.file, { cache: 'no-store' });
  app.innerHTML = await response.text();

  if (Pages[path]) {
    await Pages[path].init(params);
  }
}

window.addEventListener('hashchange', loadRoute);
window.addEventListener('load', loadRoute);