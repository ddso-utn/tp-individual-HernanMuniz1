const reviewService = require("../services/review.service");
const asyncHandler = require("../utils/asyncHandler");

const create = asyncHandler(async (req, res) => {
  const review = reviewService.submitReview(req.user.id, req.params.orderId, req.body);
  res.status(201).json({ review });
});

module.exports = { create };
