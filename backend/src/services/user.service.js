const userRepository = require("../repositories/user.repository");
const { ValidationError } = require("../errors/AppError");

function updateProfile(userId, { name }) {
  const patch = {};

  if (name !== undefined) {
    if (!name.trim()) {
      throw new ValidationError("name cannot be empty");
    }
    patch.name = name.trim();
  }

  return userRepository.update(userId, patch);
}

module.exports = { updateProfile };
