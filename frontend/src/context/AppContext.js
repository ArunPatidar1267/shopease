import { createContext, useContext, useReducer, useEffect, useState } from "react";
import axios from "axios";

// ── API ───────────────────────────────────────────────────────────────────────
const API = axios.create({ baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api" });
API.interceptors.request.use((cfg) => {
  const token = localStorage.getItem("token");
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});
export { API };

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !err.config.url.includes("/login")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login?error=session_expired";
    }
    return Promise.reject(err);
  }
);

// ── Cart Context ──────────────────────────────────────────────────────────────
const CartContext = createContext(null);

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD": {
      const existing = state.find((i) => i._id === action.item._id);
      if (existing) return state.map((i) => i._id === action.item._id ? { ...i, qty: i.qty + 1 } : i);
      return [...state, { ...action.item, qty: 1 }];
    }
    case "REMOVE":    return state.filter((i) => i._id !== action.id);
    case "UPDATE_QTY":return state.map((i) => i._id === action.id ? { ...i, qty: action.qty } : i);
    case "CLEAR":     return [];
    default:          return state;
  }
}

// ── Auth Context ──────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

// ── Theme Context ─────────────────────────────────────────────────────────────
const ThemeContext = createContext(null);

// ── Toast Context ─────────────────────────────────────────────────────────────
const ToastContext = createContext(null);

// ── Combined Provider ─────────────────────────────────────────────────────────
export function AppProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, [], () => {
    try { return JSON.parse(localStorage.getItem("cart")) || []; } catch { return []; }
  });
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("user")) || null; } catch { return null; }
  });
  const [toast, setToast] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");

  useEffect(() => { localStorage.setItem("cart", JSON.stringify(cart)); }, [cart]);

  useEffect(() => {
    localStorage.setItem("theme", theme);
    if (theme === "light") {
      document.body.classList.add("light-mode");
    } else {
      document.body.classList.remove("light-mode");
    }
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === "dark" ? "light" : "dark");

  const showToast = (msg, type = "info") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const login = (userData, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <AuthContext.Provider value={{ user, login, logout }}>
        <CartContext.Provider value={{ cart, dispatch, cartTotal, cartCount }}>
          <ToastContext.Provider value={showToast}>
            {children}
            {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
          </ToastContext.Provider>
        </CartContext.Provider>
      </AuthContext.Provider>
    </ThemeContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
export const useAuth = () => useContext(AuthContext);
export const useToast = () => useContext(ToastContext);
export const useTheme = () => useContext(ThemeContext);
