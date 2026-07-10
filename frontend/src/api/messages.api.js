import { apiClient } from "./client";

export function listMessages(orderId) {
  return apiClient.get(`/orders/${orderId}/messages`);
}

export function sendMessage(orderId, text) {
  return apiClient.post(`/orders/${orderId}/messages`, { text });
}
