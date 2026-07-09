const { OrderStatus } = require("../config/constants");

function createOrder({ id, gigId, packageId, clientId, freelancerId, requirements, deliveryDeadline }) {
  const now = new Date().toISOString();
  return {
    id,
    gigId,
    packageId,
    clientId,
    freelancerId,
    requirements,
    status: OrderStatus.CONFIRMADO, // MVP: order is created already confirmed
    createdAt: now,
    confirmedAt: now,
    deliveryDeadline,
    deliveredAt: null,
    cancelledAt: null,
    completedAt: null,
  };
}

module.exports = { createOrder };
