import React, { useEffect, useState, useMemo } from 'react';
import api from '../services/api';
import { getProductImage } from '../utils/imageMapper';
import './POS.css';

const POS = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [paymentType, setPaymentType] = useState('cash');

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/products');
        setProducts(res.data.data || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetch();
  }, []);

  const addToCart = (product) => {
    setMessage('');
    setCart((prev) => {
      const existing = prev.find(c => c.productId === product._id);
      if (existing) {
        return prev.map(c => c.productId === product._id ? { ...c, quantity: Math.min((c.quantity || 0) + 1, product.quantity || 9999) } : c);
      }
      return [...prev, { productId: product._id, name: product.name, price: product.price, quantity: 1 }];
    });
  };

  const increase = (productId) => setCart(cart.map(c => c.productId === productId ? { ...c, quantity: c.quantity + 1 } : c));
  const decrease = (productId) => setCart(cart.map(c => c.productId === productId ? { ...c, quantity: Math.max(1, c.quantity - 1) } : c));
  const changeQty = (productId, qty) => setCart(cart.map(c => c.productId === productId ? { ...c, quantity: Math.max(1, qty) } : c));
  const removeItem = (productId) => setCart(cart.filter(c => c.productId !== productId));

  const checkout = async () => {
    setLoading(true);
    setMessage('');
    try {
      const res = await api.post('/pos/sales', { items: cart, paymentType });
      if (res.data.success) {
        setMessage('Sale completed');
        setCart([]);
        const receiptData = res.data.data;
        setReceipt(receiptData);
      } else {
        setMessage(res.data.message || 'Sale failed');
      }
    } catch (err) {
      setMessage(err.response?.data?.message || err.message || 'Error');
    }
    setLoading(false);
  };

  const total = useMemo(() => cart.reduce((s, i) => s + (i.price * i.quantity), 0), [cart]);

  return (
    <div className="pos-wrap">
      <header className="pos-header">
        <div className="brand">
          <h1>Inventory POS</h1>
          <small>Fast • Simple • Reliable</small>
        </div>
      </header>

      <main className="pos-grid">
        <section className="product-column">
          <div className="product-header">
            <h2>Products</h2>
            <span className="pill">{products.length} items</span>
          </div>

          <div className="products">
            {products.length === 0 && <div className="empty">No products available</div>}
            {products.map(p => (
              <article key={p._id} className="product-card">
                <div className="product-thumb">{p.imageUrl || getProductImage(p) ? <img src={p.imageUrl || getProductImage(p)} alt={p.name} /> : <div className="placeholder">📦</div>}</div>
                <div className="product-meta">
                  <div className="product-name">{p.name}</div>
                  <div className="product-sku">SKU: {p.sku || '—'}</div>
                </div>
                <div className="product-actions">
                  <div className="price">₱{p.price?.toFixed(2)}</div>
                  <button className="btn-add" onClick={() => addToCart(p)}>Add</button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className="cart-column">
          <div className="cart-card">
            <h3>Cart</h3>
            <div className="cart-items">
              {cart.length === 0 && <div className="empty">Your cart is empty</div>}
              {cart.map(c => (
                <div key={c.productId} className="cart-row">
                  <div className="cart-left">
                    <div className="cart-name">{c.name}</div>
                    <div className="cart-price">₱{(c.price).toFixed(2)}</div>
                  </div>
                  <div className="cart-right">
                    <div className="qty-controls">
                      <button onClick={() => decrease(c.productId)} className="qty">−</button>
                      <input type="number" value={c.quantity} onChange={e => changeQty(c.productId, parseInt(e.target.value || '1'))} />
                      <button onClick={() => increase(c.productId)} className="qty">+</button>
                    </div>
                    <button className="remove" onClick={() => removeItem(c.productId)}>×</button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <div className="summary-row">
                <div>Subtotal</div>
                <div>₱{total.toFixed(2)}</div>
              </div>
              <div className="summary-row">
                <div>Payment</div>
                <div>
                  <select value={paymentType} onChange={e => setPaymentType(e.target.value)}>
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                  </select>
                </div>
              </div>

              <button className="checkout" onClick={checkout} disabled={cart.length === 0 || loading}>
                {loading ? 'Processing...' : `Pay ₱${total.toFixed(2)}`}
              </button>

              {message && <div className="pos-message">{message}</div>}
            </div>
          </div>
        </aside>
      </main>

      {receipt && (
        <div className="receipt-modal" role="dialog">
          <div className="receipt-card">
            <div className="receipt-header">
              <h2>🧾 RECEIPT</h2>
              <small>Inventory Management System</small>
            </div>
            <div className="receipt-body">
              <div className="receipt-meta">
                <div><span>Date:</span> <span>{new Date(receipt.date).toLocaleString()}</span></div>
                <div><span>Transaction ID:</span> <span>{receipt._id.slice(-8).toUpperCase()}</span></div>
                <div><span>Payment:</span> <span>{receipt.paymentType.toUpperCase()}</span></div>
              </div>
              <div className="receipt-items">
                {receipt.items.map((it) => (
                  <div key={it._id || it.productId} className="receipt-line">
                    <div className="r-name">{it.name} x{it.quantity}</div>
                    <div className="r-price">₱{(it.subtotal).toFixed(2)}</div>
                  </div>
                ))}
              </div>
              <div className="receipt-total">
                <span>₱{receipt.total.toFixed(2)}</span>
              </div>
              <div style={{textAlign:'center',fontSize:'11px',color:'#94a3b8',marginTop:'12px'}}>
                <div>Thank you for your purchase!</div>
              </div>
            </div>
            <div className="receipt-actions">
              <button onClick={() => window.print()} className="btn-outline">🖨️ Print</button>
              <button onClick={() => setReceipt(null)} className="btn-primary">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default POS;
