# 🔗 API ↔ Database Mapping

This document shows exactly **what data each API reads/writes** and how they interact with our database tables.

---

## 🍳 1. **Recipe Recommendation**

**Endpoint:** `POST /recipes/recommend`

* **Reads from:**
  * `recipes` (to get all recipes)
  * `recipe_ingredients` + `ingredients` (to compare with user's available ingredients)
* **Logic:** Match overlap between `user_ingredients` and `recipe_ingredients`
* **Returns:** List of matching recipes

**SQL Query Example:**
```sql
SELECT r.* FROM recipes r
JOIN recipe_ingredients ri ON r.recipe_id = ri.recipe_id
JOIN ingredients i ON ri.ingredient_id = i.ingredient_id
WHERE i.name IN ('tomato', 'pasta', 'garlic')
GROUP BY r.recipe_id
HAVING COUNT(*) >= 2;  -- At least 2 matching ingredients
```

---

## 🔍 2. **Ingredient-Based Search**

**Endpoint:** `GET /recipes/search?query=pasta`

* **Reads from:**
  * `recipes` (title/description search)
* **Returns:** Recipes containing the keyword

**SQL Query Example:**
```sql
SELECT * FROM recipes 
WHERE title ILIKE '%pasta%' 
   OR description ILIKE '%pasta%'
   OR instructions ILIKE '%pasta%';
```

---

## 🥗 3. **Recipes from Ingredients**

**Endpoint:** `POST /recipes/from-ingredients`

* **Reads from:**
  * `ingredients` (to check validity)
  * `recipe_ingredients` (match available ingredients with recipes)
* **Returns:** Recipes that can be made using mostly available ingredients

**SQL Query Example:**
```sql
SELECT r.*, 
       COUNT(ri.ingredient_id) as available_ingredients,
       COUNT(*) as total_ingredients,
       (COUNT(ri.ingredient_id)::float / COUNT(*)) * 100 as match_percentage
FROM recipes r
JOIN recipe_ingredients ri ON r.recipe_id = ri.recipe_id
WHERE ri.ingredient_id IN (1, 2, 3, 4, 5)  -- User's available ingredients
GROUP BY r.recipe_id
HAVING (COUNT(ri.ingredient_id)::float / COUNT(*)) >= 0.7;  -- 70% match
```

---

## 🍎 4. **Ingredient Nutrition**

**Endpoint:** `GET /ingredients/nutrition/{ingredient}`

* **Reads from:**
  * `ingredients` (calories, protein, carbs, fat)
* **Returns:** Nutrition breakdown for ingredient

**SQL Query Example:**
```sql
SELECT name, calories_per_100g, protein_per_100g, 
       carbs_per_100g, fat_per_100g, fiber_per_100g
FROM ingredients 
WHERE name = 'tomato';
```

---

## 📅 5. **Meal Plan Generator**

**Endpoint:** `POST /mealplan/generate`

* **Writes to:**
  * `meal_plans` (store generated plan)
  * `meal_plan_recipes` (link recipes for each day/meal type)
* **Reads from:**
  * `recipes` (select recipes based on dietary preferences)
* **Returns:** Generated weekly plan

**SQL Operations:**
```sql
-- Insert meal plan
INSERT INTO meal_plans (user_id, week_start, dietary_preferences) 
VALUES (1, '2025-01-13', 'vegan, gluten-free');

-- Link recipes to meal plan
INSERT INTO meal_plan_recipes (meal_plan_id, recipe_id, day_of_week, meal_type)
VALUES (1, 5, 'Monday', 'breakfast');
```

---

## 🛒 6. **Shopping List**

**Endpoint:** `POST /mealplan/shopping-list`

* **Reads from:**
  * `meal_plan_recipes` → `recipe_ingredients` → `ingredients`
* **Returns:** Consolidated list of required ingredients + quantities

**SQL Query Example:**
```sql
SELECT i.name, 
       SUM(ri.quantity) as total_quantity,
       ri.unit,
       i.calories_per_100g * SUM(ri.quantity) / 100 as total_calories
FROM meal_plan_recipes mpr
JOIN recipe_ingredients ri ON mpr.recipe_id = ri.recipe_id
JOIN ingredients i ON ri.ingredient_id = i.ingredient_id
WHERE mpr.meal_plan_id = 1
GROUP BY i.ingredient_id, i.name, ri.unit, i.calories_per_100g
ORDER BY i.name;
```

---

## 👥 7. **Community Recipe Upload**

**Endpoint:** `POST /community/recipe`

* **Writes to:**
  * `recipes` (basic recipe info)
  * `recipe_ingredients` (linked ingredients)
* **Returns:** Recipe ID and success confirmation

**SQL Operations:**
```sql
-- Insert recipe
INSERT INTO recipes (title, description, instructions, prep_time, cook_time, servings, user_id)
VALUES ('Vegan Pasta', 'Delicious vegan pasta', 'Step 1...', 15, 20, 4, 1)
RETURNING recipe_id;

-- Insert recipe ingredients
INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit)
VALUES (1, 1, 500, 'g'), (1, 2, 2, 'cups');
```

---

## 📚 8. **Community Recipes List**

**Endpoint:** `GET /community/recipes`

* **Reads from:**
  * `recipes` (list all recipes)
  * `reviews` (average rating per recipe)
* **Returns:** List of community-shared recipes with ratings

**SQL Query Example:**
```sql
SELECT r.*, 
       AVG(rev.rating) as average_rating,
       COUNT(rev.review_id) as review_count
FROM recipes r
LEFT JOIN reviews rev ON r.recipe_id = rev.recipe_id
WHERE r.is_community = true
GROUP BY r.recipe_id
ORDER BY average_rating DESC NULLS LAST;
```

---

## ⭐ 9. **Rate/Review Recipe**

**Endpoint:** `POST /community/recipe/{id}/rate`

* **Writes to:**
  * `reviews` (add new review & rating)
* **Returns:** Updated average rating

**SQL Operations:**
```sql
-- Insert review
INSERT INTO reviews (user_id, recipe_id, rating, comment)
VALUES (1, 5, 4, 'Great recipe!');

-- Get updated average
SELECT AVG(rating) as average_rating 
FROM reviews 
WHERE recipe_id = 5;
```

---

## 🗣️ 10. **Step-by-Step Instructions**

**Endpoint:** `GET /recipes/{id}/steps`

* **Reads from:**
  * `recipes.instructions`
* **Returns:** Instruction steps for cooking

**SQL Query Example:**
```sql
SELECT instructions, prep_time, cook_time, servings
FROM recipes 
WHERE recipe_id = 5;
```

---

## 📊 11. **Custom Diet Chart**

**Endpoint:** `POST /nutrition/custom-diet`

* **Writes to:**
  * Could store user-specific plans in `meal_plans`
* **Reads from:**
  * `ingredients` (nutrition data)
* **Returns:** Personalized diet breakdown (calories/macros)

**SQL Query Example:**
```sql
SELECT 
    SUM(ri.quantity * i.calories_per_100g / 100) as total_calories,
    SUM(ri.quantity * i.protein_per_100g / 100) as total_protein,
    SUM(ri.quantity * i.carbs_per_100g / 100) as total_carbs,
    SUM(ri.quantity * i.fat_per_100g / 100) as total_fat
FROM meal_plan_recipes mpr
JOIN recipe_ingredients ri ON mpr.recipe_id = ri.recipe_id
JOIN ingredients i ON ri.ingredient_id = i.ingredient_id
WHERE mpr.meal_plan_id = 1;
```

---

## 🍽️ 12. **Recipe Nutrition Breakdown**

**Endpoint:** `GET /nutrition/recipe/{id}`

* **Reads from:**
  * `recipe_ingredients` (ingredients + qty)
  * `ingredients` (nutrition info)
* **Logic:** Sum up nutrition values across ingredients
* **Returns:** Total nutrition per recipe

**SQL Query Example:**
```sql
SELECT 
    r.title,
    SUM(ri.quantity * i.calories_per_100g / 100) as total_calories,
    SUM(ri.quantity * i.protein_per_100g / 100) as total_protein,
    SUM(ri.quantity * i.carbs_per_100g / 100) as total_carbs,
    SUM(ri.quantity * i.fat_per_100g / 100) as total_fat,
    r.servings,
    (SUM(ri.quantity * i.calories_per_100g / 100) / r.servings) as calories_per_serving
FROM recipes r
JOIN recipe_ingredients ri ON r.recipe_id = ri.recipe_id
JOIN ingredients i ON ri.ingredient_id = i.ingredient_id
WHERE r.recipe_id = 5
GROUP BY r.recipe_id, r.title, r.servings;
```

---

## 🗄️ **Database Tables Summary**

| Table | Purpose | Key Fields |
|-------|----------|------------|
| `users` | User accounts | user_id, username, email, dietary_preferences |
| `recipes` | Recipe information | recipe_id, title, description, instructions |
| `ingredients` | Ingredient database | ingredient_id, name, nutrition_data |
| `recipe_ingredients` | Recipe-ingredient links | recipe_id, ingredient_id, quantity, unit |
| `meal_plans` | User meal plans | meal_plan_id, user_id, week_start |
| `meal_plan_recipes` | Plan-recipe links | meal_plan_id, recipe_id, day, meal_type |
| `reviews` | Recipe ratings | review_id, user_id, recipe_id, rating |

---

## 🚀 **Next Steps**

1. **Implement SQLAlchemy models** for all tables
2. **Create API endpoints** with proper database operations
3. **Add data validation** and error handling
4. **Test all endpoints** with sample data
5. **Add authentication** and user management

Your FastAPI application is now ready to handle all these database operations! 🎉















