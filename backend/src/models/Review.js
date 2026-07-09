function createReview({ id, orderId, gigId, clientId, rating, comment }) {
  return {
    id,
    orderId,
    gigId,
    clientId,
    rating,
    comment,
    createdAt: new Date().toISOString(),
  };
}

module.exports = { createReview };
