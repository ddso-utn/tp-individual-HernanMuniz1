const { store, generateId } = require("../db/memoryStore");
const { createCategory } = require("../models/Category");

function create(data) {
  const id = generateId();
  const category = createCategory({ id, ...data });
  store.categories.set(id, category);
  return category;
}

function findAll() {
  return Array.from(store.categories.values());
}

function findById(id) {
  return store.categories.get(id) || null;
}

module.exports = { create, findAll, findById };
