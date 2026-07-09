const bcrypt = require("bcryptjs");
const categoryRepository = require("../repositories/category.repository");
const userRepository = require("../repositories/user.repository");
const gigRepository = require("../repositories/gig.repository");
const packageRepository = require("../repositories/package.repository");

function run() {
  const design = categoryRepository.create({ name: "Design" });
  const dev = categoryRepository.create({ name: "Development" });

  const passwordHash = bcrypt.hashSync("password123", 10);
  const freelancer = userRepository.create({
    name: "Ana Freelancer",
    email: "ana@example.com",
    passwordHash,
    role: "freelancer",
  });
  userRepository.create({
    name: "Carlos Cliente",
    email: "carlos@example.com",
    passwordHash,
    role: "client",
  });

  const gig = gigRepository.create({
    freelancerId: freelancer.id,
    title: "Logo design for your brand",
    description: "I will design a modern, minimal logo for your business.",
    categoryId: design.id,
    images: [],
  });

  packageRepository.create({ gigId: gig.id, name: "Basic", description: "1 concept", price: 20, deliveryDays: 3 });
  packageRepository.create({ gigId: gig.id, name: "Standard", description: "3 concepts", price: 45, deliveryDays: 5 });

  const apiGig = gigRepository.create({
    freelancerId: freelancer.id,
    title: "Build a REST API with Node and Express",
    description: "Backend development for your web or mobile app.",
    categoryId: dev.id,
    images: [],
  });

  packageRepository.create({ gigId: apiGig.id, name: "Basic", description: "Single resource CRUD", price: 60, deliveryDays: 4 });
}

module.exports = { run };
