import { useMemo, useState } from "react";
import products from "../data/products";
import "./Shop.css";

const categories = [
  "All Products",
  "Fruit & Vegetables",
  "Dairy & Eggs",
  "Meat & Poultry",
  "Pantry",
  "Bakery",
];

function readCart() {
  try {
    return JSON.parse(localStorage.getItem("shoppingCart")) || [];
  } catch {
    return [];
  }
}

export default function Shop() {
  const [activeCategory, setActiveCategory] = useState("All Products");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState(readCart);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "All Products" ||
        product.category === activeCategory;

      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const addToCart = (product) => {
    const existing = cart.find((item) => item.id === product.id);

    const updatedCart = existing
      ? cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      : [...cart, { ...product, quantity: 1 }];

    setCart(updatedCart);
    localStorage.setItem("shoppingCart", JSON.stringify(updatedCart));
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const cartQuantity = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <main className="shop-page">
      <section className="shop-hero">
        <div>
          <span className="shop-eyebrow">THE MARKETPLACE</span>
          <h1>Good food starts<br />with good ingredients.</h1>
          <p>
            Discover fresh produce, everyday essentials and everything
            you need to bring your favourite recipes to life.
          </p>
          <a href="#products" className="shop-hero-button">
            Explore the shop
          </a>
        </div>
        <div className="shop-hero-note">
          <span>FRESH</span>
          <span>THOUGHTFULLY</span>
          <span>SELECTED.</span>
        </div>
      </section>

      <section className="shop-content" id="products">
        <div className="shop-heading">
          <div>
            <span className="shop-eyebrow">OUR SELECTION</span>
            <h2>Shop the essentials</h2>
            <p>Everything you need for something delicious.</p>
          </div>

          <div className="shop-cart-summary">
            <span>YOUR BASKET</span>
            <strong>{cartQuantity} {cartQuantity === 1 ? "item" : "items"}</strong>
          </div>
        </div>

        <div className="shop-toolbar">
          <div className="shop-categories">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  activeCategory === category
                    ? "category-button selected"
                    : "category-button"
                }
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <input
            className="shop-search"
            type="search"
            placeholder="Search groceries..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="product-grid">
          {filteredProducts.map((product) => (
            <article className="product-card" key={product.id}>
              <div className="product-image-wrap">
                <img src={product.image} alt={product.name} />
                <span className="product-category">{product.category}</span>
              </div>

              <div className="product-info">
                <h3>{product.name}</h3>
                <span className="product-unit">{product.unit}</span>

                <div className="product-bottom">
                  <strong>R {product.price.toFixed(2)}</strong>
                  <button onClick={() => addToCart(product)}>
                    Add +
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="shop-empty">
            <h3>No products found</h3>
            <p>Try another search or choose a different category.</p>
          </div>
        )}

        <p className="shop-demo-note">
          Portfolio demonstration store · Product prices and availability are illustrative.
        </p>
      </section>
    </main>
  );
}