import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api, peso } from '../api';
import Alert from '../components/Alert';
import StatusBadge from '../components/StatusBadge';

export default function MyOrders() {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // GET /orders/my
  const load = () =>
    api
      .myOrders()
      .then(setOrders)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  // PATCH /orders/:id/cancel -> stock goes back to the shop
  const cancel = async (id) => {
    if (!window.confirm(`Cancel order #${id}?`)) return;
    try {
      await api.cancelOrder(id);
      setError('');
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <>
      <h2>My Orders</h2>
      {location.state?.placed && (
        <Alert type="success">Order #{location.state.placed} placed! The shop will confirm your payment.</Alert>
      )}
      <Alert>{error}</Alert>
      {loading ? (
        <p className="muted center">Loading…</p>
      ) : orders.length === 0 ? (
        <p className="muted center">You have no orders yet.</p>
      ) : (
        orders.map((order) => (
          <article key={order.id} className="card pad order">
            <div className="order-head">
              <div>
                <strong>Order #{order.id}</strong>
                <span className="muted"> · {new Date(order.createdAt).toLocaleString('en-PH')}</span>
              </div>
              <StatusBadge status={order.status} />
            </div>
            <ul className="order-items">
              {order.items.map((item) => (
                <li key={item.id}>
                  <span>{item.quantity} × {item.product?.name}</span>
                  <span>{peso(item.unitPrice * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="order-foot">
              <span className="muted small">Ship to: {order.shippingAddress} · {order.contactNumber}</span>
              <div className="order-actions">
                <strong>{peso(order.totalAmount)}</strong>
                {order.status === 'pending' && (
                  <button className="btn btn-ghost btn-sm" onClick={() => cancel(order.id)}>Cancel order</button>
                )}
              </div>
            </div>
          </article>
        ))
      )}
    </>
  );
}
