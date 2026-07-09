const orderRepository = require("../repositories/order.repository");
const reviewRepository = require("../repositories/review.repository");
const gigRepository = require("../repositories/gig.repository");
const { assertTransition } = require("../domain/orderStateMachine");
const { OrderStatus } = require("../config/constants");
const { ValidationError, NotFoundError, ForbiddenError, ConflictError } = require("../errors/AppError");

function submitReview(clientId, orderId, { rating, comment }) {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new ValidationError("rating must be an integer between 1 and 5");
  }

  const order = orderRepository.findById(orderId);
  if (!order) throw new NotFoundError("Order not found");
  if (order.clientId !== clientId) throw new ForbiddenError("You do not own this order");

  if (reviewRepository.findByOrderId(orderId)) {
    throw new ConflictError("This order has already been reviewed");
  }

  assertTransition(order, "review");

  const review = reviewRepository.create({
    orderId,
    gigId: order.gigId,
    clientId,
    rating,
    comment: comment || "",
  });

  orderRepository.update(orderId, {
    status: OrderStatus.COMPLETADO,
    completedAt: new Date().toISOString(),
  });

  const gig = gigRepository.findById(order.gigId);
  const newRatingCount = gig.ratingCount + 1;
  const newAvgRating = (gig.avgRating * gig.ratingCount + rating) / newRatingCount;
  gigRepository.update(gig.id, { ratingCount: newRatingCount, avgRating: newAvgRating });

  return review;
}

module.exports = { submitReview };
