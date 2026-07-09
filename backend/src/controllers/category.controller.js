const categoryRepository = require("../repositories/category.repository");
const asyncHandler = require("../utils/asyncHandler");

const list = asyncHandler(async (req, res) => {
  res.json({ categories: categoryRepository.findAll() });
});

module.exports = { list };
