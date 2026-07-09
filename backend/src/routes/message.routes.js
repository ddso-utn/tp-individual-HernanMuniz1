const express = require("express");
const messageController = require("../controllers/message.controller");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/orders/:orderId/messages", requireAuth, messageController.list);
router.post("/orders/:orderId/messages", requireAuth, messageController.send);

module.exports = router;
