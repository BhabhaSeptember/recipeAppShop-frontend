import React from "react";
import API_URL from "../api";
import { addRecipeIngredientsToCart } from "../utils/recipeCart";
import "./RecipeDetailModal.css";

export default function RecipeDetailModal({ recipe }) {
  if (!recipe) return null;

  const handleAddIngredients = () => {
    const updatedCart = addRecipeIngredientsToCart(recipe);

    const addedCount = updatedCart.reduce(
      (total, item) =>
        total + (item.recipeSources?.includes(recipe.title) ? 1 : 0),
      0
    );

    alert(
      `${addedCount} ingredients from "${recipe.title}" added to your basket.`
    );
  };

  return (
    <div className="recipe-detail">
      <div className="recipe-detail-header">
        <div>
          <span className="recipe-detail-eyebrow">FROM OUR RECIPE COLLECTION</span>
          <h2>{recipe.title}</h2>
          {recipe.time && <p>Preparation time: {recipe.time}</p>}
        </div>
      </div>

      {recipe.coverImage && (
        <img
          className="recipe-detail-image"
          src={`${API_URL}/images/${recipe.coverImage}`}
          alt={recipe.title}
        />
      )}

      <section className="recipe-detail-section">
        <div className="recipe-detail-section-heading">
          <h3>Ingredients</h3>
          <button
            type="button"
            className="recipe-add-all-button"
            onClick={handleAddIngredients}
          >
            <span>＋</span> Add all ingredients to basket
          </button>
        </div>

        <ul className="recipe-ingredient-list">
          {recipe.ingredients?.map((ingredient, index) => (
            <li key={index}>
              <span>{ingredient}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="recipe-detail-section">
        <h3>Method</h3>
        <p className="recipe-instructions">{recipe.instructions}</p>
      </section>

      {recipe.createdBy?.email && (
        <p className="recipe-creator">
          Shared by {recipe.createdBy.email}
        </p>
      )}
    </div>
  );
}