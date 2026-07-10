const gigRepository = require("../repositories/gig.repository");
const packageRepository = require("../repositories/package.repository");
const categoryRepository = require("../repositories/category.repository");
const reviewRepository = require("../repositories/review.repository");
const { ValidationError, NotFoundError, ForbiddenError } = require("../errors/AppError");
const { SortBy } = require("../config/constants");

function attachPackages(gig) {
  return { ...gig, packages: packageRepository.findByGigId(gig.id) };
}

function createGig(freelancerId, { title, description, categoryId, images, packages }) {
  if (!title || !description || !categoryId) {
    throw new ValidationError("title, description and categoryId are required");
  }
  if (!categoryRepository.findById(categoryId)) {
    throw new ValidationError("Unknown categoryId");
  }
  if (!Array.isArray(packages) || packages.length === 0) {
    throw new ValidationError("At least one package is required");
  }

  const gig = gigRepository.create({ freelancerId, title, description, categoryId, images });

  const createdPackages = packages.map((pkg) => {
    if (!pkg.name || pkg.price == null || pkg.deliveryDays == null) {
      throw new ValidationError("Each package requires name, price and deliveryDays");
    }
    return packageRepository.create({
      gigId: gig.id,
      name: pkg.name,
      description: pkg.description || "",
      price: pkg.price,
      deliveryDays: pkg.deliveryDays,
    });
  });

  return { ...gig, packages: createdPackages };
}

function addPackage(freelancerId, gigId, { name, description, price, deliveryDays }) {
  const gig = gigRepository.findById(gigId);
  if (!gig) throw new NotFoundError("Gig not found");
  if (gig.freelancerId !== freelancerId) throw new ForbiddenError("You do not own this gig");
  if (!name || price == null || deliveryDays == null) {
    throw new ValidationError("name, price and deliveryDays are required");
  }

  return packageRepository.create({ gigId, name, description: description || "", price, deliveryDays });
}

function listGigs({ q, categoryId, sortBy, order }) {
  let gigs = gigRepository.findAll();

  if (categoryId) {
    gigs = gigs.filter((gig) => gig.categoryId === categoryId);
  }

  if (q) {
    const needle = q.toLowerCase();
    gigs = gigs.filter(
      (gig) =>
        gig.title.toLowerCase().includes(needle) ||
        gig.description.toLowerCase().includes(needle)
    );
  }

  const direction = order === "desc" ? -1 : 1;
  if (sortBy === SortBy.PRICE) {
    gigs = [...gigs].sort((a, b) => {
      const minA = Math.min(...packageRepository.findByGigId(a.id).map((p) => p.price));
      const minB = Math.min(...packageRepository.findByGigId(b.id).map((p) => p.price));
      return (minA - minB) * direction;
    });
  } else if (sortBy === SortBy.RATING) {
    gigs = [...gigs].sort((a, b) => (a.avgRating - b.avgRating) * direction);
  } else if (sortBy === SortBy.CREATED_AT) {
    gigs = [...gigs].sort(
      (a, b) => (new Date(a.createdAt) - new Date(b.createdAt)) * direction
    );
  }

  return gigs.map(attachPackages);
}

function getGigById(gigId) {
  const gig = gigRepository.findById(gigId);
  if (!gig) throw new NotFoundError("Gig not found");
  return { ...attachPackages(gig), reviews: reviewRepository.findByGigId(gigId) };
}

function listGigsByFreelancer(freelancerId) {
  return gigRepository.findByFreelancerId(freelancerId).map(attachPackages);
}

function assertOwnership(freelancerId, gigId) {
  const gig = gigRepository.findById(gigId);
  if (!gig) throw new NotFoundError("Gig not found");
  if (gig.freelancerId !== freelancerId) throw new ForbiddenError("You do not own this gig");
  return gig;
}

function updateGig(freelancerId, gigId, { title, description, categoryId, images }) {
  assertOwnership(freelancerId, gigId);

  const patch = {};
  if (title !== undefined) {
    if (!title) throw new ValidationError("title cannot be empty");
    patch.title = title;
  }
  if (description !== undefined) {
    if (!description) throw new ValidationError("description cannot be empty");
    patch.description = description;
  }
  if (categoryId !== undefined) {
    if (!categoryRepository.findById(categoryId)) throw new ValidationError("Unknown categoryId");
    patch.categoryId = categoryId;
  }
  if (images !== undefined) {
    patch.images = images;
  }

  const gig = gigRepository.update(gigId, patch);
  return attachPackages(gig);
}

function deleteGig(freelancerId, gigId) {
  assertOwnership(freelancerId, gigId);
  packageRepository.removeByGigId(gigId);
  gigRepository.remove(gigId);
}

function assertPackageOwnership(freelancerId, gigId, packageId) {
  assertOwnership(freelancerId, gigId);
  const pkg = packageRepository.findById(packageId);
  if (!pkg || pkg.gigId !== gigId) throw new NotFoundError("Package not found for this gig");
  return pkg;
}

function updatePackage(freelancerId, gigId, packageId, { name, description, price, deliveryDays }) {
  assertPackageOwnership(freelancerId, gigId, packageId);

  const patch = {};
  if (name !== undefined) {
    if (!name) throw new ValidationError("name cannot be empty");
    patch.name = name;
  }
  if (description !== undefined) {
    patch.description = description;
  }
  if (price !== undefined) {
    if (price == null || price < 0) throw new ValidationError("price must be a non-negative number");
    patch.price = price;
  }
  if (deliveryDays !== undefined) {
    if (deliveryDays == null || deliveryDays <= 0) throw new ValidationError("deliveryDays must be a positive number");
    patch.deliveryDays = deliveryDays;
  }

  return packageRepository.update(packageId, patch);
}

function removePackage(freelancerId, gigId, packageId) {
  assertPackageOwnership(freelancerId, gigId, packageId);

  if (packageRepository.findByGigId(gigId).length <= 1) {
    throw new ValidationError("A gig must keep at least one package");
  }

  packageRepository.remove(packageId);
}

module.exports = {
  createGig,
  addPackage,
  listGigs,
  getGigById,
  listGigsByFreelancer,
  updateGig,
  deleteGig,
  updatePackage,
  removePackage,
};
