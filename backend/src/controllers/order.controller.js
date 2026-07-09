const orderService = require("../services/order.service");
const asyncHandler = require("../utils/asyncHandler");

const create = asyncHandler(async (req, res) => {
  const order = orderService.placeOrder(req.user.id, req.body);
  res.status(201).json({ order });
});

const listMine = asyncHandler(async (req, res) => {
  const orders = orderService.listOrdersForClient(req.user.id);
  res.json({ orders });
});

const listByGig = asyncHandler(async (req, res) => {
  const orders = orderService.listOrdersForGig(req.user.id, req.query.gigId);
  res.json({ orders });
});

const getById = asyncHandler(async (req, res) => {
  const order = orderService.getOrderById(req.params.id, req.user.id);
  res.json({ order });
});

const deliver = asyncHandler(async (req, res) => {
  const order = orderService.deliverOrder(req.user.id, req.params.id);
  res.json({ order });
});

const cancel = asyncHandler(async (req, res) => {
  const order = orderService.cancelOrder(req.user.id, req.params.id);
  res.json({ order });
});

module.exports = { create, listMine, listByGig, getById, deliver, cancel };
