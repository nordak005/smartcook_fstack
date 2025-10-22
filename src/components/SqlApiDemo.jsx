import React, { useState, useEffect } from "react";
import {
  sqlUserAPI,
  sqlRecipeAPI,
  sqlIngredientAPI,
  sqlMealPlanAPI,
} from "../services/sqlApi";

const SqlApiDemo = () => {
  const [activeTab, setActiveTab] = useState("recipes");
  const [recipes, setRecipes] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [selectedIngredients, setSelectedIngredients] = useState([]);

  // Load recipes on component mount
  useEffect(() => {
    if (activeTab === "recipes") {
      fetchRecipes();
    } else if (activeTab === "ingredients") {
      fetchIngredients();
    }
  }, [activeTab]);

  // Fetch recipes from SQL API
  const fetchRecipes = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await sqlRecipeAPI.getRecipes();
      setRecipes(data);
    } catch (err) {
      setError(`Failed to fetch recipes: ${err.message}`);
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch ingredients from SQL API
  const fetchIngredients = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await sqlIngredientAPI.getIngredients();
      setIngredients(data);
    } catch (err) {
      setError(`Failed to fetch ingredients: ${err.message}`);
      setIngredients([]);
    } finally {
      setLoading(false);
    }
  };

  // Get recipe recommendations based on selected ingredients
  const getRecommendations = async () => {
    if (selectedIngredients.length === 0) {
      setError("Please select at least one ingredient");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await sqlRecipeAPI.getRecommendations(selectedIngredients);
      setRecommendations(data);
    } catch (err) {
      setError(`Failed to get recipe suggestions: ${err.message}`);
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  // Toggle ingredient selection
  const toggleIngredient = (ingredient) => {
    if (selectedIngredients.includes(ingredient)) {
      setSelectedIngredients(selectedIngredients.filter((i) => i !== ingredient));
    } else {
      setSelectedIngredients([...selectedIngredients, ingredient]);
    }
  };

  return (
    <div className="sql-api-demo" style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h2>SQL API Integration Demo</h2>
      
      <div className="tabs" style={{ display: "flex", marginBottom: "20px" }}>
        <button
          onClick={() => setActiveTab("recipes")}
          style={{
            padding: "10px 15px",
            backgroundColor: activeTab === "recipes" ? "#4CAF50" : "#f1f1f1",
            color: activeTab === "recipes" ? "white" : "black",
            border: "none",
            borderRadius: "4px 0 0 4px",
            cursor: "pointer",
          }}
        >
          Recipes
        </button>
        <button
          onClick={() => setActiveTab("ingredients")}
          style={{
            padding: "10px 15px",
            backgroundColor: activeTab === "ingredients" ? "#4CAF50" : "#f1f1f1",
            color: activeTab === "ingredients" ? "white" : "black",
            border: "none",
            borderRadius: "0",
            cursor: "pointer",
          }}
        >
          Ingredients
        </button>
        <button
          onClick={() => setActiveTab("recommendations")}
          style={{
            padding: "10px 15px",
            backgroundColor: activeTab === "recommendations" ? "#4CAF50" : "#f1f1f1",
            color: activeTab === "recommendations" ? "white" : "black",
            border: "none",
            borderRadius: "0 4px 4px 0",
            cursor: "pointer",
          }}
        >
          Recommendations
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

      {loading ? (
        <div style={{ textAlign: "center", padding: "20px" }}>Loading...</div>
      ) : (
        <>
          {activeTab === "recipes" && (
            <div className="recipes-container">
              <h3>Recipes from SQL Database</h3>
              {recipes.length > 0 ? (
                <div className="recipes-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "15px" }}>
                  {recipes.map((recipe) => (
                    <div
                      key={recipe.id}
                      className="recipe-card"
                      style={{
                        border: "1px solid #ddd",
                        borderRadius: "4px",
                        padding: "15px",
                        backgroundColor: "#f9f9f9",
                      }}
                    >
                      <h4>{recipe.title}</h4>
                      <p>
                        <strong>Cooking Time:</strong> {recipe.cooking_time} mins
                      </p>
                      <p>
                        <strong>Difficulty:</strong> {recipe.difficulty}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No recipes found. The SQL API may not be running or the database is empty.</p>
              )}
            </div>
          )}

          {activeTab === "ingredients" && (
            <div className="ingredients-container">
              <h3>Ingredients from SQL Database</h3>
              {ingredients.length > 0 ? (
                <div className="ingredients-list" style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                  {ingredients.map((ingredient) => (
                    <div
                      key={ingredient.id}
                      className="ingredient-item"
                      style={{
                        border: "1px solid #ddd",
                        borderRadius: "4px",
                        padding: "10px",
                        backgroundColor: "#f9f9f9",
                        minWidth: "150px",
                      }}
                    >
                      <h4>{ingredient.name}</h4>
                      <p>
                        <strong>Category:</strong> {ingredient.category}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No ingredients found. The SQL API may not be running or the database is empty.</p>
              )}
            </div>
          )}

          {activeTab === "recommendations" && (
            <div className="recommendations-container">
              <h3>Recipe Recommendations</h3>
              <div className="ingredient-selection" style={{ marginBottom: "20px" }}>
                <h4>Select ingredients you have:</h4>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "15px" }}>
                  {["chicken", "rice", "tomato", "onion", "garlic", "beef", "pasta", "potato"].map((ingredient) => (
                    <button
                      key={ingredient}
                      onClick={() => toggleIngredient(ingredient)}
                      style={{
                        padding: "8px 12px",
                        backgroundColor: selectedIngredients.includes(ingredient) ? "#4CAF50" : "#f1f1f1",
                        color: selectedIngredients.includes(ingredient) ? "white" : "black",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                    >
                      {ingredient}
                    </button>
                  ))}
                </div>
                <button
                  onClick={getRecommendations}
                  style={{
                    padding: "10px 15px",
                    backgroundColor: "#2196F3",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                >
                  Get Recommendations
                </button>
              </div>

              {recommendations.length > 0 ? (
                <div className="recommendations-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "15px" }}>
                  {recommendations.map((recipe) => (
                    <div
                      key={recipe.id}
                      className="recipe-card"
                      style={{
                        border: "1px solid #ddd",
                        borderRadius: "4px",
                        padding: "15px",
                        backgroundColor: "#f9f9f9",
                      }}
                    >
                      <h4>{recipe.title}</h4>
                      <p>
                        <strong>Cooking Time:</strong> {recipe.cooking_time} mins
                      </p>
                      <p>
                        <strong>Difficulty:</strong> {recipe.difficulty}
                      </p>
                      <p>
                        <strong>Match:</strong> {recipe.match_percentage}%
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No recommendations yet. Select ingredients and click "Get Recommendations".</p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SqlApiDemo;