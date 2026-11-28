import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, peso } from '../api';
import { useAuth } from '../auth';
import { useCart } from '../cart';
import Alert from '../components/Alert';
import ProductImage from '../components/ProductImage';

export default function Cart() {
  const { items, setQuantity, remove, clear, total } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [shippingAddress, setShippingAddress] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);

  // POST /orders — the server checks stock, uses its own prices and computes the total
  const checkout = async (e) => {
    e.preventDefault();
    setError('');
    setPlacing(true);
    try {
      const order = await api.placeOrder({
        items: items.map(({ productId, quantity }) => ({ productId, quantity })),
        shippingAddress,
        contactNumber,
      });
      clear();
      navigate('/orders', { state: { placed: order.id } });
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="empty">
        <h2>Your cart is empty</h2>
        <Link to="/" className="btn btn-primary">Browse merch</Link>
      </div>
    );
  }

  return (
    <div className="two-col">
      <section className="card pad">
        <h2>Cart</h2>
        <ul className="cart-list">
          {items.map((item) => (
            <li key={item.productId} className="cart-row">
              <ProductImage small src={item.imageUrl} name={item.name} groupName={item.groupName} />
              <div className="grow">
                <span className="group">{item.groupName}</span>
                <div className="name">{item.name}</div>
                <div className="muted">{peso(item.price)} each</div>
              </div>
              <input
                type="number"
                min="1"
                max={Math.min(item.stock, 100)}
                value={item.quantity}
                onChange={(e) => setQuantity(item.productId, Number(e.target.value))}
                className="qty"
                aria-label="Quantity"
              />
              <strong className="line-total">{peso(item.price * item.quantity)}</strong>
              <button className="btn btn-ghost btn-sm" onClick={() => remove(item.productId)}>Remove</button>
            </li>
          ))}
        </ul>
      </section>

      <aside className="card pad">
        <h2>Checkout</h2>
        <div className="summary">
          <span>Estimated total</span>
          <strong>{peso(total)}</strong>
        </div>
        <p className="muted small">The final total is computed by the server from current prices.</p>
        {user ? (
          <form onSubmit={checkout} className="form">
            <label>
              Shipping address
              <input value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} placeholder="Blk 1 Lot 2, Imus, Cavite" required />
            </label>
            <label>
              Contact number
              <input value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} placeholder="09171234567" required />
            </label>
            <Alert>{error}</Alert>
            <button className="btn btn-primary btn-block" disabled={placing}>
              {placing ? 'Placing order…' : 'Place order'}
            </button>
          </form>
        ) : (
          <Link to="/login" state={{ from: '/cart' }} className="btn btn-primary btn-block">
            Log in to check out
          </Link>
        )}
      </aside>
    </div>
  );
}
