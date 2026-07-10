import { Platform } from "react-native";
import Constants from "expo-constants";

const BACKEND_PORT = 3000;

// Auto-detects the right host for the Android emulator/device Expo Go is
// currently running on (read from the dev server's own host URI).
function resolveApiBaseUrl() {
  const hostUri = Constants.expoConfig?.hostUri || Constants.expoGoConfig?.debuggerHost;
  const host = hostUri ? hostUri.split(":")[0] : null;
  if (host) return `http://${host}:${BACKEND_PORT}/api`;

  // Fallback if hostUri isn't available (e.g. a production build):
  // Android emulator loopback alias, since "localhost" there means the emulator itself.
  return Platform.OS === "android" ? `http://10.0.2.2:${BACKEND_PORT}/api` : `http://localhost:${BACKEND_PORT}/api`;
}

export const API_BASE_URL = resolveApiBaseUrl();

let authToken = null;

export function setAuthToken(token) {
  authToken = token;
}

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth && authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message = (data && data.error) || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export const apiClient = {
  get: (path) => request(path),
  post: (path, body, opts) => request(path, { method: "POST", body, ...opts }),
  patch: (path, body) => request(path, { method: "PATCH", body }),
  delete: (path) => request(path, { method: "DELETE" }),
};
