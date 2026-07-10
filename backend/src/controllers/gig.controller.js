const gigService = require("../services/gig.service");
const asyncHandler = require("../utils/asyncHandler");

const create = asyncHandler(async (req, res) => {
  const gig = gigService.createGig(req.user.id, req.body);
  res.status(201).json({ gig });
});

const list = asyncHandler(async (req, res) => {
  const { q, categoryId, sortBy, order } = req.query;
  const gigs = gigService.listGigs({ q, categoryId, sortBy, order });
  res.json({ gigs });
});

const getById = asyncHandler(async (req, res) => {
  const gig = gigService.getGigById(req.params.id);
  res.json({ gig });
});

const listMine = asyncHandler(async (req, res) => {
  const gigs = gigService.listGigsByFreelancer(req.user.id);
  res.json({ gigs });
});

const listReviews = asyncHandler(async (req, res) => {
  const gig = gigService.getGigById(req.params.id);
  res.json({ reviews: gig.reviews });
});

const addPackage = asyncHandler(async (req, res) => {
  const pkg = gigService.addPackage(req.user.id, req.params.gigId, req.body);
  res.status(201).json({ package: pkg });
});

const update = asyncHandler(async (req, res) => {
  const gig = gigService.updateGig(req.user.id, req.params.id, req.body);
  res.json({ gig });
});

const remove = asyncHandler(async (req, res) => {
  gigService.deleteGig(req.user.id, req.params.id);
  res.status(204).send();
});

const updatePackage = asyncHandler(async (req, res) => {
  const pkg = gigService.updatePackage(req.user.id, req.params.gigId, req.params.packageId, req.body);
  res.json({ package: pkg });
});

const removePackage = asyncHandler(async (req, res) => {
  gigService.removePackage(req.user.id, req.params.gigId, req.params.packageId);
  res.status(204).send();
});

module.exports = {
  create,
  list,
  getById,
  listMine,
  listReviews,
  addPackage,
  update,
  remove,
  updatePackage,
  removePackage,
};
