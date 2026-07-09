const memoryStore = require("../../src/db/memoryStore");
const categoryRepository = require("../../src/repositories/category.repository");
const gigRepository = require("../../src/repositories/gig.repository");
const packageRepository = require("../../src/repositories/package.repository");
const orderService = require("../../src/services/order.service");
const reviewService = require("../../src/services/review.service");
const { OrderStatus } = require("../../src/config/constants");

function setupGigWithPackage(deliveryDays = 3) {
  const category = categoryRepository.create({ name: "Dev" });
  const gig = gigRepository.create({
    freelancerId: "freelancer-1",
    title: "Test gig",
    description: "desc",
    categoryId: category.id,
    images: [],
  });
  const pkg = packageRepository.create({
    gigId: gig.id,
    name: "Basic",
    description: "",
    price: 10,
    deliveryDays,
  });
  return { gig, pkg };
}

describe("order.service", () => {
  beforeEach(() => {
    memoryStore.reset();
  });

  test("placeOrder computes deliveryDeadline from package.deliveryDays", () => {
    const { gig, pkg } = setupGigWithPackage(5);
    const order = orderService.placeOrder("client-1", {
      gigId: gig.id,
      packageId: pkg.id,
      requirements: "please do X",
    });

    expect(order.status).toBe(OrderStatus.CONFIRMADO);
    expect(order.freelancerId).toBe("freelancer-1");
    const diffDays = Math.round(
      (new Date(order.deliveryDeadline) - new Date(order.createdAt)) / (24 * 60 * 60 * 1000)
    );
    expect(diffDays).toBe(5);
    expect(order.daysRemaining).toBeGreaterThanOrEqual(4);
  });

  test("deliverOrder transitions confirmado -> entregado", () => {
    const { gig, pkg } = setupGigWithPackage();
    const order = orderService.placeOrder("client-1", { gigId: gig.id, packageId: pkg.id });
    const delivered = orderService.deliverOrder("freelancer-1", order.id);
    expect(delivered.status).toBe(OrderStatus.ENTREGADO);
    expect(delivered.deliveredAt).not.toBeNull();
  });

  test("cancelOrder blocked once order is entregado", () => {
    const { gig, pkg } = setupGigWithPackage();
    const order = orderService.placeOrder("client-1", { gigId: gig.id, packageId: pkg.id });
    orderService.deliverOrder("freelancer-1", order.id);
    expect(() => orderService.cancelOrder("client-1", order.id)).toThrow();
  });

  test("cancelOrder allowed while confirmado", () => {
    const { gig, pkg } = setupGigWithPackage();
    const order = orderService.placeOrder("client-1", { gigId: gig.id, packageId: pkg.id });
    const cancelled = orderService.cancelOrder("client-1", order.id);
    expect(cancelled.status).toBe(OrderStatus.CANCELADO);
  });

  test("review creation flips order to completado and updates gig rating", () => {
    const { gig, pkg } = setupGigWithPackage();
    const order = orderService.placeOrder("client-1", { gigId: gig.id, packageId: pkg.id });
    orderService.deliverOrder("freelancer-1", order.id);

    reviewService.submitReview("client-1", order.id, { rating: 4, comment: "Great!" });

    const updatedOrder = orderService.getOrderById(order.id, "client-1");
    expect(updatedOrder.status).toBe(OrderStatus.COMPLETADO);

    const updatedGig = gigRepository.findById(gig.id);
    expect(updatedGig.ratingCount).toBe(1);
    expect(updatedGig.avgRating).toBe(4);
  });

  test("review rejected if order is not yet entregado", () => {
    const { gig, pkg } = setupGigWithPackage();
    const order = orderService.placeOrder("client-1", { gigId: gig.id, packageId: pkg.id });
    expect(() =>
      reviewService.submitReview("client-1", order.id, { rating: 5, comment: "" })
    ).toThrow();
  });
});
