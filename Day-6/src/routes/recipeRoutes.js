const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        r.id,
        r.name,
        r.instructions,
        COALESCE(
          json_agg(
            json_build_object(
              'name', i.name,
              'quantity', i.quantity,
              'substitutions', COALESCE(s.items, '[]'::json)
            )
          ) FILTER (WHERE i.id IS NOT NULL),
          '[]'::json
        ) AS ingredients
      FROM recipes r
      LEFT JOIN ingredients i ON i.recipe_id = r.id
      LEFT JOIN LATERAL (
        SELECT json_agg(
          json_build_object(
            'alternative', alternative_name,
            'quantity', suggested_quantity
          )
        ) AS items
        FROM substitutions
        WHERE ingredient_id = i.id
      ) s ON true
      GROUP BY r.id
      ORDER BY r.id;
    `);

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Could not retrieve recipes' });
  }
});

module.exports = router;
