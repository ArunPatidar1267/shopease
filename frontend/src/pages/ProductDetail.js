import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { API, useCart, useToast } from "../context/AppContext";
import "./ProductDetail.css";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const { dispatch } = useCart();
  const showToast = useToast();

  useEffect(() => {
    setLoading(true);
    API.get(`/products/${id}`)
      .then((r) => {
        setProduct(r.data);
        // Fetch related products
        API.get(`/products?category=${r.data.category}&limit=5`)
          .then((res) => setRelated(res.data.products.filter(p => p._id !== id)))
          .catch(() => {});
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  const addToCart = () => {
    for (let i = 0; i < qty; i++) dispatch({ type: "ADD", item: product });
    showToast(`${qty}x ${product.name} added to cart! 🛒`, "success");
  };

  const stars = (r) => "★".repeat(Math.round(r)) + "☆".repeat(5 - Math.round(r));

  if (loading) return <div className="spinner" />;
  if (!product) return (
    <div className="not-found">
      <h2>Product not found</h2>
      <Link to="/shop" className="btn-back">← Back to Shop</Link>
    </div>
  );

  return (
    <div className="detail-page fade-up">
      <Link to="/shop" className="breadcrumb">← Back to Shop</Link>

      <div className="detail-layout">
        <div className="detail-image">
          <img src={product.image} alt={product.name} />
          {product.featured && <span className="feat-tag">⭐ Featured</span>}
        </div>

        <div className="detail-info">
          <span className="detail-cat">{product.category}</span>
          <h1>{product.name}</h1>

          <div className="detail-rating">
            <span className="stars">{stars(product.rating)}</span>
            <span className="rating-num">{product.rating}</span>
            <span className="rating-count">({product.reviews?.toLocaleString()} reviews)</span>
          </div>

          <div className="detail-price">${product.price.toFixed(2)}</div>

          <p className="detail-desc">{product.description}</p>

          <div className="detail-meta">
            <div className="meta-item">
              <span className="meta-label">Availability</span>
              <span className={`meta-value ${product.stock > 0 ? "in-stock" : "out"}`}>
                {product.stock > 0 ? `✓ In Stock (${product.stock} left)` : "✗ Out of Stock"}
              </span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Category</span>
              <span className="meta-value">{product.category}</span>
            </div>
          </div>

          <div className="detail-actions">
            <div className="qty-control">
              <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(Math.min(product.stock, qty + 1))}>+</button>
            </div>
            <button className="add-to-cart-btn" onClick={addToCart} disabled={product.stock === 0}>
              🛒 Add to Cart
            </button>
          </div>

          <div className="detail-badges">
            <span>🚚 Free shipping over $99</span>
            <span>↩️ 30-day returns</span>
            <span>🔒 Secure checkout</span>
          </div>
        </div>
      </div>

      {/* ── Product Details Section ── */}
      <div className="detail-section">
        <h2 className="section-title">Product Details</h2>
        <div className="specs-grid">
          <div className="spec-item">
            <span className="spec-label">Material</span>
            <span className="spec-value">{product.category === "Clothing" ? "100% Organic Cotton" : "Premium Grade Components"}</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Weight</span>
            <span className="spec-value">0.5 - 2.5 lbs</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Warranty</span>
            <span className="spec-value">1 Year Limited Warranty</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Model Number</span>
            <span className="spec-value">SE-{product._id.slice(-6).toUpperCase()}</span>
          </div>
        </div>
        <p className="extra-desc">
          Experience the pinnacle of quality with {product.name}. Designed for those who refuse to compromise, 
          this {product.category.toLowerCase()} masterpiece combines cutting-edge technology with timeless aesthetics. 
          Every detail has been meticulously crafted to provide you with the best possible experience.
        </p>
      </div>

      {/* ── Feedback Section ── */}
      <div className="detail-section">
        <h2 className="section-title">User Feedback</h2>
        <div className="reviews-list">
          {[
            { user: "Alex J.", rating: 5, date: "2 days ago", comment: "Absolutely stunning! The quality exceeded my expectations. Highly recommend to anyone looking for the best in class." },
            { user: "Sarah M.", rating: 4, date: "1 week ago", comment: "Very good product. The shipping was fast and the packaging was premium. Minor scratch on the box but the product is perfect." },
            { user: "Michael R.", rating: 5, date: "2 weeks ago", comment: "Best purchase this year. The battery life (if applicable) and build quality are top-notch." }
          ].map((rev, i) => (
            <div key={i} className="review-card">
              <div className="review-header">
                <span className="rev-user">{rev.user}</span>
                <span className="rev-stars">{stars(rev.rating)}</span>
                <span className="rev-date">{rev.date}</span>
              </div>
              <p className="rev-comment">{rev.comment}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Related Products Section ── */}
      {related.length > 0 && (
        <div className="detail-section">
          <h2 className="section-title">Customers Also Viewed</h2>
          <div className="related-grid">
            {related.map(p => (
              <Link key={p._id} to={`/product/${p._id}`} className="related-card">
                <img src={p.image} alt={p.name} />
                <div className="rel-info">
                  <h3>{p.name}</h3>
                  <span className="rel-price">${p.price.toFixed(2)}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
