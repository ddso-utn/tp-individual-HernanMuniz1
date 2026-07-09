const orderRepository = require("../repositories/order.repository");
const gigRepository = require("../repositories/gig.repository");
const packageRepository = require("../repositories/package.repository");
const { assertTransition, assertCancellable } = require("../domain/orderStateMachine");
const { daysRemaining, addDays } = require("../utils/dateUtils");
const { OrderStatus } = require("../config/constants");
const { ValidationError, NotFoundError, ForbiddenError } = require("../errors/AppError");

function toDto(order) {
  const dto = { ...order };
  if (order.status === OrderStatus.CONFIRMADO) {
    dto.daysRemaining = daysRemaining(order.deliveryDeadline);
  }
  return dto;
}

function placeOrder(clientId, { gigId, packageId, requirements }) {
  if (!gigId || !packageId) {
    throw new ValidationError("gigId and packageId are required");
  }

  const gig = gigRepository.findById(gigId);
  if (!gig) throw new NotFoundError("Gig not found");

  const pkg = packageRepository.findById(packageId);
  if (!pkg || pkg.gigId !== gigId) throw new NotFoundError("Package not found for this gig");

  const deliveryDeadline = addDays(new Date(), pkg.deliveryDays).toISOString();

  const order = orderRepository.create({
    gigId,
    packageId,
    clientId,
    freelancerId: gig.freelancerId,
    requirements: requirements || "",
    deliveryDeadline,
  });

  return toDto(order);
}

function getOrderById(orderId, requesterId) {
  const order = orderRepository.findById(orderId);
  if (!order) throw new NotFoundError("Order not found");
  if (order.clientId !== requesterId && order.freelancerId !== requesterId) {
    throw new ForbiddenError("You are not part of this order");
  }
  return toDto(order);
}

function listOrdersForClient(clientId) {
  return orderRepository.findByClientId(clientId).map(toDto);
}

function listOrdersForGig(freelancerId, gigId) {
  const gig = gigRepository.findById(gigId);
  if (!gig) throw new NotFoundError("Gig not found");
  if (gig.freelancerId !== freelancerId) throw new ForbiddenError("You do not own this gig");
  return orderRepository.findByGigId(gigId).map(toDto);
}

function deliverOrder(freelancerId, orderId) {
  const order = orderRepository.findById(orderId);
  if (!order) throw new NotFoundError("Order not found");
  if (order.freelancerId !== freelancerId) throw new ForbiddenError("You do not own this order");

  assertTransition(order, "deliver");
  const updated = orderRepository.update(orderId, {
    status: OrderStatus.ENTREGADO,
    deliveredAt: new Date().toISOString(),
  });
  return toDto(updated);
}

function cancelOrder(clientId, orderId) {
  const order = orderRepository.findById(orderId);
  if (!order) throw new NotFoundError("Order not found");
  if (order.clientId !== clientId) throw new ForbiddenError("You do not own this order");

  assertCancellable(order);
  const updated = orderRepository.update(orderId, {
    status: OrderStatus.CANCELADO,
    cancelledAt: new Date().toISOString(),
  });
  return toDto(updated);
}

module.exports = {
  placeOrder,
  getOrderById,
  listOrdersForClient,
  listOrdersForGig,
  deliverOrder,
  cancelOrder,
  toDto,
};
