import products from "../data/products";

const UNIT_CONVERSIONS = {
  kg: { unit: "g", multiplier: 1000 },
  g: { unit: "g", multiplier: 1 },
  l: { unit: "ml", multiplier: 1000 },
  litre: { unit: "ml", multiplier: 1000 },
  litres: { unit: "ml", multiplier: 1000 },
  ml: { unit: "ml", multiplier: 1 },
};

function parseIngredient(raw) {
  const original = String(raw || "").trim();

  const match = original.match(
    /^(\d+(?:\.\d+)?|\d+\/\d+)?\s*(kg|g|litres?|l|ml|cups?|tbsp|tsp|tablespoons?|teaspoons?|cloves?|each|pieces?|packs?)?\s*(?:of\s+)?(.+)$/i
  );

  if (!match) {
    return {
      original,
      amount: null,
      unit: "",
      name: original.toLowerCase(),
    };
  }

  let amount = match[1] ? Number(match[1]) : null;

  if (match[1]?.includes("/")) {
    const [numerator, denominator] = match[1].split("/");
    amount = Number(numerator) / Number(denominator);
  }

  return {
    original,
    amount,
    unit: (match[2] || "").toLowerCase(),
    name: match[3].toLowerCase().replace(/\(.*?\)/g, "").trim(),
  };
}

function findProduct(ingredientName) {
  const cleaned = ingredientName
    .replace(/fresh|chopped|diced|sliced|grated|crushed|large|small|medium|optional|finely|roughly/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return products.find((product) => {
    return product.aliases.some((alias) => {
      return (
        cleaned === alias ||
        cleaned.includes(alias) ||
        alias.includes(cleaned)
      );
    });
  });
}

function calculatePackQuantity(ingredient, product) {
  if (!ingredient.amount || !ingredient.unit) return 1;

  const conversion = UNIT_CONVERSIONS[ingredient.unit];

  if (!conversion) return 1;

  const productUnit = product.packUnit;

  if (conversion.unit !== productUnit) return 1;

  return Math.max(
    1,
    Math.ceil(
      (ingredient.amount * conversion.multiplier) / product.packSize
    )
  );
}

export function addRecipeIngredientsToCart(recipe) {
  const existingCart = JSON.parse(
    localStorage.getItem("shoppingCart") || "[]"
  );

  const ingredients = Array.isArray(recipe.ingredients)
    ? recipe.ingredients
    : [];

  const updatedCart = [...existingCart];

  ingredients.forEach((rawIngredient) => {
    const ingredient = parseIngredient(rawIngredient);

    if (!ingredient.name) return;

    const product = findProduct(ingredient.name);

    if (!product) {
      const customId = `custom-${ingredient.name.replace(/\W+/g, "-")}`;

      const existing = updatedCart.find(
        (item) => item.id === customId
      );

      if (existing) {
        existing.recipeSources = [
          ...new Set([
            ...(existing.recipeSources || []),
            recipe.title,
          ]),
        ];
      } else {
        updatedCart.push({
          id: customId,
          name: ingredient.name,
          category: "Other ingredients",
          price: 0,
          unit: ingredient.unit || "as required",
          quantity: 1,
          isCustom: true,
          recipeQuantity: ingredient.original,
          recipeSources: [recipe.title],
        });
      }

      return;
    }

    const quantity = calculatePackQuantity(ingredient, product);

    const existing = updatedCart.find(
      (item) => item.id === product.id
    );

    if (existing) {
      existing.quantity += quantity;
      existing.recipeSources = [
        ...new Set([
          ...(existing.recipeSources || []),
          recipe.title,
        ]),
      ];
    } else {
      updatedCart.push({
        ...product,
        quantity,
        recipeQuantity: ingredient.original,
        recipeSources: [recipe.title],
      });
    }
  });

  localStorage.setItem("shoppingCart", JSON.stringify(updatedCart));
  window.dispatchEvent(new Event("cartUpdated"));

  return updatedCart;
}