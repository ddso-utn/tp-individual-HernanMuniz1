const request = require("supertest");
const app = require("../../src/app");
const memoryStore = require("../../src/db/memoryStore");
const categoryRepository = require("../../src/repositories/category.repository");

describe("end-to-end flow", () => {
  let category;

  beforeEach(() => {
    memoryStore.reset();
    category = categoryRepository.create({ name: "Development" });
  });

  test("register -> login -> create gig -> place order -> view order -> cancel", async () => {
    const registerRes = await request(app).post("/api/auth/register").send({
      name: "Freelancer One",
      email: "freelancer@example.com",
      password: "secret123",
      role: "freelancer",
    });
    expect(registerRes.status).toBe(201);
    const freelancerToken = registerRes.body.token;

    const clientRegisterRes = await request(app).post("/api/auth/register").send({
      name: "Client One",
      email: "client@example.com",
      password: "secret123",
      role: "client",
    });
    const clientToken = clientRegisterRes.body.token;

    const gigRes = await request(app)
      .post("/api/gigs")
      .set("Authorization", `Bearer ${freelancerToken}`)
      .send({
        title: "Build an API",
        description: "Node + Express backend",
        categoryId: category.id,
        packages: [{ name: "Basic", price: 50, deliveryDays: 3 }],
      });
    expect(gigRes.status).toBe(201);
    const gig = gigRes.body.gig;

    const listRes = await request(app).get("/api/gigs");
    expect(listRes.status).toBe(200);
    expect(listRes.body.gigs).toHaveLength(1);

    const orderRes = await request(app)
      .post("/api/orders")
      .set("Authorization", `Bearer ${clientToken}`)
      .send({ gigId: gig.id, packageId: gig.packages[0].id, requirements: "Please build it" });
    expect(orderRes.status).toBe(201);
    expect(orderRes.body.order.status).toBe("confirmado");

    const mineRes = await request(app)
      .get("/api/orders/mine")
      .set("Authorization", `Bearer ${clientToken}`);
    expect(mineRes.status).toBe(200);
    expect(mineRes.body.orders).toHaveLength(1);
    expect(mineRes.body.orders[0].daysRemaining).toBeGreaterThanOrEqual(2);

    const cancelRes = await request(app)
      .patch(`/api/orders/${orderRes.body.order.id}/cancel`)
      .set("Authorization", `Bearer ${clientToken}`);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.order.status).toBe("cancelado");
  });

  test("login rejects wrong password", async () => {
    await request(app).post("/api/auth/register").send({
      name: "User",
      email: "user@example.com",
      password: "correct-password",
    });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "user@example.com", password: "wrong-password" });

    expect(res.status).toBe(401);
  });

  test("protected route rejects missing token", async () => {
    const res = await request(app).get("/api/users/me");
    expect(res.status).toBe(401);
  });
});
