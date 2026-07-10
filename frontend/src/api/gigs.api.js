import { apiClient } from "./client";

export function listGigs({ q, categoryId, sortBy, order } = {}) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (categoryId) params.set("categoryId", categoryId);
  if (sortBy) params.set("sortBy", sortBy);
  if (order) params.set("order", order);
  const query = params.toString();
  return apiClient.get(`/gigs${query ? `?${query}` : ""}`);
}

export function getGig(id) {
  return apiClient.get(`/gigs/${id}`);
}

export function listMyGigs() {
  return apiClient.get("/gigs/mine");
}

export function createGig({ title, description, categoryId, images, packages }) {
  return apiClient.post("/gigs", { title, description, categoryId, images, packages });
}

export function updateGig(id, { title, description, categoryId, images }) {
  return apiClient.patch(`/gigs/${id}`, { title, description, categoryId, images });
}

export function deleteGig(id) {
  return apiClient.delete(`/gigs/${id}`);
}

export function addPackage(gigId, { name, description, price, deliveryDays }) {
  return apiClient.post(`/gigs/${gigId}/packages`, { name, description, price, deliveryDays });
}

export function updatePackage(gigId, packageId, { name, description, price, deliveryDays }) {
  return apiClient.patch(`/gigs/${gigId}/packages/${packageId}`, { name, description, price, deliveryDays });
}

export function deletePackage(gigId, packageId) {
  return apiClient.delete(`/gigs/${gigId}/packages/${packageId}`);
}
