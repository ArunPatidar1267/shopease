import { Link, useNavigate } from "react-router-dom";
import { useCart, useAuth, useToast } from "../context/AppContext";
import "./Cart.css";

export default function Cart() {
  const { cart, dispatch, cartTotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const showToast = useToast();

  const remove = (id) => dispatch({ type: "REMOVE", id });
  const setQty = (id, qty) => {
    if (qty < 1) return;
    dispatch({ type: "UPDATE_QTY", id, qty });
  };

  const checkout = () => {
    if (!user) { showToast("Please login to checkout", "error"); navigate("/login"); return; }
    navigate("/checkout");
  };

  if (!cart.length) return (
    <div className="empty-cart">
      <span>🛒</span>
      <h2>Your cart is empty</h2>
      <p>Browse our products and add something you love!</p>
      <Link to="/shop" className="btn-primary">Start Shopping</Link>
    </div>
  );

  return (
    <div className="cart-page">
      <h1>Shopping Cart <span>({cart.length} items)</span></h1>
      <div className="cart-layout">
        <div className="cart-items">
          {cart.map((item) => (
            <div key={item._id} className="cart-item">
              <img src={item.image} alt={item.name} />
              <div className="item-info">
                <Link to={`/product/${item._id}`} className="item-name">{item.name}</Link>
                <span className="item-category">{item.category}</span>
                <span className="item-price">${item.price.toFixed(2)} each</span>
              </div>
              <div className="qty-control">
                <button onClick={() => setQty(item._id, item.qty - 1)}>−</button>
                <span>{item.qty}</span>
                <button onClick={() => setQty(item._id, item.qty + 1)}>+</button>
              </div>
              <div className="item-subtotal">${(item.price * item.qty).toFixed(2)}</div>
              <button className="remove-btn" onClick={() => remove(item._id)}>✕</button>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h2>Order Summary</h2>
          <div className="summary-row"><span>Subtotal</span><span>${cartTotal.toFixed(2)}</span></div>
          <div className="summary-row"><span>Shipping</span><span>{cartTotal > 99 ? <span style={{color:"var(--success)"}}>FREE</span> : "$9.99"}</span></div>
          <div className="summary-row"><span>Tax (8%)</span><span>${(cartTotal * 0.08).toFixed(2)}</span></div>
          <div className="summary-divider"/>
          <div className="summary-total">
            <span>Total</span>
            <span>${(cartTotal + (cartTotal > 99 ? 0 : 9.99) + cartTotal * 0.08).toFixed(2)}</span>
          </div>
          <button className="checkout-btn" onClick={checkout}>Proceed to Checkout →</button>
          <Link to="/shop" className="continue-link">← Continue Shopping</Link>
          {cartTotal < 99 && (
            <div className="free-ship-notice">
              Add ${(99 - cartTotal).toFixed(2)} more for free shipping!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
