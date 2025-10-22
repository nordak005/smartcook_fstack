# 🗄️ Complete Database Schema for SmartCook

## 📋 **All Required Tables**

### 1. **👥 Users Table** ✅ (Already Created)
```sql
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    dietary_preferences TEXT,   -- e.g., "vegan, gluten-free"
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 2. **🍳 Recipes Table**
```sql
CREATE TABLE recipes (
    recipe_id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    instructions TEXT NOT NULL,
    prep_time INTEGER,          -- minutes
    cook_time INTEGER,          -- minutes
    servings INTEGER,
    difficulty_level VARCHAR(20), -- 'easy', 'medium', 'hard'
    cuisine_type VARCHAR(50),   -- 'italian', 'indian', 'mexican', etc.
    is_community BOOLEAN DEFAULT FALSE,
    user_id INTEGER REFERENCES users(user_id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 3. **🥕 Ingredients Table**
```sql
CREATE TABLE ingredients (
    ingredient_id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    category VARCHAR(50),       -- 'vegetable', 'spice', 'protein', etc.
    calories_per_100g DECIMAL(8,2),
    protein_per_100g DECIMAL(8,2),
    carbs_per_100g DECIMAL(8,2),
    fat_per_100g DECIMAL(8,2),
    fiber_per_100g DECIMAL(8,2),
    sugar_per_100g DECIMAL(8,2),
    sodium_per_100g DECIMAL(8,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 4. **🔗 Recipe Ingredients Table** (Many-to-Many)
```sql
CREATE TABLE recipe_ingredients (
    recipe_ingredient_id SERIAL PRIMARY KEY,
    recipe_id INTEGER REFERENCES recipes(recipe_id) ON DELETE CASCADE,
    ingredient_id INTEGER REFERENCES ingredients(ingredient_id) ON DELETE CASCADE,
    quantity DECIMAL(8,2) NOT NULL,
    unit VARCHAR(20) NOT NULL,  -- 'g', 'ml', 'cups', 'tbsp', etc.
    notes TEXT,                 -- 'chopped', 'diced', etc.
    UNIQUE(recipe_id, ingredient_id)
);
```

### 5. **📅 Meal Plans Table**
```sql
CREATE TABLE meal_plans (
    meal_plan_id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
    week_start DATE NOT NULL,
    dietary_preferences TEXT,
    total_calories INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 6. **🍽️ Meal Plan Recipes Table** (Many-to-Many)
```sql
CREATE TABLE meal_plan_recipes (
    meal_plan_recipe_id SERIAL PRIMARY KEY,
    meal_plan_id INTEGER REFERENCES meal_plans(meal_plan_id) ON DELETE CASCADE,
    recipe_id INTEGER REFERENCES recipes(recipe_id) ON DELETE CASCADE,
    day_of_week VARCHAR(10) NOT NULL,  -- 'Monday', 'Tuesday', etc.
    meal_type VARCHAR(20) NOT NULL,     -- 'breakfast', 'lunch', 'dinner', 'snack'
    serving_size INTEGER DEFAULT 1,
    UNIQUE(meal_plan_id, day_of_week, meal_type)
);
```

### 7. **⭐ Reviews Table**
```sql
CREATE TABLE reviews (
    review_id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
    recipe_id INTEGER REFERENCES recipes(recipe_id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, recipe_id)
);
```

### 8. **🛒 Shopping Lists Table**
```sql
CREATE TABLE shopping_lists (
    shopping_list_id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
    meal_plan_id INTEGER REFERENCES meal_plans(meal_plan_id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_completed BOOLEAN DEFAULT FALSE
);
```

### 9. **📝 Shopping List Items Table**
```sql
CREATE TABLE shopping_list_items (
    item_id SERIAL PRIMARY KEY,
    shopping_list_id INTEGER REFERENCES shopping_lists(shopping_list_id) ON DELETE CASCADE,
    ingredient_id INTEGER REFERENCES ingredients(ingredient_id),
    quantity DECIMAL(8,2) NOT NULL,
    unit VARCHAR(20) NOT NULL,
    is_purchased BOOLEAN DEFAULT FALSE,
    notes TEXT
);
```

### 10. **🏷️ Recipe Tags Table** (Optional - for categorization)
```sql
CREATE TABLE recipe_tags (
    tag_id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    color VARCHAR(7),           -- hex color code
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 11. **🔖 Recipe Tag Assignments Table** (Many-to-Many)
```sql
CREATE TABLE recipe_tag_assignments (
    recipe_id INTEGER REFERENCES recipes(recipe_id) ON DELETE CASCADE,
    tag_id INTEGER REFERENCES recipe_tags(tag_id) ON DELETE CASCADE,
    PRIMARY KEY (recipe_id, tag_id)
);
```

---

## 🎯 **Priority Order for Implementation**

### **Phase 1: Core Functionality** (Essential)
1. ✅ **users** - Already created
2. **recipes** - Core recipe storage
3. **ingredients** - Ingredient database
4. **recipe_ingredients** - Recipe-ingredient relationships

### **Phase 2: Meal Planning** (Important)
5. **meal_plans** - User meal plans
6. **meal_plan_recipes** - Plan-recipe relationships

### **Phase 3: Community Features** (Nice to have)
7. **reviews** - Recipe ratings and comments

### **Phase 4: Shopping & Organization** (Advanced)
8. **shopping_lists** - Shopping list management
9. **shopping_list_items** - Individual shopping items
10. **recipe_tags** - Recipe categorization
11. **recipe_tag_assignments** - Tag-recipe relationships

---

## 🔗 **Table Relationships Summary**

```
users (1) ←→ (many) recipes
users (1) ←→ (many) meal_plans
users (1) ←→ (many) reviews
users (1) ←→ (many) shopping_lists

recipes (1) ←→ (many) recipe_ingredients ←→ (1) ingredients
recipes (1) ←→ (many) reviews
recipes (1) ←→ (many) meal_plan_recipes ←→ (1) meal_plans
recipes (many) ←→ (many) recipe_tags

meal_plans (1) ←→ (many) meal_plan_recipes ←→ (1) recipes
meal_plans (1) ←→ (1) shopping_lists

shopping_lists (1) ←→ (many) shopping_list_items ←→ (1) ingredients
```

---

## 📊 **Sample Data for Testing**

### **Sample Ingredients:**
- Tomato, Onion, Garlic, Olive Oil, Salt, Pepper
- Chicken, Beef, Fish, Eggs, Milk, Cheese
- Rice, Pasta, Bread, Flour, Sugar

### **Sample Recipes:**
- "Spaghetti Carbonara", "Chicken Curry", "Vegetable Stir Fry"
- "Caesar Salad", "Chocolate Cake", "Pancakes"

### **Sample Meal Plans:**
- Weekly meal plans for different dietary preferences
- Breakfast, lunch, dinner combinations

---

## 🚀 **Next Steps**

1. **Create SQLAlchemy models** for each table
2. **Add API endpoints** for each table
3. **Populate with sample data**
4. **Test all relationships**
5. **Add validation and constraints**

Would you like me to start creating the SQLAlchemy models for these tables?









