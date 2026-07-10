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

  test("owner can update their gig", () => {
    const gig = gigService.createGig("freelancer-3", {
      title: "Original title",
      description: "Original description",
      categoryId: category.id,
      packages: [{ name: "Basic", price: 30, deliveryDays: 3 }],
    });

    const updated = gigService.updateGig("freelancer-3", gig.id, { title: "Updated title" });
    expect(updated.title).toBe("Updated title");
    expect(updated.description).toBe("Original description");
  });

  test("rejects updating a gig you do not own", () => {
    const gig = gigService.createGig("freelancer-3", {
      title: "Original title",
      description: "Original description",
      categoryId: category.id,
      packages: [{ name: "Basic", price: 30, deliveryDays: 3 }],
    });

    expect(() => gigService.updateGig("someone-else", gig.id, { title: "Hijacked" })).toThrow();
  });

  test("owner can delete their gig", () => {
    const gig = gigService.createGig("freelancer-3", {
      title: "To be deleted",
      description: "desc",
      categoryId: category.id,
      packages: [{ name: "Basic", price: 30, deliveryDays: 3 }],
    });

    gigService.deleteGig("freelancer-3", gig.id);
    expect(() => gigService.getGigById(gig.id)).toThrow();
  });

  test("rejects deleting a gig you do not own", () => {
    const gig = gigService.createGig("freelancer-3", {
      title: "Protected",
      description: "desc",
      categoryId: category.id,
      packages: [{ name: "Basic", price: 30, deliveryDays: 3 }],
    });

    expect(() => gigService.deleteGig("someone-else", gig.id)).toThrow();
  });
});
