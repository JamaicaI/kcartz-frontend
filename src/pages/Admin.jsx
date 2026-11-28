import { useEffect, useState } from 'react';
import { api, peso } from '../api';
import Alert from '../components/Alert';
import ProductImage from '../components/ProductImage';
import StatusBadge from '../components/StatusBadge';

const TABS = ['Products', 'Categories', 'Orders'];

export default function Admin() {
  const [tab, setTab] = useState('Products');
  return (
    <>
      <h2>Admin Dashboard</h2>
      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === 'Products' && <ProductsAdmin />}
      {tab === 'Categories' && <CategoriesAdmin />}
      {tab === 'Orders' && <OrdersAdmin />}
    </>
  );
}

/* ---------------- Products ---------------- */

const emptyProduct = { name: '', groupName: '', price: '', stock: '', categoryId: '', imageUrl: '', description: '' };

function ProductsAdmin() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState({ type: 'error', text: '' });

  const load = () => {
    api.products().then(setProducts).catch((e) => setMessage({ type: 'error', text: e.message }));
    api.categories().then(setCategories).catch(() => {});
  };
  useEffect(load, []);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });
  const ok = (text) => setMessage({ type: 'success', text });
  const fail = (e) => setMessage({ type: 'error', text: e.message });

  // Loads a product into the form for editing
  const startEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      groupName: p.groupName,
      price: String(p.price),
      stock: String(p.stock),
      categoryId: String(p.categoryId),
      imageUrl: p.imageUrl || '',
      description: p.description || '',
    });
    setMessage({ type: 'error', text: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyProduct);
  };

  // POST /products (new)  or  PATCH /products/:id (edit)
  const save = async (e) => {
    e.preventDefault();
    const body = {
      name: form.name,
      groupName: form.groupName,
      price: Number(form.price),
      stock: Number(form.stock),
      categoryId: Number(form.categoryId),
    };
    if (form.imageUrl) body.imageUrl = form.imageUrl;
    if (form.description) body.description = form.description;
    try {
      if (editingId) {
        const product = await api.updateProduct(editingId, body);
        ok(`Saved changes to "${product.name}".`);
        setEditingId(null);
      } else {
        const product = await api.createProduct(body);
        ok(`Created "${product.name}".`);
      }
      setForm(emptyProduct);
      load();
    } catch (err) {
      fail(err);
    }
  };

  // PATCH /products/:id  and  PATCH /products/:id/stock
  const savePrice = async (product, value) => {
    if (Number(value) === product.price) return;
    try {
      await api.updateProduct(product.id, { price: Number(value) });
      ok(`Updated the price of "${product.name}".`);
      load();
    } catch (err) {
      fail(err);
      load();
    }
  };
  const saveStock = async (product, value) => {
    if (Number(value) === product.stock) return;
    try {
      await api.updateStock(product.id, Number(value));
      ok(`Updated the stock of "${product.name}".`);
      load();
    } catch (err) {
      fail(err);
      load();
    }
  };

  // DELETE /products/:id
  const remove = async (product) => {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    try {
      await api.deleteProduct(product.id);
      ok(`Deleted "${product.name}".`);
      load();
    } catch (err) {
      fail(err);
    }
  };

  return (
    <div className="admin-grid">
      <section className="card pad">
        <h3>{editingId ? `Edit product #${editingId}` : 'Add a product'}</h3>
        <form onSubmit={save} className="form">
          <label>Name<input value={form.name} onChange={update('name')} required /></label>
          <label>Group / artist<input value={form.groupName} onChange={update('groupName')} required /></label>
          <div className="row">
            <label>Price (₱)<input type="number" step="0.01" min="0" value={form.price} onChange={update('price')} required /></label>
            <label>Stock<input type="number" min="0" value={form.stock} onChange={update('stock')} required /></label>
          </div>
          <label>
            Category
            <select value={form.categoryId} onChange={update('categoryId')} required>
              <option value="">Choose…</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label>Image URL <span className="muted small">(optional)</span><input type="url" value={form.imageUrl} onChange={update('imageUrl')} /></label>
          <label>Description <span className="muted small">(optional)</span><textarea rows="2" value={form.description} onChange={update('description')} /></label>
          <button className="btn btn-primary btn-block">{editingId ? 'Save changes' : 'Add product'}</button>
          {editingId && (
            <button type="button" className="btn btn-ghost btn-block" onClick={cancelEdit}>Cancel editing</button>
          )}
        </form>
      </section>

      <section className="card pad">
        <h3>Products ({products.length})</h3>
        <Alert type={message.type}>{message.text}</Alert>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th></th><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className={editingId === p.id ? 'editing' : ''}>
                  <td><ProductImage small src={p.imageUrl} name={p.name} groupName={p.groupName} /></td>
                  <td><span className="group">{p.groupName}</span><div>{p.name}</div></td>
                  <td>{p.category?.name}</td>
                  <td>
                    <input className="cell-input" type="number" step="0.01" defaultValue={p.price}
                      key={`price-${p.id}-${p.price}`} onBlur={(e) => savePrice(p, e.target.value)} aria-label="Price" />
                  </td>
                  <td>
                    <input className="cell-input" type="number" min="0" defaultValue={p.stock}
                      key={`stock-${p.id}-${p.stock}`} onBlur={(e) => saveStock(p, e.target.value)} aria-label="Stock" />
                  </td>
                  <td>
                    <div className="actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => startEdit(p)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(p)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted small">Click Edit to change any detail, or change a price or stock in the table and click outside the box to save it.</p>
      </section>
    </div>
  );
}

