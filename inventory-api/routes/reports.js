const express = require('express');
const auth = require('../middleware/auth');
const Transaction = require('../models/Transaction');
const Product = require('../models/Product');
const Sale = require('../models/Sale');

const router = express.Router();

// Test endpoint
router.get('/test', (req, res) => {
  res.json({ success: true, message: 'Reports route is working' });
});

// Get Sales Report
router.get('/sales', auth, async (req, res) => {
  try {
    const { startDate, endDate, type } = req.query;

    let query = {};
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    if (type) {
      query.paymentType = type;
    }

    const sales = await Sale.find(query).sort({ date: -1 });

    const totalSales = sales.reduce((sum, sale) => sum + (sale.total || 0), 0);
    const totalItems = sales.reduce((sum, sale) => 
      sum + (sale.items?.reduce((itemSum, item) => itemSum + (item.quantity || 0), 0) || 0), 0
    );
    const totalTransactions = sales.length;

    // Group by payment type
    const byPaymentType = {};
    sales.forEach(sale => {
      const type = sale.paymentType || 'unknown';
      if (!byPaymentType[type]) {
        byPaymentType[type] = { count: 0, total: 0 };
      }
      byPaymentType[type].count++;
      byPaymentType[type].total += sale.total || 0;
    });

    res.json({
      success: true,
      data: {
        sales,
        summary: {
          totalSales,
          totalItems,
          totalTransactions,
          averageTransaction: totalTransactions > 0 ? totalSales / totalTransactions : 0,
          byPaymentType
        }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get Inventory Report
router.get('/inventory', auth, async (req, res) => {
  try {
    const products = await Product.find().sort({ name: 1 });

    const totalProducts = products.length;
    const totalValue = products.reduce((sum, p) => sum + ((p.price || 0) * (p.quantity || 0)), 0);
    const lowStockItems = products.filter(p => p.quantity < 10).length;
    const outOfStock = products.filter(p => p.quantity === 0).length;

    // Group by category
    const byCategory = {};
    products.forEach(product => {
      const category = product.category || 'Uncategorized';
      if (!byCategory[category]) {
        byCategory[category] = { 
          count: 0, 
          totalValue: 0,
          totalQuantity: 0 
        };
      }
      byCategory[category].count++;
      byCategory[category].totalValue += (product.price || 0) * (product.quantity || 0);
      byCategory[category].totalQuantity += product.quantity || 0;
    });

    res.json({
      success: true,
      data: {
        products,
        summary: {
          totalProducts,
          totalValue,
          lowStockItems,
          outOfStock,
          averageValue: totalProducts > 0 ? totalValue / totalProducts : 0,
          byCategory
        }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get Transaction Report
router.get('/transactions', auth, async (req, res) => {
  try {
    const { startDate, endDate, type } = req.query;

    let query = {};
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }

    if (type) {
      query.type = type;
    }

    const transactions = await Transaction.find(query)
      .populate('productId', 'name sku price')
      .sort({ createdAt: -1 });

    const totalTransactions = transactions.length;
    
    // Separate In and Out
    const inTransactions = transactions.filter(t => t.type === 'in');
    const outTransactions = transactions.filter(t => t.type === 'out');

    const totalIn = inTransactions.reduce((sum, t) => sum + (t.quantity || 0), 0);
    const totalOut = outTransactions.reduce((sum, t) => sum + (t.quantity || 0), 0);

    res.json({
      success: true,
      data: {
        transactions,
        summary: {
          totalTransactions,
          totalIn,
          totalOut,
          netChange: totalIn - totalOut,
          inCount: inTransactions.length,
          outCount: outTransactions.length
        }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get Dashboard Analytics
router.get('/analytics', auth, async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Sales data
    const sales = await Sale.find({ date: { $gte: thirtyDaysAgo } });
    const totalSales = sales.reduce((sum, s) => sum + (s.total || 0), 0);

    // Transactions data
    const transactions = await Transaction.find({ createdAt: { $gte: thirtyDaysAgo } });
    const totalTransactions = transactions.length;

    // Inventory data
    const products = await Product.find();
    const lowStock = products.filter(p => p.quantity < 10).length;
    const outOfStock = products.filter(p => p.quantity === 0).length;

    // Daily sales trend (last 7 days)
    const dailyTrend = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const daySales = sales.filter(s => 
        s.date >= date && s.date < nextDate
      );
      
      const dayTotal = daySales.reduce((sum, s) => sum + (s.total || 0), 0);
      
      dailyTrend.push({
        date: date.toISOString().split('T')[0],
        sales: dayTotal,
        count: daySales.length
      });
    }

    res.json({
      success: true,
      data: {
        period: 'Last 30 Days',
        summary: {
          totalSales,
          totalTransactions,
          lowStockItems: lowStock,
          outOfStockItems: outOfStock
        },
        dailyTrend
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
