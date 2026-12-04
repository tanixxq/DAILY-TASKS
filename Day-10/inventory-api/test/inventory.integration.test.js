const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../src/server");

test("POST /api/inventory/replenishment returns the correct supplier order", async () => {
  const server = app.listen(0);

  try {
    const address = server.address();
    const response = await fetch(
      `http://localhost:${address.port}/api/inventory/replenishment`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          productId: "ITEM-101",
          currentStock: 8,
          reorderThreshold: 10,
          targetStock: 30
        })
      }
    );

    const data = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(data, {
      productId: "ITEM-101",
      needsReplenishment: true,
      quantity: 22
    });
  } finally {
    await new Promise((resolve, reject) => {
      server.close(error => {
        if (error) reject(error);
        else resolve();
      });
    });
  }
});

test("POST rejects replenishment when target stock is below current stock", async () => {
  const server = app.listen(0);

  try {
    const response = await fetch(
      `http://localhost:${server.address().port}/api/inventory/replenishment`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          productId: "ITEM-102",
          currentStock: 20,
          reorderThreshold: 10,
          targetStock: 15
        })
      }
    );

    const data = await response.json();

    assert.equal(response.status, 400);
    assert.deepEqual(data, {
      message: "Target stock cannot be below current stock"
    });
  } finally {
    await new Promise((resolve, reject) => {
      server.close(error => {
        if (error) reject(error);
        else resolve();
      });
    });
  }
});
