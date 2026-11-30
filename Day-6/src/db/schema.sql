CREATE TABLE IF NOT EXISTS recipes (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL UNIQUE,
    instructions TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ingredients (
    id SERIAL PRIMARY KEY,
    recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    quantity VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS substitutions (
    id SERIAL PRIMARY KEY,
    ingredient_id INTEGER NOT NULL REFERENCES ingredients(id) ON DELETE CASCADE,
    alternative_name VARCHAR(100) NOT NULL,
    suggested_quantity VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS grocery_items (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    quantity VARCHAR(50) NOT NULL,
    is_purchased BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO recipes (name, instructions)
VALUES (
    'Vegetable Pasta',
    'Boil pasta, prepare a garlic vegetable sauce, combine, and season.'
)
ON CONFLICT (name) DO NOTHING;

INSERT INTO ingredients (recipe_id, name, quantity)
SELECT r.id, seed.name, seed.quantity
FROM recipes r
CROSS JOIN (
    VALUES
        ('Pasta', '200 g'),
        ('Milk', '1 cup'),
        ('Cheese', '50 g'),
        ('Garlic', '3 cloves'),
        ('Onion', '1 medium')
) AS seed(name, quantity)
WHERE r.name = 'Vegetable Pasta'
AND NOT EXISTS (
    SELECT 1 FROM ingredients i
    WHERE i.recipe_id = r.id AND i.name = seed.name
);

INSERT INTO substitutions (
    ingredient_id,
    alternative_name,
    suggested_quantity
)
SELECT i.id, seed.alternative_name, seed.suggested_quantity
FROM ingredients i
JOIN recipes r ON r.id = i.recipe_id
CROSS JOIN (
    VALUES
        ('Milk', 'Unsweetened soy milk', '1 cup'),
        ('Cheese', 'Nutritional yeast', '2 tablespoons')
) AS seed(original_name, alternative_name, suggested_quantity)
WHERE r.name = 'Vegetable Pasta'
AND i.name = seed.original_name
AND NOT EXISTS (
    SELECT 1 FROM substitutions s
    WHERE s.ingredient_id = i.id
    AND s.alternative_name = seed.alternative_name
);

INSERT INTO grocery_items (name, quantity)
SELECT seed.name, seed.quantity
FROM (
    VALUES
        ('Tomatoes', '4 pieces'),
        ('Olive oil', '1 bottle')
) AS seed(name, quantity)
WHERE NOT EXISTS (
    SELECT 1 FROM grocery_items g WHERE g.name = seed.name
);
