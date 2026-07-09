const crypto = require("crypto");
const { store } = require("../db/memoryStore");

function create(userId) {
  const token = crypto.randomUUID();
  store.sessions.set(token, userId);
  return token;
}

function findUserId(token) {
  return store.sessions.get(token) || null;
}

function destroy(token) {
  store.sessions.delete(token);
}

module.exports = { create, findUserId, destroy };
