// apiFetch: the one function that calls our Express API.
// It adds the API address and the login token, and throws an Error
// with the server's message when the answer is not ok.
const API_URL = import.meta.env.VITE_API_URL;

// Examples:
//   apiFetch('/api/items')
//   apiFetch('/api/items', { method: 'POST', body: JSON.stringify(form) })
export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { ...options.headers };

  // JSON bodies need this header. A photo (FormData) sets its own.
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  // Send the login token if we have one
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  // 204 means "done, nothing to send back" (after a delete)
  if (res.status === 204) {
    return null;
  }

  const data = await res.json();
  if (!res.ok) {
    // Our API always answers errors as { error: 'message' }
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}
