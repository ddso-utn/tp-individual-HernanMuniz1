const { canTransition, assertTransition, assertCancellable } = require("../../src/domain/orderStateMachine");
const { OrderStatus } = require("../../src/config/constants");

function makeOrder(status) {
  return { status };
}

describe("orderStateMachine", () => {
  test("confirmado -> deliver -> entregado", () => {
    const order = makeOrder(OrderStatus.CONFIRMADO);
    expect(canTransition(order, "deliver")).toBe(true);
    expect(assertTransition(order, "deliver")).toBe(OrderStatus.ENTREGADO);
  });

  test("entregado -> review -> completado", () => {
    const order = makeOrder(OrderStatus.ENTREGADO);
    expect(assertTransition(order, "review")).toBe(OrderStatus.COMPLETADO);
  });

  test.each([OrderStatus.PENDING, OrderStatus.CONFIRMADO])(
    "cancel is allowed from %s",
    (status) => {
      const order = makeOrder(status);
      expect(() => assertCancellable(order)).not.toThrow();
    }
  );

  test.each([OrderStatus.ENTREGADO, OrderStatus.COMPLETADO, OrderStatus.CANCELADO])(
    "cancel is rejected from %s",
    (status) => {
      const order = makeOrder(status);
      expect(() => assertCancellable(order)).toThrow();
    }
  );

  test("unknown action on a given status is rejected", () => {
    const order = makeOrder(OrderStatus.CONFIRMADO);
    expect(() => assertTransition(order, "review")).toThrow();
  });
});
