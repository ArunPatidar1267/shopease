import { useCart, useToast } from "../context/AppContext";
import { Link } from "react-router-dom";
import "./ProductCard.css";

export default function ProductCard({ product }) {
  const { dispatch } = useCart();
  const showToast = useToast();

  const addToCart = (e) => {
    e.preventDefault();
    dispatch({ type: "ADD", item: product });
    showToast(`${product.name} added to cart! 🛒`, "success");
  };

  const stars = "★".repeat(Math.round(product.rating)) + "☆".repeat(5 - Math.round(product.rating));

  return (
    <Link to={`/product/${product._id}`} className="product-card">
      <div className="card-image">
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.featured && <span className="featured-badge">⭐ Featured</span>}
        {product.stock < 10 && <span className="low-stock-badge">Low Stock</span>}
      </div>
      <div className="card-body">
        <span className="card-category">{product.category}</span>
        <h3 className="card-name">{product.name}</h3>
        <div className="card-rating">
          <span className="stars">{stars}</span>
          <span className="reviews">({product.reviews?.toLocaleString()})</span>
        </div>
        <div className="card-footer">
          <span className="card-price">${product.price.toFixed(2)}</span>
          <button className="add-btn" onClick={addToCart}>+ Cart</button>
        </div>
      </div>
    </Link>
  );
}
