const { store, generateId } = require("../db/memoryStore");
const { createOrder } = require("../models/Order");

function create(data) {
  const id = generateId();
  const order = createOrder({ id, ...data });
  store.orders.set(id, order);
  return order;
}

function findById(id) {
  return store.orders.get(id) || null;
}

function findAll() {
  return Array.from(store.orders.values());
}

function findByClientId(clientId) {
  return findAll().filter((order) => order.clientId === clientId);
}

function findByGigId(gigId) {
  return findAll().filter((order) => order.gigId === gigId);
}

function update(id, patch) {
  const order = store.orders.get(id);
  if (!order) return null;
  Object.assign(order, patch);
  return order;
}

module.exports = { create, findById, findAll, findByClientId, findByGigId, update };
