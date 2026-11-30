const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM grocery_items ORDER BY id'
    );

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Could not retrieve grocery list' });
  }
});

router.post('/', async (req, res) => {
  const { name, quantity } = req.body;

  if (!name || !quantity) {
    return res.status(400).json({
      error: 'Ingredient name and quantity are required',
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO grocery_items (name, quantity)
       VALUES ($1, $2)
       RETURNING *`,
      [name.trim(), quantity.trim()]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Could not add grocery item' });
  }
});

module.exports = router;
