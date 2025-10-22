/**
 * SQL API Service
 * This file contains functions to interact with the SQL API endpoints
 * Now using mock data instead of actual API calls
 */

// Import mock data
import { mockUsers, mockRecipes, mockIngredients, mockMealPlans, mockRecommendations, mockShoppingList } from './mockData';

// Backend disconnected - using mock data instead
const SQL_API_URL = ""; // Empty URL to prevent actual API calls

/**
 * User API functions
 */
export const sqlUserAPI = {
  // Get all users
  getUsers: async () => {
    console.log('Using mock data for getUsers');
    return mockUsers;
  },

  // Get user by ID
  getUser: async (userId) => {
    console.log(`Using mock data for getUser with ID: ${userId}`);
    const user = mockUsers.find(user => user.id === parseInt(userId));
    if (!user) {
      throw new Error(`User with ID ${userId} not found`);
    }
    return user;
  },

  // Create a new user
  createUser: async (userData) => {
    console.log('Using mock data for createUser', userData);
    // Simulate creating a new user with an ID
    const newUser = {
      id: mockUsers.length + 1,
      ...userData
    };
    return newUser;
  },

  // Update user
  updateUser: async (userId, userData) => {
    console.log(`Using mock data for updateUser with ID: ${userId}`, userData);
    const userIndex = mockUsers.findIndex(user => user.id === parseInt(userId));
    if (userIndex === -1) {
      throw new Error(`User with ID ${userId} not found`);
    }
    // Return the updated user data (in a real app this would modify the mockUsers array)
    return {
      ...mockUsers[userIndex],
      ...userData
    };
  },
};

/**
 * Recipe API functions
 */
export const sqlRecipeAPI = {
  // Get all recipes
  getRecipes: async () => {
    console.log('Using mock data for getRecipes');
    return mockRecipes;
  },

  // Get recipe by ID
  getRecipe: async (recipeId) => {
    console.log(`Using mock data for getRecipe with ID: ${recipeId}`);
    const recipe = mockRecipes.find(recipe => recipe.id === parseInt(recipeId));
    if (!recipe) {
      throw new Error(`Recipe with ID ${recipeId} not found`);
    }
    return recipe;
  },

  // Create a new recipe
  createRecipe: async (recipeData) => {
    console.log('Using mock data for createRecipe', recipeData);
    // Simulate creating a new recipe with an ID
    const newRecipe = {
      id: mockRecipes.length + 1,
      ...recipeData
    };
    return newRecipe;
  },

  // Get recipe recommendations based on ingredients
  getRecommendations: async (ingredients) => {
    console.log('Using mock data for getRecommendations', ingredients);
    // Return mock recommendations with full recipe data
    return mockRecommendations.map(rec => {
      const recipe = mockRecipes.find(r => r.id === rec.recipeId);
      return {
        ...rec,
        recipe
      };
    });
  },
};

/**
 * Ingredient API functions
 */
export const sqlIngredientAPI = {
  // Get all ingredients
  getIngredients: async () => {
    console.log('Using mock data for getIngredients');
    return mockIngredients;
  },

  // Get ingredient by ID
  getIngredient: async (ingredientId) => {
    console.log(`Using mock data for getIngredient with ID: ${ingredientId}`);
    const ingredient = mockIngredients.find(ingredient => ingredient.id === parseInt(ingredientId));
    if (!ingredient) {
      throw new Error(`Ingredient with ID ${ingredientId} not found`);
    }
    return ingredient;
  },

  // Create a new ingredient
  createIngredient: async (ingredientData) => {
    console.log('Using mock data for createIngredient', ingredientData);
    // Simulate creating a new ingredient with an ID
    const newIngredient = {
      id: mockIngredients.length + 1,
      ...ingredientData
    };
    return newIngredient;
  },
};

/**
 * Meal Plan API functions
 */
export const sqlMealPlanAPI = {
  // Get all meal plans
  getMealPlans: async () => {
    console.log('Using mock data for getMealPlans');
    return mockMealPlans;
  },

  // Get meal plan by ID
  getMealPlan: async (planId) => {
    console.log(`Using mock data for getMealPlan with ID: ${planId}`);
    const plan = mockMealPlans.find(plan => plan.id === parseInt(planId));
    if (!plan) {
      throw new Error(`Meal plan with ID ${planId} not found`);
    }
    return plan;
  },

  // Create a new meal plan
  createMealPlan: async (planData) => {
    console.log('Using mock data for createMealPlan', planData);
    // Simulate creating a new meal plan with an ID
    const newPlan = {
      id: mockMealPlans.length + 1,
      ...planData
    };
    return newPlan;
  },

  // Get shopping list for a meal plan
  getShoppingList: async (planId) => {
    console.log(`Using mock data for getShoppingList for plan ID: ${planId}`);
    return mockShoppingList;
  }
};

// Export all APIs
export default {
  user: sqlUserAPI,
  recipe: sqlRecipeAPI,
  ingredient: sqlIngredientAPI,
  mealPlan: sqlMealPlanAPI,
};