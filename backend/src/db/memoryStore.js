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

function reset() {
  store = createStore();
  nextId = 1;
}

module.exports = {
  get store() {
    return store;
  },
  generateId,
  reset,
};
