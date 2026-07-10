const authService = require("../services/auth.service");
const userService = require("../services/user.service");
const { toPublicUser } = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.register(req.body);
  res.status(201).json({ user: toPublicUser(user), token });
});

const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.login(req.body);
  res.json({ user: toPublicUser(user), token });
});

const me = asyncHandler(async (req, res) => {
  res.json({ user: toPublicUser(req.user) });
});

const updateMe = asyncHandler(async (req, res) => {
  const user = userService.updateProfile(req.user.id, req.body);
  res.json({ user: toPublicUser(user) });
});

module.exports = { register, login, me, updateMe };
