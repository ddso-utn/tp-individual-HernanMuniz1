const { OrderStatus } = require("../config/constants");
const { ConflictError } = require("../errors/AppError");

// Transition table: fromStatus -> action -> toStatus
const TRANSITIONS = {
  [OrderStatus.PENDING]: {
    confirm: OrderStatus.CONFIRMADO,
    cancel: OrderStatus.CANCELADO,
  },
  [OrderStatus.CONFIRMADO]: {
    deliver: OrderStatus.ENTREGADO,
    cancel: OrderStatus.CANCELADO,
  },
  [OrderStatus.ENTREGADO]: {
    review: OrderStatus.COMPLETADO,
  },
  [OrderStatus.COMPLETADO]: {},
  [OrderStatus.CANCELADO]: {},
};

function canTransition(order, action) {
  const toStatus = TRANSITIONS[order.status] && TRANSITIONS[order.status][action];
  return Boolean(toStatus);
}

function assertTransition(order, action) {
  if (!canTransition(order, action)) {
    throw new ConflictError(
      `Cannot perform action "${action}" on order in status "${order.status}"`
    );
  }
  return TRANSITIONS[order.status][action];
}

function assertCancellable(order) {
  if (!canTransition(order, "cancel")) {
    throw new ConflictError(
      `Order cannot be cancelled once it is in status "${order.status}"`
    );
  }
}

module.exports = { TRANSITIONS, canTransition, assertTransition, assertCancellable };
