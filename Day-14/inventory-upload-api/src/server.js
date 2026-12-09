const app = require("./app");

const PORT = process.env.PORT || 5053;

app.listen(PORT, () => {
  console.log(`Inventory upload API running on port ${PORT}`);
});