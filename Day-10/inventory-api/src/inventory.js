function needsReplenishment(currentStock, reorderThreshold) {
  if (currentStock < 0 || reorderThreshold < 0) {
    throw new Error("Stock values cannot be negative");
  }

  return currentStock <= reorderThreshold;
}

function calculateReplenishment(currentStock, targetStock) {
  if (currentStock < 0 || targetStock < 0) {
    throw new Error("Stock values cannot be negative");
  }

  if (targetStock < currentStock) {
    throw new Error("Target stock cannot be below current stock");
  }

  return targetStock - currentStock;
}

function getReplenishmentDecision(inventoryItem) {
  const {
    currentStock,
    reorderThreshold,
    targetStock
  } = inventoryItem;

  if (targetStock < currentStock) {
    throw new Error("Target stock cannot be below current stock");
  }

  if (!needsReplenishment(currentStock, reorderThreshold)) {
    return {
      needsReplenishment: false,
      quantity: 0
    };
  }

  return {
    needsReplenishment: true,
    quantity: calculateReplenishment(currentStock, targetStock)
  };
}

module.exports = {
  needsReplenishment,
  calculateReplenishment,
  getReplenishmentDecision
};
