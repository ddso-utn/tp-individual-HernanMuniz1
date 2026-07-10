import { apiClient } from "./client";

export function placeOrder({ gigId, packageId, requirements }) {
  return apiClient.post("/orders", { gigId, packageId, requirements });
}

export function listMyOrders() {
  return apiClient.get("/orders/mine");
}

export function listOrdersForGig(gigId) {
  return apiClient.get(`/orders?gigId=${gigId}`);
}

export function getOrder(id) {
  return apiClient.get(`/orders/${id}`);
}

export function deliverOrder(id) {
  return apiClient.patch(`/orders/${id}/deliver`);
}

export function cancelOrder(id) {
  return apiClient.patch(`/orders/${id}/cancel`);
}
