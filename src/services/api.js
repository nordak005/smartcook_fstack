/**
 * API Service for SmartCook
 * Handles all communication with the backend
 */

const API_URL = 'http://localhost:8000'; // Update this with your actual backend URL

// Helper function for making API requests
async function fetchAPI(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`;
  
  // Default headers
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Include session ID if available
  const sessionId = localStorage.getItem('smartcook_session_id');
  if (sessionId && options.includeSession !== false) {
    // Add session ID as query parameter
    const urlWithSession = url.includes('?') 
      ? `${url}&session_id=${sessionId}` 
      : `${url}?session_id=${sessionId}`;
    const config = {
      ...options,
      headers,
    };
    
    try {
      const response = await fetch(urlWithSession, config);
      
      // Handle HTTP errors
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `API Error: ${response.status}`);
      }
      
      // Parse JSON response
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  } else {
    const config = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(url, config);
      
      // Handle HTTP errors
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `API Error: ${response.status}`);
      }
      
      // Parse JSON response
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }
}

// User Authentication
export const authAPI = {
  login: async (email, password) => {
    const data = await fetchAPI('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
      includeSession: false, // Don't include session for login
    });
    localStorage.setItem('smartcook_session_id', data.session_id);
    localStorage.setItem('smartcook_user', JSON.stringify(data.user));
    return data;
  },
  
  register: async (userData) => {
    return fetchAPI('/users/', {
      method: 'POST',
      body: JSON.stringify(userData),
      includeSession: false, // Don't include session for registration
    });
  },
  
  getCurrentUser: async () => {
    return fetchAPI('/me');
  },
  
  logout: async () => {
    const sessionId = localStorage.getItem('smartcook_session_id');
    if (sessionId) {
      try {
        await fetchAPI('/logout', {
          method: 'POST',
          includeSession: false,
        });
      } catch (error) {
        console.error('Logout API call failed:', error);
      }
    }
    localStorage.removeItem('smartcook_session_id');
    localStorage.removeItem('smartcook_user');
  }
};

// Recipe API
export const recipeAPI = {
  getAll: async () => {
    return fetchAPI('/recipes/');
  },
  
  getById: async (id) => {
    return fetchAPI(`/recipes/${id}`);
  },
  
  create: async (recipeData) => {
    return fetchAPI('/recipes/', {
      method: 'POST',
      body: JSON.stringify(recipeData),
    });
  },
  
  recommend: async (ingredients) => {
    return fetchAPI('/recipes/recommend', {
      method: 'POST',
      body: JSON.stringify({ ingredients }),
    });
  }
};

// Ingredient API
export const ingredientAPI = {
  getAll: async () => {
    return fetchAPI('/ingredients/');
  },
  
  create: async (ingredientData) => {
    return fetchAPI('/ingredients/', {
      method: 'POST',
      body: JSON.stringify(ingredientData),
    });
  }
};

// Meal Plan API
export const mealPlanAPI = {
  create: async (mealPlanData) => {
    return fetchAPI('/mealplan', {
      method: 'POST',
      body: JSON.stringify(mealPlanData),
    });
  },
  
  getByUserId: async (userId) => {
    return fetchAPI(`/mealplan/${userId}`);
  }
};

// Shopping List API
export const shoppingListAPI = {
  generate: async (userId) => {
    return fetchAPI(`/shoppinglist/${userId}`);
  }
};

export default {
  auth: authAPI,
  recipes: recipeAPI,
  ingredients: ingredientAPI,
  mealPlans: mealPlanAPI,
  shoppingList: shoppingListAPI
};