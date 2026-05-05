import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { API } from "../context/AppContext";
import ProductCard from "../components/ProductCard";
import "./Shop.css";

const CATEGORIES = ["All", "Electronics", "Clothing", "Books", "Home", "Sports", "Beauty"];
const SORTS = [
  { value: "",           label: "Featured" },
  { value: "price_asc",  label: "Price: Low → High" },
  { value: "price_desc", label: "Price: High → Low" },
  { value: "rating",     label: "Top Rated" },
  { value: "newest",     label: "Newest" },
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const category = params.get("category") || "All";
  const search   = params.get("search") || "";
  const sort     = params.get("sort") || "";

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams({ page, limit: 12 });
      if (category !== "All") q.set("category", category);
      if (search) q.set("search", search);
      if (sort) q.set("sort", sort);

      const { data } = await API.get(`/products?${q}`);
      setProducts(data.products);
      setTotal(data.total);
      setPages(data.pages);
    } catch {}
    setLoading(false);
  }, [category, search, sort, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);
  useEffect(() => { setPage(1); }, [category, search, sort]);

  const set = (key, val) => {
    const p = new URLSearchParams(params);
    if (val) p.set(key, val); else p.delete(key);
    setParams(p);
  };

  return (
    <div className="shop-page">
      <aside className="shop-sidebar">
        <div className="sidebar-section">
          <h3>Categories</h3>
          <div className="cat-list">
            {CATEGORIES.map((c) => (
              <button key={c} className={`cat-btn ${category === c ? "active" : ""}`} onClick={() => set("category", c === "All" ? "" : c)}>
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="sidebar-section">
          <h3>Sort By</h3>
          <div className="sort-list">
            {SORTS.map((s) => (
              <button key={s.value} className={`cat-btn ${sort === s.value ? "active" : ""}`} onClick={() => set("sort", s.value)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      <main className="shop-main">
        <div className="shop-header">
          <div>
            <h1>
              {search ? `Results for "${search}"` : category === "All" ? "All Products" : category}
            </h1>
            <span className="result-count">{total} products found</span>
          </div>
          {search && (
            <button className="clear-btn" onClick={() => set("search", "")}>✕ Clear search</button>
          )}
        </div>

        {loading ? (
          <div className="products-grid">
            {[...Array(12)].map((_, i) => <div key={i} className="skeleton" style={{ height: 360 }} />)}
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <span>🔍</span>
            <h3>No products found</h3>
            <p>Try different filters or search terms</p>
          </div>
        ) : (
          <div className="products-grid">
            {products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}

        {pages > 1 && (
          <div className="pagination">
            {[...Array(pages)].map((_, i) => (
              <button key={i} className={`page-btn ${page === i + 1 ? "active" : ""}`} onClick={() => setPage(i + 1)}>
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
