const orderRepository = require("../repositories/order.repository");
const messageRepository = require("../repositories/message.repository");
const { ValidationError, NotFoundError, ForbiddenError } = require("../errors/AppError");

function assertParticipant(order, userId) {
  if (order.clientId !== userId && order.freelancerId !== userId) {
    throw new ForbiddenError("You are not part of this order");
  }
}

function sendMessage(senderId, orderId, { text }) {
  if (!text || !text.trim()) {
    throw new ValidationError("Message text is required");
  }

  const order = orderRepository.findById(orderId);
  if (!order) throw new NotFoundError("Order not found");
  assertParticipant(order, senderId);

  const senderRole = order.clientId === senderId ? "client" : "freelancer";
  return messageRepository.create({ orderId, senderId, senderRole, text: text.trim() });
}

function listMessages(requesterId, orderId) {
  const order = orderRepository.findById(orderId);
  if (!order) throw new NotFoundError("Order not found");
  assertParticipant(order, requesterId);

  return messageRepository.findByOrderId(orderId);
}

module.exports = { sendMessage, listMessages };
