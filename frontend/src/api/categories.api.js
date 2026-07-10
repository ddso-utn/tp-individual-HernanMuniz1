import { apiClient } from "./client";

export function listCategories() {
  return apiClient.get("/categories");
}
