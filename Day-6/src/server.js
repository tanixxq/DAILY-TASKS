require('dotenv').config();

const express = require('express');
const pool = require('./db/pool');
const recipeRoutes = require('./routes/recipeRoutes');
const groceryRoutes = require('./routes/groceryRoutes');

const app = express();

app.use(express.json());

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.status(200).json({
      status: 'healthy',
      database: 'connected',
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      database: 'disconnected',
    });
  }
});

app.use('/api/recipes', recipeRoutes);
app.use('/api/grocery-list', groceryRoutes);

const PORT = process.env.PORT || 5050;

const server = app.listen(PORT, () => {
  console.log(`Recipe Planner API running on port ${PORT}`);
});

async function shutdown() {
  console.log('Shutting down Recipe Planner API...');
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
