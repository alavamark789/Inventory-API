import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { productService } from '../services/productService';
import { transactionService } from '../services/transactionService';
import Card from '../components/common/Card';
import Loading from '../components/Loading';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    fetchStats();
  }, []);

  const normalizeData = (res) => {
    if (!res) return [];
    if (Array.isArray(res)) return res;
    if (res.data && Array.isArray(res.data)) return res.data;
    return [];
  };

  const fetchStats = async () => {
    try {
      // Set loading to false immediately to show UI faster
      // Fetch products first (critical for display)
      const productsRes = await productService.getAll();
      const productsData = normalizeData(productsRes);
      setProducts(productsData);
      setLoading(false); // Show dashboard with products immediately

      // Fetch transactions in background
      try {
        const transactionsRes = await transactionService.getAll();
        const transactionsData = normalizeData(transactionsRes);
        setTransactions(transactionsData);
      } catch (error) {
        console.warn('Could not fetch transactions, using empty data:', error);
        setTransactions([]);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
      setTransactions([]);
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  // Compute summary stats
  const totalProducts = products.length;
  const totalStock = products.reduce((s, p) => s + (Number(p.quantity) || 0), 0);

  const today = new Date();
  const isSameDay = (d1, d2) => {
    const a = new Date(d1);
    return a.getFullYear() === d2.getFullYear() && a.getMonth() === d2.getMonth() && a.getDate() === d2.getDate();
  };

  const ordersToday = transactions.filter(t => t.type === 'out' && isSameDay(t.date || t.createdAt, today)).length;

  // Revenue: sum of product price * quantity for 'out' transactions
  const priceMap = products.reduce((m, p) => ({ ...m, [p._id || p.id]: Number(p.price) || 0 }), {});
  const revenue = transactions.reduce((sum, t) => {
    if (t.type !== 'out') return sum;
    const pid = t.productId?._id || t.productId || t.product || (t.productId);
    const price = priceMap[pid] || 0;
    return sum + (Number(t.quantity || 0) * price);
  }, 0);

  // Out of stock
  const outOfStock = products.filter(p => Number(p.quantity) === 0);

  // Low stock (<=3) - adjust threshold as desired
  const lowStockList = products.filter(p => Number(p.quantity) > 0 && Number(p.quantity) <= 3);

  // Highest sale product - compute total sold per product
  const salesByProduct = transactions.reduce((map, t) => {
    if (t.type !== 'out') return map;
    const pid = t.productId?._id || t.productId || t.product || (t.productId);
    map[pid] = (map[pid] || 0) + (Number(t.quantity) || 0);
    return map;
  }, {});

  let highestProduct = null;
  let highestSold = 0;
  Object.keys(salesByProduct).forEach(pid => {
    if (salesByProduct[pid] > highestSold) {
      highestSold = salesByProduct[pid];
      highestProduct = products.find(p => String(p._id || p.id) === String(pid));
    }
  });

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>

      <div className="top-stats">
        <div className="stat primary">
          <div className="label">Total Products</div>
          <div className="value">{totalProducts}</div>
        </div>
        <div className="stat success">
          <div className="label">Total Stock</div>
          <div className="value">{totalStock}</div>
        </div>
        <div className="stat warning">
          <div className="label">Order Today</div>
          <div className="value">{ordersToday}</div>
        </div>
        <div className="stat purple">
          <div className="label">Revenue</div>
          <div className="value">₱{revenue.toLocaleString()}</div>
        </div>
      </div>

      <div className="info-panels">
        <Card className="panel">
          <h3>Out of Stock Products</h3>
          {outOfStock.length === 0 ? (
            <p className="muted">No out of stock products</p>
          ) : (
            outOfStock.map(p => (
              <div key={p._id || p.id} className="item">
                {p.name} <span className="muted">({p.category})</span>
              </div>
            ))
          )}
        </Card>

        <Card className="panel">
          <h3>Highest Sale Product</h3>
          {highestProduct ? (
            <div>
              <div><strong>Name:</strong> {highestProduct.name}</div>
              <div><strong>Category:</strong> {highestProduct.category}</div>
              <div><strong>Total Units Sold:</strong> {highestSold}</div>
            </div>
          ) : (
            <p className="muted">No sales yet</p>
          )}
        </Card>

        <Card className="panel">
          <h3>Low Stock Products</h3>
          {lowStockList.length === 0 ? (
            <p className="muted">No low stock items</p>
          ) : (
            lowStockList.map(p => (
              <div key={p._id || p.id} className="item">
                {p.name} - {p.quantity} left <span className="muted">({p.category})</span>
              </div>
            ))
          )}
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;