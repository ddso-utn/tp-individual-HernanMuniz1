const express = require("express");
const orderController = require("../controllers/order.controller");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/orders", requireAuth, orderController.create);
router.get("/orders/mine", requireAuth, orderController.listMine);
router.get("/orders", requireAuth, orderController.listByGig);
router.get("/orders/:id", requireAuth, orderController.getById);
router.patch("/orders/:id/deliver", requireAuth, orderController.deliver);
router.patch("/orders/:id/cancel", requireAuth, orderController.cancel);

module.exports = router;
