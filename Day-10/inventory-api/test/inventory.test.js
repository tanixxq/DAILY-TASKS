const test = require("node:test");
const assert = require("node:assert/strict");

const {
  needsReplenishment,
  calculateReplenishment,
  getReplenishmentDecision
} = require("../src/inventory");

// Test 1: Stock exactly at the reorder threshold
test("replenishment is required when stock equals threshold", () => {
  const result = needsReplenishment(10, 10);

  assert.equal(result, true);
});

// Test 2: Stock above the reorder threshold
test("replenishment is not required when stock is above threshold", () => {
  const result = needsReplenishment(15, 10);

  assert.equal(result, false);
});

// Test 3: Invalid replenishment target
test("rejects a target stock lower than current stock", () => {
  assert.throws(
    () => calculateReplenishment(20, 15),
    {
      message: "Target stock cannot be below current stock"
    }
  );
});

// Additional direct calculation check
test("calculates the correct replenishment quantity", () => {
  const result = calculateReplenishment(8, 30);

  assert.equal(result, 22);
});
