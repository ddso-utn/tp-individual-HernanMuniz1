function createUser({ id, name, email, passwordHash, role }) {
  return {
    id,
    name,
    email,
    passwordHash,
    role, // "client" | "freelancer" - informational only, not used for authorization
    createdAt: new Date().toISOString(),
  };
}

function toPublicUser(user) {
  const { passwordHash, ...publicUser } = user;
  return publicUser;
}

module.exports = { createUser, toPublicUser };