/* ---------------- Categories ---------------- */

function CategoriesAdmin() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState({ type: 'error', text: '' });

  const load = () => api.categories().then(setCategories).catch((e) => setMessage({ type: 'error', text: e.message }));
  useEffect(() => { load(); }, []);

  const startEdit = (c) => {
    setEditingId(c.id);
    setName(c.name);
    setDescription(c.description || '');
    setMessage({ type: 'error', text: '' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setName('');
    setDescription('');
  };

  // POST /categories (new)  or  PATCH /categories/:id (edit)
  const save = async (e) => {
    e.preventDefault();
    const body = description ? { name, description } : { name };
    try {
      if (editingId) {
        await api.updateCategory(editingId, body);
        setMessage({ type: 'success', text: `Saved changes to "${name}".` });
      } else {
        await api.createCategory(body);
        setMessage({ type: 'success', text: `Created "${name}".` });
      }
      cancelEdit();
      load();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  // DELETE /categories/:id (blocked by the API while it has products)
  const remove = async (category) => {
    if (!window.confirm(`Delete "${category.name}"?`)) return;
    try {
      await api.deleteCategory(category.id);
      setMessage({ type: 'success', text: `Deleted "${category.name}".` });
      load();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="admin-grid">
      <section className="card pad">
        <h3>{editingId ? `Edit category #${editingId}` : 'Add a category'}</h3>
        <form onSubmit={save} className="form">
          <label>Name<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
          <label>Description <span className="muted small">(optional)</span><input value={description} onChange={(e) => setDescription(e.target.value)} /></label>
          <button className="btn btn-primary btn-block">{editingId ? 'Save changes' : 'Add category'}</button>
          {editingId && (
            <button type="button" className="btn btn-ghost btn-block" onClick={cancelEdit}>Cancel editing</button>
          )}
        </form>
      </section>
      <section className="card pad">
        <h3>Categories ({categories.length})</h3>
        <Alert type={message.type}>{message.text}</Alert>
        <table className="table">
          <thead><tr><th>Name</th><th>Description</th><th></th></tr></thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id} className={editingId === c.id ? 'editing' : ''}>
                <td>{c.name}</td>
                <td className="muted">{c.description || '—'}</td>
                <td>
                  <div className="actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => startEdit(c)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => remove(c)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

/* ---------------- Orders ---------------- */

const NEXT_STATUS = {
  pending: ['paid', 'cancelled'],
  paid: ['shipped', 'cancelled'],
  shipped: ['completed'],
  completed: [],
  cancelled: [],
};
const STATUSES = ['pending', 'paid', 'shipped', 'completed', 'cancelled'];

function OrdersAdmin() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('');
  const [message, setMessage] = useState({ type: 'error', text: '' });

  // GET /orders?status=
  const load = () => api.allOrders(filter).then(setOrders).catch((e) => setMessage({ type: 'error', text: e.message }));
  useEffect(() => { load(); }, [filter]);

  // PATCH /orders/:id/status
  const move = async (order, status) => {
    try {
      await api.updateOrderStatus(order.id, status);
      setMessage({ type: 'success', text: `Order #${order.id} is now ${status}.` });
      load();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  // DELETE /orders/:id
  const remove = async (order) => {
    if (!window.confirm(`Delete order #${order.id}?`)) return;
    try {
      await api.deleteOrder(order.id);
      setMessage({ type: 'success', text: `Deleted order #${order.id}.` });
      load();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  return (
    <section className="card pad">
      <div className="order-head">
        <h3>Orders ({orders.length})</h3>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <Alert type={message.type}>{message.text}</Alert>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>#</th><th>Buyer</th><th>Items</th><th>Total</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{o.user?.name}<div className="muted small">{o.user?.email}</div></td>
                <td className="small">
                  {o.items.map((i) => <div key={i.id}>{i.quantity} × {i.product?.name}</div>)}
                </td>
                <td>{peso(o.totalAmount)}</td>
                <td><StatusBadge status={o.status} /></td>
                <td>
                  <div className="actions">
                  {NEXT_STATUS[o.status].map((s) => (
                    <button key={s} className={`btn btn-sm ${s === 'cancelled' ? 'btn-ghost' : 'btn-primary'}`} onClick={() => move(o, s)}>
                      {s === 'cancelled' ? 'Cancel' : `Mark ${s}`}
                    </button>
                  ))}
                  {(o.status === 'cancelled' || o.status === 'completed') && (
                    <button className="btn btn-danger btn-sm" onClick={() => remove(o)}>Delete</button>
                  )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}