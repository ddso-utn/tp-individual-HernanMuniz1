const { store, generateId } = require("../db/memoryStore");
const { createGig } = require("../models/Gig");

function create(data) {
  const id = generateId();
  const gig = createGig({ id, ...data });
  store.gigs.set(id, gig);
  return gig;
}

function findAll() {
  return Array.from(store.gigs.values());
}

function findById(id) {
  return store.gigs.get(id) || null;
}

function findByFreelancerId(freelancerId) {
  return findAll().filter((gig) => gig.freelancerId === freelancerId);
}

function update(id, patch) {
  const gig = store.gigs.get(id);
  if (!gig) return null;
  Object.assign(gig, patch);
  return gig;
}

function remove(id) {
  return store.gigs.delete(id);
}

module.exports = { create, findAll, findById, findByFreelancerId, update, remove };
