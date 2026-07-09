const messageService = require("../services/message.service");
const asyncHandler = require("../utils/asyncHandler");

const list = asyncHandler(async (req, res) => {
  const messages = messageService.listMessages(req.user.id, req.params.orderId);
  res.json({ messages });
});

const send = asyncHandler(async (req, res) => {
  const message = messageService.sendMessage(req.user.id, req.params.orderId, req.body);
  res.status(201).json({ message });
});

module.exports = { list, send };
