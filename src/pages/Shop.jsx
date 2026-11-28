import { useEffect, useState } from 'react';
import { api, peso } from '../api';
import { useCart } from '../cart';
import Alert from '../components/Alert';
import ProductImage from '../components/ProductImage';

export default function Shop() {
  const { add, items } = useCart();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [categoryId, setCategoryId] = useState(null);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(null);

  // GET /categories
  useEffect(() => {
    api.categories().then(setCategories).catch((e) => setError(e.message));
  }, []);

  // GET /products?categoryId=&search=
  useEffect(() => {
    setLoading(true);
    api
      .products({ categoryId, search: query })
      .then((data) => {
        setProducts(data);
        setError('');
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [categoryId, query]);

  const inCart = (id) => items.find((item) => item.productId === id)?.quantity || 0;

  const handleAdd = (product) => {
    add(product);
    setAdded(product.id);
    setTimeout(() => setAdded(null), 1200);
  };

  return (
    <>
      <section className="hero">
        <h1>Official K-pop merch, from a shop you can trust</h1>
        <p>Albums, lightsticks and photocards — real stock, real prices.</p>
        <form
          className="search"
          onSubmit={(e) => {
            e.preventDefault();
            setQuery(search.trim());
          }}
        >
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search a product or group, e.g. SEVENTEEN"
          />
          <button className="btn btn-primary">Search</button>
        </form>
      </section>

      <div className="chips">
        <button className={`chip ${!categoryId ? 'active' : ''}`} onClick={() => setCategoryId(null)}>
          All
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            className={`chip ${categoryId === c.id ? 'active' : ''}`}
            onClick={() => setCategoryId(c.id)}
          >
            {c.name}
          </button>
        ))}
      </div>

      <Alert>{error}</Alert>
      {query && (
        <p className="muted">
          Results for “{query}” ·{' '}
          <button className="link" onClick={() => { setQuery(''); setSearch(''); }}>clear</button>
        </p>
      )}

      {loading ? (
        <p className="muted center">Loading products…</p>
      ) : products.length === 0 ? (
        <p className="muted center">No products found.</p>
      ) : (
        <div className="grid">
          {products.map((p) => {
            const soldOut = p.stock === 0;
            const maxed = inCart(p.id) >= p.stock;
            return (
              <article key={p.id} className="card product">
                <ProductImage src={p.imageUrl} name={p.name} groupName={p.groupName} />
                <div className="product-body">
                  <span className="group">{p.groupName}</span>
                  <h3>{p.name}</h3>
                  {p.description && <p className="desc">{p.description}</p>}
                  <div className="product-foot">
                    <strong className="price">{peso(p.price)}</strong>
                    <span className={`stock ${p.stock <= 5 ? 'low' : ''}`}>
                      {soldOut ? 'Sold out' : `${p.stock} in stock`}
                    </span>
                  </div>
                  <button
                    className="btn btn-primary btn-block"
                    disabled={soldOut || maxed}
                    onClick={() => handleAdd(p)}
                  >
                    {added === p.id ? 'Added ✓' : soldOut ? 'Sold out' : maxed ? 'Max in cart' : 'Add to cart'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
