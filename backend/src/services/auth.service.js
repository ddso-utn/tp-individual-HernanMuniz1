const bcrypt = require("bcryptjs");
const userRepository = require("../repositories/user.repository");
const sessionRepository = require("../repositories/session.repository");
const { ValidationError, UnauthorizedError, ConflictError } = require("../errors/AppError");

const SALT_ROUNDS = 10;

async function register({ name, email, password, role }) {
  if (!name || !email || !password) {
    throw new ValidationError("name, email and password are required");
  }
  if (userRepository.findByEmail(email)) {
    throw new ConflictError("Email already registered");
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = userRepository.create({ name, email, passwordHash, role: role || "client" });
  const token = sessionRepository.create(user.id);
  return { user, token };
}

async function login({ email, password }) {
  if (!email || !password) {
    throw new ValidationError("email and password are required");
  }

  const user = userRepository.findByEmail(email);
  if (!user) {
    throw new UnauthorizedError("Invalid credentials");
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    throw new UnauthorizedError("Invalid credentials");
  }

  const token = sessionRepository.create(user.id);
  return { user, token };
}

module.exports = { register, login };
