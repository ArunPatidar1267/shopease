import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useCart, useAuth, useTheme } from "../context/AppContext";
import "./Navbar.css";

export default function Navbar() {
  const { cartCount } = useCart();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/shop?search=${encodeURIComponent(search.trim())}`);
  };

  return (
    <nav className="navbar">
      <div className="nav-inner">
        <Link to="/" className="nav-logo">
          <span className="logo-icon">⚡</span>
          <span>Shop<strong>Ease</strong></span>
        </Link>

        <form className="nav-search" onSubmit={handleSearch}>
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>

        <div className="nav-actions">
          <Link to="/shop" className={`nav-link ${location.pathname === "/shop" ? "active" : ""}`}>Shop</Link>
          
          <button 
            className="theme-toggle" 
            onClick={toggleTheme}
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>

          {user ? (
            <div className="user-menu">
              <button className="user-btn">👤 {user.name.split(" ")[0]}</button>
              <div className="user-dropdown">
                <Link to="/orders">My Orders</Link>
                <button onClick={() => { logout(); navigate("/"); }}>Logout</button>
              </div>
            </div>
          ) : (
            <Link to="/login" className="nav-link">Login</Link>
          )}

          <Link to="/cart" className="cart-btn">
            🛒
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>
        </div>
      </div>
    </nav>
  );
}
