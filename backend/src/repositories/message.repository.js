const { store, generateId } = require("../db/memoryStore");
const { createMessage } = require("../models/Message");

function create(data) {
  const id = generateId();
  const message = createMessage({ id, ...data });
  store.messages.set(id, message);
  return message;
}

function findByOrderId(orderId) {
  return Array.from(store.messages.values())
    .filter((message) => message.orderId === orderId)
    .sort((a, b) => new Date(a.sentAt) - new Date(b.sentAt));
}

module.exports = { create, findByOrderId };
