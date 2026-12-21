// Change only this line when the app is deployed (Milestone 5).
const API_BASE = 'http://localhost/webProjectAlemJarebica/backend';

class ApiError extends Error {
  constructor(status, message, handled = false) {
    super(message);
    this.status = status;
    this.handled = handled; // true = an alert was already shown
  }
}

function showAlert(message, type = 'danger') {
  const box = document.getElementById('alerts');
  const div = document.createElement('div');
  div.className = `alert alert-${type} alert-dismissible fade show`;
  div.setAttribute('role', 'alert');
  div.textContent = message;

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'btn-close';
  close.setAttribute('data-bs-dismiss', 'alert');
  div.appendChild(close);

  box.appendChild(div);
  setTimeout(() => div.remove(), 6000);
}

// Prevents HTML injection when we print text that came from the database.
function escapeHtml(value) {
  const div = document.createElement('div');
  div.textContent = value ?? '';
  return div.innerHTML;
}

// Pages call this in catch blocks. Errors already shown by api() are skipped.
function handleError(error) {
  if (!error.handled) {
    showAlert(error.message || 'Something went wrong.');
  }
}

async function api(method, path, body = null) {
  const headers = { Accept: 'application/json' };
  if (body !== null) {
    headers['Content-Type'] = 'application/json';
  }
  const token = Auth.getToken();
  if (token) {
    headers['Authorization'] = 'Bearer ' + token;
  }

  let response;
  try {
    response = await fetch(API_BASE + path, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined
    });
  } catch {
    showAlert('Cannot reach the server. Is Apache running?');
    throw new ApiError(0, 'Network error', true);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // empty or non-JSON body
  }

  // 401 on login/register just means wrong data, the form shows that itself.
  if (response.status === 401 && !path.startsWith('/auth/')) {
    Auth.clear();
    updateNav();
    showAlert('Your session has expired. Please log in again.', 'warning');
    location.hash = '#/login';
    throw new ApiError(401, data?.error ?? 'Unauthorized', true);
  }

  if (response.status === 403) {
    const message = data?.error ?? 'You do not have permission to do this.';
    showAlert(message);
    throw new ApiError(403, message, true);
  }

  if (!response.ok) {
    throw new ApiError(response.status, data?.error ?? 'Request failed.');
  }

  return data;
}

const Api = {
  get: (path) => api('GET', path),
  post: (path, body) => api('POST', path, body),
  put: (path, body) => api('PUT', path, body),
  delete: (path) => api('DELETE', path)
};