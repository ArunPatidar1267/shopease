import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API, useAuth, useToast } from "../context/AppContext";
import "./Orders.css";

const STATUS_COLOR = {
  pending:    "#f59e0b",
  processing: "#3b82f6",
  shipped:    "#8b5cf6",
  delivered:  "#10b981",
  cancelled:  "#ef4444",
};

export default function Orders() {
  const { user } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = () => {
    API.get("/orders/my")
      .then((r) => setOrders(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    fetchOrders();
  }, [user, navigate]);

  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    try {
      await API.delete(`/orders/${id}/cancel`);
      showToast("Order cancelled successfully", "success");
      fetchOrders(); // Refresh from server
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to cancel order";
      showToast(msg, "error");
    }
  };

  if (loading) return <div className="spinner" />;

  return (
    <div className="orders-page fade-up">
      <div className="orders-header">
        <h1>My Orders</h1>
        <Link to="/shop" className="shop-more-btn">+ Shop More</Link>
      </div>

      {orders.length === 0 ? (
        <div className="empty-orders">
          <span>📦</span>
          <h2>No orders yet</h2>
          <p>Your order history will appear here once you place an order.</p>
          <Link to="/shop" className="btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order._id} className="order-card">
              <div className="order-card-header">
                <div>
                  <span className="order-id">Order #{order._id.slice(-8).toUpperCase()}</span>
                  <span className="order-date">{new Date(order.createdAt).toLocaleDateString("en-US", { year:"numeric", month:"long", day:"numeric" })}</span>
                </div>
                <div className="order-right">
                  <div className="order-status-row">
                    <span className="order-status" style={{ color: STATUS_COLOR[order.status], borderColor: STATUS_COLOR[order.status] }}>
                      ● {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                    {order.status === "processing" && (
                      <button className="cancel-order-btn" onClick={() => handleCancel(order._id)}>Cancel</button>
                    )}
                  </div>
                  <span className="order-total">${order.totalPrice.toFixed(2)}</span>
                </div>
              </div>

              <div className="order-items">
                {order.items.map((item, i) => (
                  <div key={i} className="order-item">
                    <img src={item.image} alt={item.name} />
                    <div className="oi-info">
                      <span className="oi-name">{item.name}</span>
                      <span className="oi-detail">Qty: {item.quantity} · ${item.price?.toFixed(2)} each</span>
                    </div>
                    <span className="oi-sub">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="order-footer">
                {order.address?.city && (
                  <span>📍 {order.address.street}, {order.address.city}, {order.address.state} {order.address.zip}</span>
                )}
                <span>💳 {order.paymentMethod}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
