
import { useCallback, useEffect, useMemo, useState } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000/api/products';

function App() {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [search, setSearch] = useState('');
  const [message, setMessage] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    quantity: ''
  });

  // GET: Fetch All Products
  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);

    try {
      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not load products');
      }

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

  // Dashboard Statistics
  const stats = useMemo(() => ({
    products: products.length,

    units: products.reduce(
      (sum, p) => sum + Number(p.quantity || 0),
      0
    ),

    value: products.reduce(
      (sum, p) =>
        sum + Number(p.price || 0) * Number(p.quantity || 0),
      0
    ),

    low: products.filter(
      p => Number(p.quantity) <= 5
    ).length

  }), [products]);

  // Search Products
  const filteredProducts = products.filter(product =>
    `${product.name} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Currency Formatter
  const currency = value => new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0
  }).format(value);

  // Form Input Handler
  const handleChange = event => {
    const { name, value } = event.target;

    setFormData(previous => ({
      ...previous,
      [name]: value
    }));
  };

  // POST: Add Product / PUT: Update Product
  const handleSubmit = async event => {
    event.preventDefault();

    setSaving(true);
    setMessage(null);

    const productData = {
      name: formData.name.trim(),
      category: formData.category,
      price: Number(formData.price),
      quantity: Number(formData.quantity)
    };

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(productData)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || 'Operation failed'
        );
      }

      setMessage({
        type: 'success',
        text: editingId
          ? 'Product updated successfully!'
          : 'Product added successfully!'
      });

      setFormData({
        name: '',
        category: '',
        price: '',
        quantity: ''
      });

      setEditingId(null);

      await fetchProducts();

    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message
      });
    } finally {
      setSaving(false);
    }
  };

  // PUT: Load Product Details into Form
  const handleEdit = product => {
    setEditingId(product.id);

    setFormData({
      name: product.name,
      category: product.category,
      price: product.price,
      quantity: product.quantity
    });

    setMessage(null);

    document.getElementById('add-product')
      ?.scrollIntoView({ behavior: 'smooth' });
  };

  // DELETE: Open Confirmation Modal
  const handleDelete = id => {
    const product = products.find(
      item => item.id === id
    );

    if (product) {
      setDeleteTarget(product);
      setMessage(null);
    }
  };

  // DELETE: Confirm Product Deletion
  const confirmDelete = async () => {
    if (!deleteTarget || deletingId !== null) return;

    const id = deleteTarget.id;

    setDeletingId(id);

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Could not delete product'
        );
      }

      if (editingId === id) {
        setEditingId(null);

        setFormData({
          name: '',
          category: '',
          price: '',
          quantity: ''
        });
      }

      setDeleteTarget(null);

      setMessage({
        type: 'success',
        text: 'Product deleted successfully!'
      });

      await fetchProducts();

    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message
      });
    } finally {
      setDeletingId(null);
    }
  };

  // Reset Form
  const resetForm = () => {
    setFormData({
      name: '',
      category: '',
      price: '',
      quantity: ''
    });

    setEditingId(null);
    setMessage(null);
  };

  // Stock Status
  const stockStatus = quantity => {
    if (quantity === 0) {
      return { label: 'Out of stock', className: 'out' };
    }

    if (quantity <= 5) {
      return { label: 'Low stock', className: 'low' };
    }

    return { label: 'In stock', className: 'in' };
  };

  return (
    <div className="app-shell">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <a className="brand" href="#overview">
          <div className="brand-icon">
            S<span>✧</span>
          </div>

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

      {/* MAIN DASHBOARD */}
      <main className="main-area">

        {/* HEADER */}
        <header className="topbar">

          <div>
            <span className="breadcrumb">
              Workspace / Overview
            </span>

            <h1>Dashboard</h1>
          </div>

          <div className="topbar-right">

            <span className="system-status">
              <i /> System operational
            </span>

            <div className="top-avatar">A</div>

          </div>

        </header>

        {/* WELCOME BANNER */}
        <section className="welcome-banner" id="overview">

          <div className="welcome-copy">

            <span className="welcome-tag">
              ✧ INVENTORY OVERVIEW
            </span>

            <h2>
              Make room for<br />
              <em>better business.</em>
            </h2>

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

        {/* DASHBOARD STATISTICS */}
        <section className="stats-grid">

          <article className="stat-card">

            <div className="stat-heading">
              <span>Total Products</span>
              <div className="stat-icon navy">▦</div>
            </div>

            <strong>
              {loadingProducts ? '—' : stats.products}
            </strong>

            <small>Unique products in your store</small>

            <div className="stat-line navy-line" />

          </article>

          <article className="stat-card">

            <div className="stat-heading">
              <span>Stock Units</span>
              <div className="stat-icon silver">▤</div>
            </div>

            <strong>
              {loadingProducts
                ? '—'
                : stats.units.toLocaleString('en-PK')}
            </strong>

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

            <strong>
              {loadingProducts ? '—' : stats.low}
            </strong>

            <small>Products with 5 units or fewer</small>

            <div className="stat-line rose-line" />

          </article>

        </section>

        {/* PRODUCTS AND FORM */}
        <section className="workspace-grid">

          {/* PRODUCT INVENTORY */}
          <section
            className="content-card products-card"
            id="products"
          >

            <div className="section-heading">

              <div>
                <span className="eyebrow">
                  INVENTORY COLLECTION
                </span>

                <h2>Product Inventory</h2>

                <p>Manage and monitor your store products.</p>
              </div>

              <span className="item-count">
                {products.length} Items
              </span>

            </div>

            {/* SEARCH */}
            <div className="search-box">

              <span>⌕</span>

              <input
                type="search"
                placeholder="Search by product or category..."
                value={search}
                onChange={event => setSearch(event.target.value)}
              />

            </div>

            {/* PRODUCT TABLE */}
            <div className="table-container">

              <table>

                <thead>
                  <tr>
                    <th>PRODUCT</th>
                    <th>CATEGORY</th>
                    <th>PRICE</th>
                    <th>QUANTITY</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>

                  {loadingProducts ? (

                    <tr>
                      <td colSpan="6" className="empty-state">
                        Loading products...
                      </td>
                    </tr>

                  ) : filteredProducts.length === 0 ? (

                    <tr>
                      <td colSpan="6" className="empty-state">
                        {search
                          ? 'No matching products found.'
                          : 'No products added yet.'}
                      </td>
                    </tr>

                  ) : (

                    filteredProducts.map(product => {

                      const quantity = Number(product.quantity || 0);
                      const status = stockStatus(quantity);

                      return (
                        <tr key={product.id}>

                          <td>
                            <div className="product-cell">

                              <span className="product-symbol">
                                ◇
                              </span>

                              <strong>{product.name}</strong>

                            </div>
                          </td>

                          <td>{product.category}</td>

                          <td>
                            {currency(Number(product.price || 0))}
                          </td>

                          <td>{quantity}</td>

                          <td>
                            <span
                              className={`stock-status ${status.className}`}
                            >
                              <i />
                              {status.label}
                            </span>
                          </td>

                          {/* ACTION BUTTONS */}
                          <td>
                            <div className="product-actions">

                              <button
                                type="button"
                                className="edit-button"
                                onClick={() => handleEdit(product)}
                                disabled={deletingId !== null}
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                className="delete-button"
                                onClick={() => handleDelete(product.id)}
                                disabled={deletingId !== null}
                              >
                                Delete
                              </button>

                            </div>
                          </td>

                        </tr>
                      );
                    })

                  )}

                </tbody>

              </table>

            </div>

            {/* TABLE FOOTER */}
            <div className="table-footer">

              <span>
                Showing {filteredProducts.length} of {products.length} products
              </span>

              <button
                onClick={fetchProducts}
                type="button"
                disabled={loadingProducts}
              >
                ↻ Refresh
              </button>

            </div>

          </section>

          {/* ADD / UPDATE PRODUCT FORM */}
          <section
            className="content-card form-card"
            id="add-product"
          >

            <div className="section-heading form-heading">

              <div>
                <span className="eyebrow">
                  EXPAND YOUR INVENTORY
                </span>

                <h2>
                  {editingId ? 'Update Product' : 'Add New Product'}
                </h2>

                <p>
                  {editingId
                    ? 'Edit the selected product details.'
                    : 'Fill in the details to create an item.'}
                </p>
              </div>

              <div className="form-icon">✧</div>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="form-section-title">
                <span>01</span>
                Product Information
              </div>

              {/* PRODUCT NAME */}
              <div className="form-field">

                <label htmlFor="name">
                  Product Name <b>*</b>
                </label>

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

              {/* CATEGORY */}
              <div className="form-field">

                <label htmlFor="category">
                  Product Category <b>*</b>
                </label>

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

              {/* PRICE AND QUANTITY */}
              <div className="form-row">

                <div className="form-field">

                  <label htmlFor="price">
                    Price (PKR) <b>*</b>
                  </label>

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

                  <label htmlFor="quantity">
                    Quantity <b>*</b>
                  </label>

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

              {/* SUCCESS / ERROR MESSAGE */}
              {message && (
                <div className={`form-alert ${message.type}`}>

                  <span>
                    {message.type === 'success' ? '✓' : '!'}
                  </span>

                  {message.text}

                </div>
              )}

              {/* FORM BUTTONS */}
              <div className="form-actions">

                <button
                  type="button"
                  className="clear-button"
                  onClick={resetForm}
                >
                  {editingId ? 'Cancel Edit' : 'Clear'}
                </button>

                <button
                  type="submit"
                  className="save-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Product'
                      : '＋ Add Product'}
                </button>

              </div>

            </form>

            <div className="form-footnote">
              <span>◇</span>
              Keep your inventory accurate and up to date.
            </div>

          </section>

        </section>

        {/* FOOTER */}
        <footer className="page-footer">

          <span>© 2026 Stockify</span>

          <span>
            Designed for better business management <b>✧</b>
          </span>

        </footer>

      </main>

      {/* CUSTOM DELETE CONFIRMATION MODAL */}
      {deleteTarget && (

        <div
          className="delete-modal-overlay"
          onClick={() => {
            if (deletingId === null) {
              setDeleteTarget(null);
            }
          }}
        >

          <div
            className="delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            onClick={event => event.stopPropagation()}
          >

            {/* WARNING ICON */}
            <div className="delete-modal-icon">
              <span>!</span>
            </div>

            <span className="delete-modal-eyebrow">
              INVENTORY MANAGEMENT
            </span>

            <h2 id="delete-modal-title">
              Delete Product?
            </h2>

            <p className="delete-modal-description">
              Are you sure you want to remove this product from your
              inventory? This action cannot be undone.
            </p>

            {/* PRODUCT DETAILS */}
            <div className="delete-product-preview">

              <div className="delete-preview-icon">
                ◇
              </div>

              <div className="delete-preview-info">

                <strong>{deleteTarget.name}</strong>

                <span>{deleteTarget.category}</span>

              </div>

              <span className="delete-preview-quantity">
                Qty: {deleteTarget.quantity}
              </span>

            </div>

            {/* MODAL ACTIONS */}
            <div className="delete-modal-actions">

              <button
                type="button"
                className="modal-cancel-button"
                disabled={deletingId !== null}
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="modal-delete-button"
                disabled={deletingId !== null}
                onClick={confirmDelete}
              >
                {deletingId !== null
                  ? 'Deleting...'
                  : 'Delete Product'}
              </button>

            </div>

            <div className="delete-modal-note">
              <span>◇</span>
              Please confirm before proceeding.
            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default App;
