import React, { useState, useEffect } from 'react';
import { reportService } from '../services/reportService';
import Card from '../components/common/Card';
import Loading from '../components/Loading';
import './Reports.css';

const Reports = () => {
  const [activeTab, setActiveTab] = useState('sales');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Sales Report
  const [salesData, setSalesData] = useState(null);
  const [salesFilters, setSalesFilters] = useState({
    startDate: '',
    endDate: '',
    type: ''
  });

  // Inventory Report
  const [inventoryData, setInventoryData] = useState(null);

  // Transaction Report
  const [transactionData, setTransactionData] = useState(null);
  const [transactionFilters, setTransactionFilters] = useState({
    startDate: '',
    endDate: '',
    type: ''
  });

  // Analytics
  const [analyticsData, setAnalyticsData] = useState(null);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    setLoading(true);
    setError('');
    try {
      const [sales, inventory, transactions, analytics] = await Promise.all([
        reportService.getSalesReport(),
        reportService.getInventoryReport(),
        reportService.getTransactionReport(),
        reportService.getAnalytics()
      ]);
      
      setSalesData(sales.data.data || { sales: [], summary: {} });
      setInventoryData(inventory.data.data || { products: [], summary: {} });
      setTransactionData(transactions.data.data || { transactions: [], summary: {} });
      setAnalyticsData(analytics.data.data || { summary: {}, dailyTrend: [] });
    } catch (err) {
      console.error('Error loading reports:', err);
      const errorMsg = err.response?.data?.message || err.message || 'Error loading reports';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleSalesFilter = async () => {
    setLoading(true);
    try {
      const res = await reportService.getSalesReport(salesFilters);
      setSalesData(res.data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTransactionFilter = async () => {
    setLoading(true);
    try {
      const res = await reportService.getTransactionReport(transactionFilters);
      setTransactionData(res.data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = (data, filename) => {
    const csv = convertToCSV(data);
    downloadCSV(csv, filename);
  };

  const convertToCSV = (data) => {
    if (!Array.isArray(data)) {
      return 'No data available';
    }
    const headers = Object.keys(data[0] || {});
    const rows = data.map(item =>
      headers.map(header => {
        const value = item[header];
        if (value === null || value === undefined) return '';
        if (typeof value === 'object') return JSON.stringify(value);
        return String(value).replace(/"/g, '""');
      }).join(',')
    );
    return [headers.join(','), ...rows].join('\n');
  };

  const downloadCSV = (csv, filename) => {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const renderSalesReport = () => (
    <div className="report-section">
      <div className="report-header">
        <h2>📊 Sales Report</h2>
        <button 
          className="export-btn"
          onClick={() => exportToCSV(salesData?.sales || [], 'sales-report.csv')}
        >
          📥 Export CSV
        </button>
      </div>

      <div className="filters-section">
        <div className="filter-group">
          <label>Start Date</label>
          <input
            type="date"
            value={salesFilters.startDate}
            onChange={(e) => setSalesFilters({...salesFilters, startDate: e.target.value})}
          />
        </div>
        <div className="filter-group">
          <label>End Date</label>
          <input
            type="date"
            value={salesFilters.endDate}
            onChange={(e) => setSalesFilters({...salesFilters, endDate: e.target.value})}
          />
        </div>
        <button className="filter-btn" onClick={handleSalesFilter}>🔍 Filter</button>
      </div>

      {salesData && (
        <>
          <div className="summary-cards">
            <Card title="Total Sales" className="summary-card">
              <div className="card-value">₱ {(salesData.summary?.totalAmount || 0).toFixed(2)}</div>
              <div className="card-subtitle">{salesData.summary?.totalSales || 0} transactions</div>
            </Card>
            <Card title="Cash Sales" className="summary-card">
              <div className="card-value">₱ {(salesData.summary?.cashAmount || 0).toFixed(2)}</div>
              <div className="card-subtitle">{salesData.summary?.cashCount || 0} sales</div>
            </Card>
            <Card title="Card Sales" className="summary-card">
              <div className="card-value">₱ {(salesData.summary?.cardAmount || 0).toFixed(2)}</div>
              <div className="card-subtitle">{salesData.summary?.cardCount || 0} sales</div>
            </Card>
            <Card title="Average Order" className="summary-card">
              <div className="card-value">₱ {(salesData.summary?.averageOrder || 0).toFixed(2)}</div>
              <div className="card-subtitle">per transaction</div>
            </Card>
          </div>

          <div className="table-section">
            <h3>Latest Sales</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total Amount</th>
                  <th>Payment Type</th>
                </tr>
              </thead>
              <tbody>
                {(salesData.sales || []).slice(0, 10).map((sale, idx) => (
                  <tr key={idx}>
                    <td>{new Date(sale.createdAt).toLocaleDateString()}</td>
                    <td>{sale.items?.length || 0}</td>
                    <td>₱ {(sale.totalAmount || 0).toFixed(2)}</td>
                    <td><span className={`badge ${sale.paymentType?.toLowerCase()}`}>{sale.paymentType}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );

  const renderInventoryReport = () => (
    <div className="report-section">
      <div className="report-header">
        <h2>📦 Inventory Report</h2>
        <button 
          className="export-btn"
          onClick={() => exportToCSV(inventoryData?.products || [], 'inventory-report.csv')}
        >
          📥 Export CSV
        </button>
      </div>

      {inventoryData && (
        <>
          <div className="summary-cards">
            <Card title="Total Products" className="summary-card">
              <div className="card-value">{inventoryData.summary?.totalProducts || 0}</div>
              <div className="card-subtitle">active items</div>
            </Card>
            <Card title="Total Stock" className="summary-card">
              <div className="card-value">{inventoryData.summary?.totalQuantity || 0}</div>
              <div className="card-subtitle">units in stock</div>
            </Card>
            <Card title="Stock Value" className="summary-card">
              <div className="card-value">₱ {(inventoryData.summary?.totalValue || 0).toFixed(2)}</div>
              <div className="card-subtitle">inventory value</div>
            </Card>
            <Card title="Low Stock" className="summary-card warning">
              <div className="card-value">{inventoryData.summary?.lowStockCount || 0}</div>
              <div className="card-subtitle">items below threshold</div>
            </Card>
          </div>

          <div className="table-section">
            <h3>Product Inventory</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Total Value</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(inventoryData.products || []).slice(0, 15).map((product, idx) => (
                  <tr key={idx}>
                    <td>{product.name}</td>
                    <td>{product.category?.name || 'N/A'}</td>
                    <td>{product.quantity}</td>
                    <td>₱ {(product.price || 0).toFixed(2)}</td>
                    <td>₱ {((product.quantity * product.price) || 0).toFixed(2)}</td>
                    <td>
                      <span className={`stock-status ${product.quantity <= 5 ? 'low' : 'normal'}`}>
                        {product.quantity <= 5 ? '⚠️ Low' : '✓ Normal'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );

  const renderTransactionReport = () => (
    <div className="report-section">
      <div className="report-header">
        <h2>📝 Transaction Report</h2>
        <button 
          className="export-btn"
          onClick={() => exportToCSV(transactionData?.transactions || [], 'transaction-report.csv')}
        >
          📥 Export CSV
        </button>
      </div>

      <div className="filters-section">
        <div className="filter-group">
          <label>Transaction Type</label>
          <select
            value={transactionFilters.type}
            onChange={(e) => setTransactionFilters({...transactionFilters, type: e.target.value})}
          >
            <option value="">All Types</option>
            <option value="in">Stock In</option>
            <option value="out">Stock Out</option>
          </select>
        </div>
        <button className="filter-btn" onClick={handleTransactionFilter}>🔍 Filter</button>
      </div>

      {transactionData && (
        <>
          <div className="summary-cards">
            <Card title="Total Transactions" className="summary-card">
              <div className="card-value">{transactionData.summary?.totalTransactions || 0}</div>
              <div className="card-subtitle">all types</div>
            </Card>
            <Card title="Stock In" className="summary-card">
              <div className="card-value">{transactionData.summary?.stockInCount || 0}</div>
              <div className="card-subtitle">items received</div>
            </Card>
            <Card title="Stock Out" className="summary-card">
              <div className="card-value">{transactionData.summary?.stockOutCount || 0}</div>
              <div className="card-subtitle">items sold</div>
            </Card>
            <Card title="Net Change" className="summary-card">
              <div className="card-value">{transactionData.summary?.netChange || 0}</div>
              <div className="card-subtitle">units</div>
            </Card>
          </div>

          <div className="table-section">
            <h3>Recent Transactions</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Product</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {(transactionData.transactions || []).slice(0, 15).map((tx, idx) => (
                  <tr key={idx}>
                    <td>{new Date(tx.createdAt).toLocaleDateString()}</td>
                    <td>{tx.product?.name || 'Unknown'}</td>
                    <td><span className={`badge ${tx.type}`}>{tx.type === 'in' ? '📥 In' : '📤 Out'}</span></td>
                    <td>{tx.quantity}</td>
                    <td>{tx.notes || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );

  const renderAnalytics = () => (
    <div className="report-section">
      <h2>📈 Analytics Dashboard</h2>

      {analyticsData && (
        <>
          <div className="summary-cards">
            <Card title="30-Day Revenue" className="summary-card">
              <div className="card-value">₱ {(analyticsData.summary?.totalRevenue || 0).toFixed(2)}</div>
              <div className="card-subtitle">period total</div>
            </Card>
            <Card title="Daily Average" className="summary-card">
              <div className="card-value">₱ {(analyticsData.summary?.dailyAverage || 0).toFixed(2)}</div>
              <div className="card-subtitle">per day</div>
            </Card>
            <Card title="Total Transactions" className="summary-card">
              <div className="card-value">{analyticsData.summary?.totalTransactions || 0}</div>
              <div className="card-subtitle">period count</div>
            </Card>
            <Card title="Avg Transaction" className="summary-card">
              <div className="card-value">₱ {(analyticsData.summary?.avgTransactionValue || 0).toFixed(2)}</div>
              <div className="card-subtitle">per sale</div>
            </Card>
          </div>

          <div className="chart-section">
            <h3>📊 7-Day Sales Trend</h3>
            <div className="chart-container">
              {(analyticsData.dailyTrend || []).slice(0, 7).map((day, idx) => (
                <div key={idx} className="chart-bar-wrapper">
                  <div className="chart-bar">
                    <div 
                      className="bar" 
                      style={{
                        height: `${(day.total / Math.max(...analyticsData.dailyTrend.map(d => d.total), 1)) * 200}px`
                      }}
                    ></div>
                  </div>
                  <div className="bar-label">{new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}</div>
                  <div className="bar-value">₱ {day.total.toFixed(0)}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );

  if (loading && !salesData) {
    return <Loading />;
  }

  return (
    <div className="reports-container">
      <div className="reports-header">
        <h1>📊 Reports & Analytics Dashboard</h1>
        <button className="refresh-btn" onClick={loadReports}>🔄 Refresh Data</button>
      </div>

      {error && (
        <div className="error-alert">
          <span>⚠️ {error}</span>
        </div>
      )}

      <div className="tabs-navigation">
        <button
          className={`nav-tab ${activeTab === 'sales' ? 'active' : ''}`}
          onClick={() => setActiveTab('sales')}
        >
          📈 Sales
        </button>
        <button
          className={`nav-tab ${activeTab === 'inventory' ? 'active' : ''}`}
          onClick={() => setActiveTab('inventory')}
        >
          📦 Inventory
        </button>
        <button
          className={`nav-tab ${activeTab === 'transactions' ? 'active' : ''}`}
          onClick={() => setActiveTab('transactions')}
        >
          📝 Transactions
        </button>
        <button
          className={`nav-tab ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          📊 Analytics
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'sales' && renderSalesReport()}
        {activeTab === 'inventory' && renderInventoryReport()}
        {activeTab === 'transactions' && renderTransactionReport()}
        {activeTab === 'analytics' && renderAnalytics()}
      </div>

      {loading && (
        <div className="loading-overlay">
          <Loading />
        </div>
      )}
    </div>
  );
};

export default Reports;
