function createMessage({ id, orderId, senderId, senderRole, text }) {
  return {
    id,
    orderId,
    senderId,
    senderRole,
    text,
    sentAt: new Date().toISOString(),
  };
}

module.exports = { createMessage };
