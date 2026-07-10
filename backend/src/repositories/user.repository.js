const { store, generateId } = require("../db/memoryStore");
const { createUser } = require("../models/User");

function create(userData) {
  const id = generateId();
  const user = createUser({ id, ...userData });
  store.users.set(id, user);
  return user;
}

function findById(id) {
  return store.users.get(id) || null;
}

function findByEmail(email) {
  for (const user of store.users.values()) {
    if (user.email === email) return user;
  }
  return null;
}

function update(id, patch) {
  const user = store.users.get(id);
  if (!user) return null;
  Object.assign(user, patch);
  return user;
}

module.exports = { create, findById, findByEmail, update };
