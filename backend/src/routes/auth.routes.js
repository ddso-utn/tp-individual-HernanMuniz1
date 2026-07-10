const express = require("express");
const authController = require("../controllers/auth.controller");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/auth/register", authController.register);
router.post("/auth/login", authController.login);
router.get("/users/me", requireAuth, authController.me);
router.patch("/users/me", requireAuth, authController.updateMe);

module.exports = router;
