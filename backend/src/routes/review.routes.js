const express = require("express");
const reviewController = require("../controllers/review.controller");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/orders/:orderId/review", requireAuth, reviewController.create);

module.exports = router;
