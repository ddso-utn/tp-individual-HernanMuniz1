function createGig({ id, freelancerId, title, description, categoryId, images }) {
  return {
    id,
    freelancerId,
    title,
    description,
    categoryId,
    images: images || [],
    avgRating: 0,
    ratingCount: 0,
    createdAt: new Date().toISOString(),
  };
}

module.exports = { createGig };
