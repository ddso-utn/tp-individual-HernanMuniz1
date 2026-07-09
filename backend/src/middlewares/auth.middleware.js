const sessionRepository = require("../repositories/session.repository");
const userRepository = require("../repositories/user.repository");
const { UnauthorizedError } = require("../errors/AppError");

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return next(new UnauthorizedError("Missing or invalid Authorization header"));
  }

  const userId = sessionRepository.findUserId(token);
  if (!userId) {
    return next(new UnauthorizedError("Invalid or expired session token"));
  }

  const user = userRepository.findById(userId);
  if (!user) {
    return next(new UnauthorizedError("User no longer exists"));
  }

  req.user = user;
  next();
}

module.exports = { requireAuth };
