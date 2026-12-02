/**
 * A tiny wrapper around fetch() used by every API call.
 *
 * It:
 *  - prefixes the API base URL
 *  - sends/receives JSON
 *  - turns HTTP errors into an ApiRequestError with a readable message
 *    (and the per-field validation errors from the backend, if any)
 */
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const SERVER_UNREACHABLE =
  'Cannot reach the server. Make sure the backend is running (npm run dev in the backend folder).';

export class ApiRequestError extends Error {
  constructor(message, status, fieldErrors = []) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.fieldErrors = fieldErrors; // [{ field: 'company', message: '...' }]
  }
}

export async function apiRequest(path, { method = 'GET', body, signal } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      signal,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error; // request was cancelled on purpose
    throw new ApiRequestError(SERVER_UNREACHABLE, 0);
  }

  // 204 No Content (e.g. after DELETE) has no body to parse.
  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // No JSON body + 5xx usually means the dev proxy could not reach Express.
    const message =
      data?.message || (response.status >= 500 ? SERVER_UNREACHABLE : `Request failed (${response.status})`);
    throw new ApiRequestError(message, response.status, data?.errors);
  }

  return data;
}
