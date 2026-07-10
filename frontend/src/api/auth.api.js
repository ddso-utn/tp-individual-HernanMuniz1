import { apiClient } from "./client";

export function register({ name, email, password, role }) {
  return apiClient.post("/auth/register", { name, email, password, role }, { auth: false });
}

export function login({ email, password }) {
  return apiClient.post("/auth/login", { email, password }, { auth: false });
}

export function getMe() {
  return apiClient.get("/users/me");
}

export function updateMe({ name, role }) {
  return apiClient.patch("/users/me", { name, role });
}
