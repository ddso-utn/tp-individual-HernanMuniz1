const { store, generateId } = require("../db/memoryStore");
const { createReview } = require("../models/Review");

function create(data) {
  const id = generateId();
  const review = createReview({ id, ...data });
  store.reviews.set(id, review);
  return review;
}

function findByGigId(gigId) {
  return Array.from(store.reviews.values())
    .filter((review) => review.gigId === gigId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function findByOrderId(orderId) {
  return Array.from(store.reviews.values()).find((review) => review.orderId === orderId) || null;
}

module.exports = { create, findByGigId, findByOrderId };
