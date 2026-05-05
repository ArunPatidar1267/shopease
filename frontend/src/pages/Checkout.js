import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API, useCart, useToast } from "../context/AppContext";
import "./Checkout.css";

export default function Checkout() {
  const { cart, dispatch, cartTotal } = useCart();
  const showToast = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ street: "", city: "", state: "", zip: "", payment: "card" });

  const shipping = cartTotal > 99 ? 0 : 9.99;
  const tax = cartTotal * 0.08;
  const grandTotal = cartTotal + shipping + tax;

  const submit = async (e) => {
    e.preventDefault();
    if (!cart.length) { showToast("Cart is empty!", "error"); return; }
    setLoading(true);
    try {
      const items = cart.map((i) => ({ productId: i._id, quantity: i.qty }));
      const address = { street: form.street, city: form.city, state: form.state, zip: form.zip };
      const { data } = await API.post("/orders", { items, address, paymentMethod: form.payment });
      dispatch({ type: "CLEAR" });
      showToast("🎉 Order placed successfully!", "success");
      navigate(`/orders`);
    } catch (err) {
      showToast(err.response?.data?.error || "Order failed", "error");
    }
    setLoading(false);
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="checkout-page">
      <h1>Checkout</h1>
      <div className="checkout-layout">
        <form onSubmit={submit} className="checkout-form">
          <section className="form-section">
            <h2>📦 Shipping Address</h2>
            <div className="form-grid">
              <div className="form-group full">
                <label>Street Address</label>
                <input placeholder="123 Main Street" value={form.street} onChange={(e) => set("street", e.target.value)} required />
              </div>
              <div className="form-group">
                <label>City</label>
                <input placeholder="New York" value={form.city} onChange={(e) => set("city", e.target.value)} required />
              </div>
              <div className="form-group">
                <label>State</label>
                <input placeholder="NY" value={form.state} onChange={(e) => set("state", e.target.value)} required />
              </div>
              <div className="form-group">
                <label>ZIP Code</label>
                <input placeholder="10001" value={form.zip} onChange={(e) => set("zip", e.target.value)} required />
              </div>
            </div>
          </section>

          <section className="form-section">
            <h2>💳 Payment Method</h2>
            <div className="payment-options">
              {[["card","💳 Credit / Debit Card"], ["paypal","🅿️ PayPal"], ["cod","📦 Cash on Delivery"]].map(([val, label]) => (
                <label key={val} className={`payment-opt ${form.payment === val ? "selected" : ""}`}>
                  <input type="radio" name="payment" value={val} checked={form.payment === val} onChange={() => set("payment", val)} />
                  {label}
                </label>
              ))}
            </div>
            {form.payment === "card" && (
              <div className="card-demo">
                <p>🔒 Demo Mode — No real payment processed</p>
              </div>
            )}
          </section>

          <button className="place-order-btn" type="submit" disabled={loading}>
            {loading ? "Placing Order..." : `Place Order · $${grandTotal.toFixed(2)} →`}
          </button>
        </form>

        <div className="order-review">
          <h2>Order Review</h2>
          <div className="review-items">
            {cart.map((item) => (
              <div key={item._id} className="review-item">
                <img src={item.image} alt={item.name} />
                <div>
                  <p className="ri-name">{item.name}</p>
                  <p className="ri-qty">Qty: {item.qty}</p>
                </div>
                <span className="ri-price">${(item.price * item.qty).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="review-totals">
            <div className="rt-row"><span>Subtotal</span><span>${cartTotal.toFixed(2)}</span></div>
            <div className="rt-row"><span>Shipping</span><span>{shipping === 0 ? <span style={{color:"var(--success)"}}>FREE</span> : `$${shipping.toFixed(2)}`}</span></div>
            <div className="rt-row"><span>Tax</span><span>${tax.toFixed(2)}</span></div>
            <div className="rt-divider"/>
            <div className="rt-row total"><span>Total</span><strong>${grandTotal.toFixed(2)}</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}
