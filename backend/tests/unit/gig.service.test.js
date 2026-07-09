const memoryStore = require("../../src/db/memoryStore");
const categoryRepository = require("../../src/repositories/category.repository");
const gigService = require("../../src/services/gig.service");

describe("gig.service", () => {
  let category;

  beforeEach(() => {
    memoryStore.reset();
    category = categoryRepository.create({ name: "Design" });

    gigService.createGig("freelancer-1", {
      title: "Cheap logo design",
      description: "Affordable and fast",
      categoryId: category.id,
      packages: [{ name: "Basic", price: 10, deliveryDays: 5 }],
    });

    gigService.createGig("freelancer-2", {
      title: "Premium branding package",
      description: "High end design work",
      categoryId: category.id,
      packages: [{ name: "Basic", price: 100, deliveryDays: 2 }],
    });
  });

  test("filters by text query across title/description", () => {
    const results = gigService.listGigs({ q: "logo" });
    expect(results).toHaveLength(1);
    expect(results[0].title).toBe("Cheap logo design");
  });

  test("sorts by price ascending", () => {
    const results = gigService.listGigs({ sortBy: "price", order: "asc" });
    expect(results.map((g) => g.title)).toEqual([
      "Cheap logo design",
      "Premium branding package",
    ]);
  });

  test("sorts by price descending", () => {
    const results = gigService.listGigs({ sortBy: "price", order: "desc" });
    expect(results.map((g) => g.title)).toEqual([
      "Premium branding package",
      "Cheap logo design",
    ]);
  });

  test("rejects gig creation without packages", () => {
    expect(() =>
      gigService.createGig("freelancer-1", {
        title: "No packages",
        description: "desc",
        categoryId: category.id,
        packages: [],
      })
    ).toThrow();
  });
});
