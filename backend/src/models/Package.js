function createPackage({ id, gigId, name, description, price, deliveryDays }) {
  return {
    id,
    gigId,
    name,
    description,
    price,
    deliveryDays,
  };
}

module.exports = { createPackage };
