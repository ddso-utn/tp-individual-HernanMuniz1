import { apiClient } from "./client";

export function submitReview(orderId, { rating, comment }) {
  return apiClient.post(`/orders/${orderId}/review`, { rating, comment });
}
