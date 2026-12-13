import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { createOrder, fetchOrders } from '../services/api';
import './OrdersPage.css';

function generateRequestId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function formatCategory(category) {
  if (category === 'medicine') return 'Medicine';
  if (category === 'milk-product') return 'Milk Product';
  return 'Product';
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function OrdersPage() {
  const { cart, loadingCart, updateQuantity, removeItem, clearCartLocal, showToast } =
    useCart();
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [pendingRequestId, setPendingRequestId] = useState(null);

  const loadOrders = useCallback(async () => {
    try {
      const data = await fetchOrders();
      setOrders(data);
    } catch {
      // Leave orders empty if server is unreachable
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleQtyChange = async (item, nextQty) => {
    setOrderError('');
    try {
      await updateQuantity(item.itemId, item.category, nextQty);
    } catch (err) {
      showToast(err.message || 'Could not update quantity', 'error');
    }
  };

  const handleRemove = async (item) => {
    setOrderError('');
    try {
      await removeItem(item.itemId, item.category);
    } catch (err) {
      showToast(err.message || 'Could not remove item', 'error');
    }
  };

  const handleOrderNow = async () => {
    if (placingOrder || cart.items.length === 0) return;

    const requestId = pendingRequestId || generateRequestId();
    setPendingRequestId(requestId);
    setPlacingOrder(true);
    setOrderError('');
    setConfirmedOrder(null);

    try {
      const res = await createOrder(requestId);
      setConfirmedOrder(res.order);
      setPendingRequestId(null);
      clearCartLocal();
      await loadOrders();
      showToast('Order placed successfully!', 'success');
    } catch (err) {
      setOrderError(err.message || 'Failed to place order');
      if (err.status !== 409) {
        setPendingRequestId(null);
      }
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <section className="orders-page" aria-labelledby="orders-heading">
      <div className="orders-header">
        <div>
          <h1 id="orders-heading" className="orders-header__title">
            My Orders
          </h1>
          <p className="orders-header__subtitle">
            Review pending items in your cart and track placed orders.
          </p>
        </div>
      </div>

      {confirmedOrder && (
        <div className="orders-banner orders-banner--success" role="status">
          <CheckCircle2 size={20} strokeWidth={2} />
          <div>
            <strong>Order Placed Successfully!</strong>
            <p>
              Order #{confirmedOrder._id.slice(-6).toUpperCase()} for ₹
              {confirmedOrder.totalAmount} has been confirmed with status{' '}
              <strong>{confirmedOrder.status}</strong>.
            </p>
          </div>
        </div>
      )}

      {orderError && (
        <div className="orders-banner orders-banner--error" role="alert">
          <AlertCircle size={20} strokeWidth={2} />
          <div>
            <strong>Unable to Place Order</strong>
            <p>{orderError}</p>
          </div>
        </div>
      )}

      {/* Pending Cart Items Section */}
      <div className="orders-section-card">
        <div className="orders-section-card__head">
          <div className="orders-section-card__title-wrap">
            <ShoppingBag size={20} strokeWidth={2} />
            <h2>Pending Cart Items</h2>
          </div>
          <span className="orders-pill">{cart.totalItems} item(s)</span>
        </div>

        {loadingCart ? (
          <p className="orders-empty">Loading pending cart items...</p>
        ) : cart.items.length === 0 ? (
          <div className="orders-empty">
            <p>Your cart currently has no pending items.</p>
            <div className="orders-empty__links">
              <Link to="/medicines" className="orders-link-btn">
                Browse Medicines
              </Link>
              <Link to="/products" className="orders-link-btn orders-link-btn--secondary">
                Browse Products
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="pending-list">
              {cart.items.map((item) => {
                const lineTotal = item.price * item.quantity;
                return (
                  <div
                    key={`${item.category}-${item.itemId}`}
                    className="pending-item"
                  >
                    <div className="pending-item__media">
                      <img src={item.image} alt={item.name} />
                    </div>

                    <div className="pending-item__info">
                      <span className="pending-item__category">
                        {formatCategory(item.category)}
                      </span>
                      <h3 className="pending-item__name">{item.name}</h3>
                      <p className="pending-item__unit">Unit Price: ₹{item.price}</p>
                    </div>

                    <div className="pending-item__qty">
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() => handleQtyChange(item, item.quantity - 1)}
                        disabled={placingOrder}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label={`Increase quantity of ${item.name}`}
                        onClick={() => handleQtyChange(item, item.quantity + 1)}
                        disabled={placingOrder}
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <div className="pending-item__total">
                      <span className="pending-item__total-label">Total</span>
                      <span className="pending-item__total-value">₹{lineTotal}</span>
                    </div>

                    <button
                      type="button"
                      className="pending-item__remove"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => handleRemove(item)}
                      disabled={placingOrder}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="pending-summary">
              <div className="pending-summary__totals">
                <span className="pending-summary__label">Total Order Amount</span>
                <span className="pending-summary__amount">₹{cart.totalAmount}</span>
              </div>

              <button
                type="button"
                className="order-now-btn"
                onClick={handleOrderNow}
                disabled={placingOrder}
              >
                {placingOrder ? 'Placing Order...' : 'Order Now'}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Placed Orders Section */}
      <div className="orders-section-card">
        <div className="orders-section-card__head">
          <div className="orders-section-card__title-wrap">
            <ClipboardList size={20} strokeWidth={2} />
            <h2>Placed Orders</h2>
          </div>
          <span className="orders-pill">{orders.length} order(s)</span>
        </div>

        {loadingOrders ? (
          <p className="orders-empty">Loading placed orders...</p>
        ) : orders.length === 0 ? (
          <p className="orders-empty">No orders have been placed yet.</p>
        ) : (
          <div className="placed-orders-list">
            {orders.map((order) => (
              <article key={order._id} className="placed-order-card">
                <div className="placed-order-card__header">
                  <div>
                    <span className="placed-order-card__id">
                      Order #{order._id.slice(-6).toUpperCase()}
                    </span>
                    <span className="placed-order-card__date">
                      {formatDate(order.orderDate)}
                    </span>
                  </div>

                  <div className="placed-order-card__meta">
                    <span className="placed-order-card__status">{order.status}</span>
                    <span className="placed-order-card__total">
                      ₹{order.totalAmount}
                    </span>
                  </div>
                </div>

                <div className="placed-order-card__items">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${order._id}-${item.itemId}-${idx}`}
                      className="placed-order-item"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="placed-order-item__img"
                      />
                      <div className="placed-order-item__info">
                        <span className="placed-order-item__name">{item.name}</span>
                        <span className="placed-order-item__sub">
                          {formatCategory(item.category)} • ₹{item.unitPrice} ×{' '}
                          {item.quantity}
                        </span>
                      </div>
                      <span className="placed-order-item__price">
                        ₹{item.totalPrice}
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
