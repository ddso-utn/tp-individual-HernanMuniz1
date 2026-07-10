let nextId = 1;

function generateId() {
  return String(nextId++);
}

function createStore() {
  return {
    users: new Map(),
    sessions: new Map(), // token -> userId
    categories: new Map(),
    gigs: new Map(),
    packages: new Map(),
    orders: new Map(),
    messages: new Map(),
    reviews: new Map(),
  };
}

let store = createStore();

// Clears every Map in place (rather than replacing `store` with a new object) so
// repositories that destructured `{ store }` at require time - which captures the
// getter's return value once, not a live binding - still see the reset data.
function reset() {
  for (const collection of Object.values(store)) {
    collection.clear();
  }
  nextId = 1;
}

module.exports = {
  get store() {
    return store;
  },
  generateId,
  reset,
};
