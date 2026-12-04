const express = require("express");
const { getReplenishmentDecision } = require("./inventory");

const app = express();

app.use(express.json());

app.post("/api/inventory/replenishment", (req, res) => {
  const { productId, currentStock, reorderThreshold, targetStock } = req.body;

  if (
    !productId ||
    !Number.isInteger(currentStock) ||
    !Number.isInteger(reorderThreshold) ||
    !Number.isInteger(targetStock)
  ) {
    return res.status(400).json({
      message: "Invalid inventory data"
    });
  }

  try {
    const decision = getReplenishmentDecision({
      currentStock,
      reorderThreshold,
      targetStock
    });

    return res.status(200).json({
      productId,
      ...decision
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message
    });
  }
});

if (require.main === module) {
  const PORT = process.env.PORT || 5052;

  app.listen(PORT, () => {
    console.log(`Inventory API running on port ${PORT}`);
  });
}

module.exports = app;
