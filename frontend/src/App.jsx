
import { useCallback, useEffect, useMemo, useState } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000/api/products';

function App() {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    quantity: ''
  });

  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || 'Could not load products');

      setProducts(Array.isArray(data.products) ? data.products : []);
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const stats = useMemo(() => ({
    products: products.length,
    units: products.reduce((sum, p) => sum + Number(p.quantity || 0), 0),
    value: products.reduce(
      (sum, p) => sum + Number(p.price || 0) * Number(p.quantity || 0), 0
    ),
    low: products.filter(p => Number(p.quantity) <= 5).length
  }), [products]);

  const filteredProducts = products.filter(product =>
    `${product.name} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const currency = value => new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0
  }).format(value);

  const handleChange = event => {
    const { name, value } = event.target;
    setFormData(previous => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async event => {
    event.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          category: formData.category,
          price: Number(formData.price),
          quantity: Number(formData.quantity)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Unable to save product');
      }

      setMessage({ type: 'success', text: 'Product added successfully!' });
      setFormData({ name: '', category: '', price: '', quantity: '' });
      await fetchProducts();
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', category: '', price: '', quantity: '' });
    setMessage(null);
  };

  const stockStatus = quantity => {
    if (quantity === 0) return { label: 'Out of stock', className: 'out' };
    if (quantity <= 5) return { label: 'Low stock', className: 'low' };
    return { label: 'In stock', className: 'in' };
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview">
          <div className="brand-icon">S<span>✧</span></div>
          <div>
            <strong>stockify</strong>
            <small>INVENTORY SUITE</small>
          </div>
        </a>

        <div className="nav-label">MAIN MENU</div>
        <nav className="navigation">
          <a href="#overview" className="nav-link active">
            <span>⌂</span> Dashboard
          </a>
          <a href="#products" className="nav-link">
            <span>▦</span> Products
          </a>
          <a href="#add-product" className="nav-link">
            <span>＋</span> Add Product
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-card">
            <div className="sidebar-gem">◇</div>
            <strong>Stay organized.</strong>
            <p>Your inventory, beautifully under control.</p>
          </div>
          <div className="profile">
            <div className="avatar">A</div>
            <div className="profile-info">
              <strong>Administrator</strong>
              <span>Store Manager</span>
            </div>
            <span className="profile-menu">•••</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / Overview</span>
            <h1>Dashboard</h1>
          </div>
          <div className="topbar-right">
            <span className="system-status"><i /> System operational</span>
            <div className="top-avatar">A</div>
          </div>
        </header>

        <section className="welcome-banner" id="overview">
          <div className="welcome-copy">
            <span className="welcome-tag">✧ INVENTORY OVERVIEW</span>
            <h2>Make room for<br /><em>better business.</em></h2>
            <p>
              A smarter way to manage your products, keep track of stock
              and stay organized every day.
            </p>
            <a href="#add-product" className="banner-button">
              Add new product <span>↗</span>
            </a>
          </div>
          <div className="banner-art" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="diamond">◇</div>
            <span className="spark spark-one">✦</span>
            <span className="spark spark-two">✧</span>
            <span className="spark spark-three">✦</span>
          </div>
          <div className="banner-number">01</div>
        </section>

        <section className="stats-grid">
          <article className="stat-card">
            <div className="stat-heading">
              <span>Total Products</span>
              <div className="stat-icon navy">▦</div>
            </div>
            <strong>{loadingProducts ? '—' : stats.products}</strong>
            <small>Unique products in your store</small>
            <div className="stat-line navy-line" />
          </article>

          <article className="stat-card">
            <div className="stat-heading">
              <span>Stock Units</span>
              <div className="stat-icon silver">▤</div>
            </div>
            <strong>{loadingProducts ? '—' : stats.units.toLocaleString('en-PK')}</strong>
            <small>Total available quantity</small>
            <div className="stat-line silver-line" />
          </article>

          <article className="stat-card">
            <div className="stat-heading">
              <span>Inventory Value</span>
              <div className="stat-icon gold">◇</div>
            </div>
            <strong className="value-number">
              {loadingProducts ? '—' : currency(stats.value)}
            </strong>
            <small>Estimated value of current stock</small>
            <div className="stat-line gold-line" />
          </article>

          <article className="stat-card">
            <div className="stat-heading">
              <span>Low Stock Items</span>
              <div className="stat-icon rose">!</div>
            </div>
            <strong>{loadingProducts ? '—' : stats.low}</strong>
            <small>Products with 5 units or fewer</small>
            <div className="stat-line rose-line" />
          </article>
        </section>

        <section className="workspace-grid">
          <section className="content-card products-card" id="products">
            <div className="section-heading">
              <div>
                <span className="eyebrow">INVENTORY COLLECTION</span>
                <h2>Product Inventory</h2>
                <p>Manage and monitor your store products.</p>
              </div>
              <span className="item-count">{products.length} Items</span>
            </div>

            <div className="search-box">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search by product or category..."
                value={search}
                onChange={event => setSearch(event.target.value)}
              />
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>PRODUCT</th>
                    <th>CATEGORY</th>
                    <th>PRICE</th>
                    <th>QUANTITY</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingProducts ? (
                    <tr><td colSpan="5" className="empty-state">Loading products...</td></tr>
                  ) : filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="empty-state">
                        {search ? 'No matching products found.' : 'No products added yet.'}
                      </td>
                    </tr>
                  ) : filteredProducts.map(product => {
                    const quantity = Number(product.quantity || 0);
                    const status = stockStatus(quantity);

                    return (
                      <tr key={product._id}>
                        <td>
                          <div className="product-cell">
                            <span className="product-symbol">◇</span>
                            <strong>{product.name}</strong>
                          </div>
                        </td>
                        <td>{product.category}</td>
                        <td>{currency(Number(product.price || 0))}</td>
                        <td>{quantity}</td>
                        <td>
                          <span className={`stock-status ${status.className}`}>
                            <i />{status.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="table-footer">
              <span>Showing {filteredProducts.length} of {products.length} products</span>
              <button onClick={fetchProducts} type="button">↻ Refresh</button>
            </div>
          </section>

          <section className="content-card form-card" id="add-product">
            <div className="section-heading form-heading">
              <div>
                <span className="eyebrow">EXPAND YOUR INVENTORY</span>
                <h2>Add New Product</h2>
                <p>Fill in the details to create an item.</p>
              </div>
              <div className="form-icon">✧</div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-section-title">
                <span>01</span>
                Product Information
              </div>

              <div className="form-field">
                <label htmlFor="name">Product Name <b>*</b></label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Enter product name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="category">Product Category <b>*</b></label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose a category</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Clothing">Clothing</option>
                  <option value="Furniture">Furniture</option>
                  <option value="Groceries">Groceries</option>
                  <option value="Accessories">Accessories</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-section-title stock-title">
                <span>02</span>
                Pricing & Stock
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="price">Price (PKR) <b>*</b></label>
                  <input
                    id="price"
                    name="price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.price}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="quantity">Quantity <b>*</b></label>
                  <input
                    id="quantity"
                    name="quantity"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="0"
                    value={formData.quantity}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {message && (
                <div className={`form-alert ${message.type}`}>
                  <span>{message.type === 'success' ? '✓' : '!'}</span>
                  {message.text}
                </div>
              )}

              <div className="form-actions">
                <button type="button" className="clear-button" onClick={resetForm}>
                  Clear
                </button>
                <button type="submit" className="save-button" disabled={saving}>
                  {saving ? 'Saving...' : '＋ Add Product'}
                </button>
              </div>
            </form>

            <div className="form-footnote">
              <span>◇</span> Keep your inventory accurate and up to date.
            </div>
          </section>
        </section>

        <footer className="page-footer">
          <span>© 2026 Stockify</span>
          <span>Designed for better business management <b>✧</b></span>
        </footer>
      </main>
    </div>
  );
}

export default App;
