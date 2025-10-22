/**
 * Mock Data for SQL API
 * This file contains mock data to be used when the backend is disconnected
 */

// Mock Users
export const mockUsers = [
  { id: 1, username: "user1", email: "user1@example.com", preferences: { vegetarian: true, vegan: false } },
  { id: 2, username: "user2", email: "user2@example.com", preferences: { vegetarian: false, vegan: false } }
];

// Mock Recipes
export const mockRecipes = [
  { 
    id: 1, 
    name: "Pasta Primavera", 
    description: "A light and fresh pasta dish with spring vegetables",
    ingredients: ["pasta", "broccoli", "carrots", "bell peppers", "olive oil", "garlic"],
    instructions: "1. Cook pasta. 2. Sauté vegetables. 3. Combine and serve.",
    prepTime: 15,
    cookTime: 20,
    servings: 4,
    tags: ["vegetarian", "pasta", "quick"]
  },
  { 
    id: 2, 
    name: "Chicken Stir Fry", 
    description: "Quick and easy chicken stir fry with vegetables",
    ingredients: ["chicken breast", "broccoli", "carrots", "soy sauce", "ginger", "garlic"],
    instructions: "1. Cook chicken. 2. Add vegetables. 3. Add sauce and serve with rice.",
    prepTime: 10,
    cookTime: 15,
    servings: 3,
    tags: ["chicken", "quick", "asian"]
  },
  { 
    id: 3, 
    name: "Vegetable Curry", 
    description: "Flavorful vegetable curry with coconut milk",
    ingredients: ["potatoes", "carrots", "peas", "coconut milk", "curry powder", "onion"],
    instructions: "1. Sauté onions. 2. Add vegetables and spices. 3. Add coconut milk and simmer.",
    prepTime: 15,
    cookTime: 25,
    servings: 4,
    tags: ["vegetarian", "vegan", "curry"]
  }
];

// Mock Ingredients
export const mockIngredients = [
  { id: 1, name: "pasta", category: "grains" },
  { id: 2, name: "broccoli", category: "vegetables" },
  { id: 3, name: "carrots", category: "vegetables" },
  { id: 4, name: "bell peppers", category: "vegetables" },
  { id: 5, name: "olive oil", category: "oils" },
  { id: 6, name: "garlic", category: "spices" },
  { id: 7, name: "chicken breast", category: "protein" },
  { id: 8, name: "soy sauce", category: "condiments" },
  { id: 9, name: "ginger", category: "spices" },
  { id: 10, name: "potatoes", category: "vegetables" },
  { id: 11, name: "peas", category: "vegetables" },
  { id: 12, name: "coconut milk", category: "dairy alternatives" },
  { id: 13, name: "curry powder", category: "spices" },
  { id: 14, name: "onion", category: "vegetables" }
];

// Mock Meal Plans
export const mockMealPlans = [
  {
    id: 1,
    name: "Weekly Plan",
    userId: 1,
    meals: [
      { day: "Monday", recipeId: 1 },
      { day: "Tuesday", recipeId: 2 },
      { day: "Wednesday", recipeId: 3 },
      { day: "Thursday", recipeId: 1 },
      { day: "Friday", recipeId: 2 }
    ]
  }
];

// Mock Recommendations
export const mockRecommendations = [
  { id: 1, recipeId: 1, score: 0.95 },
  { id: 2, recipeId: 3, score: 0.85 },
  { id: 3, recipeId: 2, score: 0.75 }
];

// Mock Shopping List
export const mockShoppingList = [
  { ingredient: "pasta", amount: "1 box" },
  { ingredient: "broccoli", amount: "2 heads" },
  { ingredient: "carrots", amount: "3 medium" },
  { ingredient: "chicken breast", amount: "1 lb" },
  { ingredient: "coconut milk", amount: "1 can" }
];