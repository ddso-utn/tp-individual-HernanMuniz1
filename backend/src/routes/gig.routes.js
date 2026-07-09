const express = require("express");
const gigController = require("../controllers/gig.controller");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/gigs/mine", requireAuth, gigController.listMine);
router.get("/gigs", gigController.list);
router.post("/gigs", requireAuth, gigController.create);
router.get("/gigs/:id", gigController.getById);
router.get("/gigs/:id/reviews", gigController.listReviews);
router.post("/gigs/:gigId/packages", requireAuth, gigController.addPackage);

module.exports = router;
