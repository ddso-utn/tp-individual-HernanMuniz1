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

  test("owner can update a package", () => {
    const gig = gigService.createGig("freelancer-3", {
      title: "Gig with package",
      description: "desc",
      categoryId: category.id,
      packages: [{ name: "Basic", price: 30, deliveryDays: 3 }],
    });
    const packageId = gig.packages[0].id;

    const updated = gigService.updatePackage("freelancer-3", gig.id, packageId, { price: 45 });
    expect(updated.price).toBe(45);
    expect(updated.name).toBe("Basic");
  });

  test("rejects updating a package you do not own", () => {
    const gig = gigService.createGig("freelancer-3", {
      title: "Gig with package",
      description: "desc",
      categoryId: category.id,
      packages: [{ name: "Basic", price: 30, deliveryDays: 3 }],
    });
    const packageId = gig.packages[0].id;

    expect(() => gigService.updatePackage("someone-else", gig.id, packageId, { price: 999 })).toThrow();
  });

  test("owner can remove a package as long as one remains", () => {
    const gig = gigService.createGig("freelancer-3", {
      title: "Gig with two packages",
      description: "desc",
      categoryId: category.id,
      packages: [
        { name: "Basic", price: 30, deliveryDays: 3 },
        { name: "Premium", price: 90, deliveryDays: 7 },
      ],
    });

    gigService.removePackage("freelancer-3", gig.id, gig.packages[0].id);
    const refreshed = gigService.getGigById(gig.id);
    expect(refreshed.packages).toHaveLength(1);
    expect(refreshed.packages[0].name).toBe("Premium");
  });

  test("rejects removing the last remaining package", () => {
    const gig = gigService.createGig("freelancer-3", {
      title: "Gig with one package",
      description: "desc",
      categoryId: category.id,
      packages: [{ name: "Basic", price: 30, deliveryDays: 3 }],
    });

    expect(() => gigService.removePackage("freelancer-3", gig.id, gig.packages[0].id)).toThrow();
  });
});
