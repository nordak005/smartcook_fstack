import React, { useState, useEffect } from "react";
import {
  authAPI as userAPI,
  recipeAPI,
  ingredientAPI,
  mealPlanAPI,
  shoppingListAPI,
} from "../services/api";

// SQL API base URL
const SQL_API_URL = "http://localhost:8000";

const ApiTest = ({ user }) => {
  const [testResults, setTestResults] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // SQL API test states
  const [sqlTestResults, setSqlTestResults] = useState({});
  const [sqlIsLoading, setSqlIsLoading] = useState(false);
  const [sqlError, setSqlError] = useState(null);

  const runTests = async () => {
    setIsLoading(true);
    setError(null);
    const results = {};

    try {
      // Test user authentication
      if (!user) {
        results.auth = {
          status: "skipped",
          message:
            "User not logged in. Please log in to test authenticated endpoints.",
        };
      } else {
        results.auth = {
          status: "success",
          message: `Authenticated as ${user.username || user.email}`,
        };
      }

      // Test recipe API
      try {
        const recipes = await recipeAPI.getAll();
        results.recipes = {
          status: "success",
          message: `Successfully fetched ${recipes.length} recipes`,
        };
      } catch (e) {
        results.recipes = {
          status: "error",
          message: `Failed to fetch recipes: ${e.message}`,
        };
      }

      // Test ingredient API
      try {
        const ingredients = await ingredientAPI.getAll();
        results.ingredients = {
          status: "success",
          message: `Successfully fetched ${ingredients.length} ingredients`,
        };
      } catch (e) {
        results.ingredients = {
          status: "error",
          message: `Failed to fetch ingredients: ${e.message}`,
        };
      }

      // Test recommendation API
      try {
        const recommendations = await recipeAPI.recommend(["chicken", "rice"]);
        results.recommendations = {
          status: "success",
          message: `Successfully fetched ${recommendations.length} recommendations`,
        };
      } catch (e) {
        results.recommendations = {
          status: "error",
          message: `Failed to fetch recommendations: ${e.message}`,
        };
      }

      // Test meal plan API (authenticated)
      if (user) {
        try {
          const mealPlans = await mealPlanAPI.getByUserId(user.user_id);
          results.mealPlans = {
            status: "success",
            message: `Successfully fetched meal plans`,
          };
        } catch (e) {
          results.mealPlans = {
            status: "error",
            message: `Failed to fetch meal plans: ${e.message}`,
          };
        }

        // Test shopping list API (authenticated)
        try {
          const shoppingList = await shoppingListAPI.generate(user.user_id);
          results.shoppingList = {
            status: "success",
            message: `Successfully generated shopping list with ${
              shoppingList.shopping_list?.length || 0
            } items`,
          };
        } catch (e) {
          results.shoppingList = {
            status: "error",
            message: `Failed to generate shopping list: ${e.message}`,
          };
        }
      } else {
        results.mealPlans = {
          status: "skipped",
          message: "Authentication required",
        };
        results.shoppingList = {
          status: "skipped",
          message: "Authentication required",
        };
      }
    } catch (e) {
      setError(`Test execution failed: ${e.message}`);
    } finally {
      setIsLoading(false);
      setTestResults(results);
    }
  };

  // Function to test SQL APIs
  const runSqlTests = async () => {
    setSqlIsLoading(true);
    setSqlError(null);
    const results = {};

    try {
      // Test SQL User API
      try {
        const response = await fetch(`${SQL_API_URL}/users/`);
        if (response.ok) {
          results.sqlUsers = {
            status: "success",
            message: "Successfully connected to SQL Users API",
          };
        } else {
          results.sqlUsers = {
            status: "error",
            message: `Failed to connect to SQL Users API: ${response.statusText}`,
          };
        }
      } catch (e) {
        results.sqlUsers = {
          status: "error",
          message: `Failed to connect to SQL Users API: ${e.message}`,
        };
      }

      // Test SQL Recipes API
      try {
        const response = await fetch(`${SQL_API_URL}/recipes/`);
        if (response.ok) {
          const data = await response.json();
          results.sqlRecipes = {
            status: "success",
            message: `Successfully fetched ${data.length} recipes from SQL API`,
          };
        } else {
          results.sqlRecipes = {
            status: "error",
            message: `Failed to fetch recipes from SQL API: ${response.statusText}`,
          };
        }
      } catch (e) {
        results.sqlRecipes = {
          status: "error",
          message: `Failed to connect to SQL Recipes API: ${e.message}`,
        };
      }

      // Test SQL Ingredients API
      try {
        const response = await fetch(`${SQL_API_URL}/ingredients/`);
        if (response.ok) {
          const data = await response.json();
          results.sqlIngredients = {
            status: "success",
            message: `Successfully fetched ${data.length} ingredients from SQL API`,
          };
        } else {
          results.sqlIngredients = {
            status: "error",
            message: `Failed to fetch ingredients from SQL API: ${response.statusText}`,
          };
        }
      } catch (e) {
        results.sqlIngredients = {
          status: "error",
          message: `Failed to connect to SQL Ingredients API: ${e.message}`,
        };
      }

      // Test SQL Recipe Recommendations API
      try {
        const response = await fetch(`${SQL_API_URL}/recipes/recommend`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ ingredients: ["chicken", "rice"] }),
        });
        
        if (response.ok) {
          const data = await response.json();
          results.sqlRecommendations = {
            status: "success",
            message: `Successfully fetched recommendations from SQL API`,
          };
        } else {
          results.sqlRecommendations = {
            status: "error",
            message: `Failed to fetch recommendations from SQL API: ${response.statusText}`,
          };
        }
      } catch (e) {
        results.sqlRecommendations = {
          status: "error",
          message: `Failed to connect to SQL Recommendations API: ${e.message}`,
        };
      }
    } catch (e) {
      setSqlError(`SQL API test execution failed: ${e.message}`);
    } finally {
      setSqlIsLoading(false);
      setSqlTestResults(results);
    }
  };

  return (
    <div
      className="api-test-container"
      style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}
    >
      <h2>API Integration Test</h2>
      
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <button
          onClick={runTests}
          disabled={isLoading}
          style={{
            padding: "10px 15px",
            backgroundColor: "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: isLoading ? "not-allowed" : "pointer",
            opacity: isLoading ? 0.7 : 1,
          }}
        >
          {isLoading ? "Running Tests..." : "Run API Tests"}
        </button>
        
        <button
          onClick={runSqlTests}
          disabled={sqlIsLoading}
          style={{
            padding: "10px 15px",
            backgroundColor: "#2196F3",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: sqlIsLoading ? "not-allowed" : "pointer",
            opacity: sqlIsLoading ? 0.7 : 1,
          }}
        >
          {sqlIsLoading ? "Running SQL Tests..." : "Run SQL API Tests"}
        </button>
      </div>

      {error && (
        <div
          style={{
            color: "red",
            margin: "15px 0",
            padding: "10px",
            backgroundColor: "#ffebee",
            borderRadius: "4px",
          }}
        >
          {error}
        </div>
      )}

      {sqlError && (
        <div
          style={{
            color: "red",
            margin: "15px 0",
            padding: "10px",
            backgroundColor: "#ffebee",
            borderRadius: "4px",
          }}
        >
          {sqlError}
        </div>
      )}

      {Object.keys(testResults).length > 0 && (
        <div style={{ marginTop: "20px" }}>
          <h3>Regular API Test Results</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th
                  style={{
                    textAlign: "left",
                    padding: "8px",
                    borderBottom: "1px solid #ddd",
                  }}
                >
                  API
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "8px",
                    borderBottom: "1px solid #ddd",
                  }}
                >
                  Status
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "8px",
                    borderBottom: "1px solid #ddd",
                  }}
                >
                  Message
                </th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(testResults).map(([api, result]) => (
                <tr key={api}>
                  <td
                    style={{ padding: "8px", borderBottom: "1px solid #ddd" }}
                  >
                    {api}
                  </td>
                  <td
                    style={{
                      padding: "8px",
                      borderBottom: "1px solid #ddd",
                      color:
                        result.status === "success"
                          ? "green"
                          : result.status === "error"
                          ? "red"
                          : "orange",
                    }}
                  >
                    {result.status}
                  </td>
                  <td
                    style={{ padding: "8px", borderBottom: "1px solid #ddd" }}
                  >
                    {result.message}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {Object.keys(sqlTestResults).length > 0 && (
        <div style={{ marginTop: "20px" }}>
          <h3>SQL API Test Results</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th
                  style={{
                    textAlign: "left",
                    padding: "8px",
                    borderBottom: "1px solid #ddd",
                  }}
                >
                  API
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "8px",
                    borderBottom: "1px solid #ddd",
                  }}
                >
                  Status
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "8px",
                    borderBottom: "1px solid #ddd",
                  }}
                >
                  Message
                </th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(sqlTestResults).map(([api, result]) => (
                <tr key={api}>
                  <td
                    style={{ padding: "8px", borderBottom: "1px solid #ddd" }}
                  >
                    {api}
                  </td>
                  <td
                    style={{
                      padding: "8px",
                      borderBottom: "1px solid #ddd",
                      color:
                        result.status === "success"
                          ? "green"
                          : result.status === "error"
                          ? "red"
                          : "orange",
                    }}
                  >
                    {result.status}
                  </td>
                  <td
                    style={{ padding: "8px", borderBottom: "1px solid #ddd" }}
                  >
                    {result.message}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ApiTest;
