import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { API } from "../context/AppContext";
import ProductCard from "../components/ProductCard";
import "./Home.css";

const CATEGORIES = ["Electronics", "Clothing", "Books", "Home", "Sports", "Beauty"];
const CAT_ICONS  = { Electronics: "💻", Clothing: "👕", Books: "📚", Home: "🏠", Sports: "🏋️", Beauty: "✨" };

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [catIndex, setCatIndex] = useState(0);

  useEffect(() => {
    API.get("/products/featured")
      .then((r) => setFeatured(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));

    const interval = setInterval(() => {
      setCatIndex((prev) => (prev + 1) % CATEGORIES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content fade-up">
          <div className="hero-tag">🚀 New Arrivals Every Week</div>
          <h1>
            Everything You Need,<br />
            <span className="hero-accent">One Place.</span>
          </h1>
          <p>Premium products across Electronics, Fashion, Books & more — shipped fast, priced right.</p>
          <div className="hero-cta">
            <Link to="/shop" className="btn-primary">Shop Now →</Link>
            <div className="cat-slider-container">
              <Link 
                to={`/shop?category=${CATEGORIES[catIndex]}`} 
                className="btn-ghost cat-slide"
                key={CATEGORIES[catIndex]}
              >
                View {CATEGORIES[catIndex]}
              </Link>
            </div>
          </div>
          <div className="hero-stats">
            <div className="stat"><strong>20+</strong><span>Products</span></div>
            <div className="stat-divider"/>
            <div className="stat"><strong>6</strong><span>Categories</span></div>
            <div className="stat-divider"/>
            <div className="stat"><strong>4.7★</strong><span>Avg Rating</span></div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-blob"/>
          <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop" alt="Featured" className="hero-img"/>
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <div className="section-header">
          <h2>Shop by Category</h2>
          <Link to="/shop" className="see-all">See all →</Link>
        </div>
        <div className="category-grid">
          {CATEGORIES.map((cat) => (
            <Link key={cat} to={`/shop?category=${cat}`} className="category-card">
              <span className="cat-icon">{CAT_ICONS[cat]}</span>
              <span className="cat-name">{cat}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="section">
        <div className="section-header">
          <h2>⭐ Featured Products</h2>
          <Link to="/shop" className="see-all">View all →</Link>
        </div>
        {loading ? (
          <div className="products-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 360 }} />
            ))}
          </div>
        ) : (
          <div className="products-grid">
            {featured.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </section>

      {/* Banner */}
      <section className="promo-banner">
        <div className="promo-content">
          <span className="promo-tag">Limited Time</span>
          <h3>Free Shipping on Orders Over $99</h3>
          <p>Shop smarter with ShopEase — quality products, fast delivery.</p>
          <Link to="/shop" className="btn-primary">Shop Now</Link>
        </div>
      </section>
    </div>
  );
}
