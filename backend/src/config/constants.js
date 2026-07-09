const OrderStatus = Object.freeze({
  PENDING: "pending",
  CONFIRMADO: "confirmado",
  ENTREGADO: "entregado",
  COMPLETADO: "completado",
  CANCELADO: "cancelado",
});

const SortBy = Object.freeze({
  PRICE: "price",
  RATING: "rating",
  CREATED_AT: "createdAt",
});

const MS_PER_DAY = 24 * 60 * 60 * 1000;

module.exports = { OrderStatus, SortBy, MS_PER_DAY };
