const express = require("express");

const router = express.Router();

router.use(require("./auth.routes"));
router.use(require("./category.routes"));
router.use(require("./gig.routes"));
router.use(require("./order.routes"));
router.use(require("./message.routes"));
router.use(require("./review.routes"));

module.exports = router;
