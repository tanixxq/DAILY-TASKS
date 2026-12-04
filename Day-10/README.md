# Day-10: Testing Strategy – Inventory Manager

## 1. Context

This project implements an inventory replenishment system. It determines when products need replenishment based on their current stock, reorder threshold, and target stock.

The objective is to test important business rules and verify that the API responds correctly to valid and invalid requests.

## 2. Assumptions

- Stock quantities are non-negative whole numbers.
- Replenishment is required when current stock is less than or equal to the reorder threshold.
- Target stock cannot be lower than current stock.
- Replenishment quantity is calculated as: Target Stock - Current Stock.
- Invalid inventory data returns HTTP 400.
- The API calculates replenishment recommendations but does not directly place supplier orders or access a database.

## 3. Test Setup

**Technologies:**
- Node.js
- Express.js
- Node.js built-in test runner (`node:test`)
- Node.js assertion library (`node:assert/strict`)

**Run the tests:**

```bash
cd Day-10/inventory-api
npm install
npm test
```

## 4. Unit Tests

| Test case | Input | Expected result | Bug prevented |
|---|---|---|---|
| Stock equals threshold | Current: 10, Threshold: 10 | Replenishment required | Missing the exact threshold boundary |
| Stock above threshold | Current: 15, Threshold: 10 | No replenishment | Unnecessary supplier orders |
| Target below current stock | Current: 20, Target: 15 | Error thrown | Invalid replenishment quantities |
| Quantity calculation | Current: 8, Target: 30 | Quantity: 22 | Incorrect supplier quantity |

## 5. Integration Tests

**Endpoint:**

`POST /api/inventory/replenishment`

### Successful request

**Request body:**

```json
{
  "productId": "ITEM-101",
  "currentStock": 8,
  "reorderThreshold": 10,
  "targetStock": 30
}
```

**Expected response:** HTTP 200

```json
{
  "productId": "ITEM-101",
  "needsReplenishment": true,
  "quantity": 22
}
```

This verifies that the API correctly combines request validation, business logic, and its HTTP response.

### Failure case

**Request body:**

```json
{
  "productId": "ITEM-102",
  "currentStock": 20,
  "reorderThreshold": 10,
  "targetStock": 15
}
```

**Expected response:** HTTP 400

```json
{
  "message": "Target stock cannot be below current stock"
}
```

This prevents invalid replenishment recommendations from being returned.

## 6. Bug Discovered During Testing

The initial implementation checked the reorder threshold before validating the target stock.

When current stock was above the threshold, the function returned early and failed to reject an invalid target stock.

The integration test exposed this issue.

The validation was moved before the threshold check, ensuring that invalid target stock is rejected regardless of whether replenishment is required.

## 7. Test Results

**Command:** `npm test`

| Metric | Result |
|---|---:|
| Total tests | 6 |
| Passed | 6 |
| Failed | 0 |

All unit and integration tests passed after fixing the validation issue.

## 8. Conclusion

The testing strategy verifies inventory business rules, boundary conditions, invalid inputs, and API behaviour.

Unit tests validate individual business functions, while integration tests verify the complete HTTP request-response flow.