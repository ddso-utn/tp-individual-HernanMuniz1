const express = require("express");
const gigController = require("../controllers/gig.controller");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/gigs/mine", requireAuth, gigController.listMine);
router.get("/gigs", gigController.list);
router.post("/gigs", requireAuth, gigController.create);
router.get("/gigs/:id", gigController.getById);
router.get("/gigs/:id/reviews", gigController.listReviews);
router.patch("/gigs/:id", requireAuth, gigController.update);
router.delete("/gigs/:id", requireAuth, gigController.remove);
router.post("/gigs/:gigId/packages", requireAuth, gigController.addPackage);
router.patch("/gigs/:gigId/packages/:packageId", requireAuth, gigController.updatePackage);
router.delete("/gigs/:gigId/packages/:packageId", requireAuth, gigController.removePackage);

module.exports = router;
