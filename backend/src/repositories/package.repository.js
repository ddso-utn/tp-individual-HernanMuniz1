const { store, generateId } = require("../db/memoryStore");
const { createPackage } = require("../models/Package");

function create(data) {
  const id = generateId();
  const pkg = createPackage({ id, ...data });
  store.packages.set(id, pkg);
  return pkg;
}

function findById(id) {
  return store.packages.get(id) || null;
}

function findByGigId(gigId) {
  return Array.from(store.packages.values()).filter((pkg) => pkg.gigId === gigId);
}

function update(id, patch) {
  const pkg = store.packages.get(id);
  if (!pkg) return null;
  Object.assign(pkg, patch);
  return pkg;
}

function removeByGigId(gigId) {
  for (const pkg of findByGigId(gigId)) {
    store.packages.delete(pkg.id);
  }
}

function remove(id) {
  return store.packages.delete(id);
}

module.exports = { create, findById, findByGigId, update, removeByGigId, remove };
