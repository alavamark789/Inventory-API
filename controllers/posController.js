const Sale = require('../models/Sale');
const Product = require('../models/Product');
const Transaction = require('../models/Transaction');

// Create a sale (POS checkout)
exports.createSale = async (req, res) => {
  try {
    const { items, paymentType, notes } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    // Validate stock and compute totals
    let total = 0;
    const processedItems = [];

    for (const it of items) {
      const product = await Product.findById(it.productId);
      if (!product) return res.status(404).json({ success: false, message: `Product not found: ${it.productId}` });
      if (product.quantity < it.quantity) return res.status(400).json({ success: false, message: `Insufficient stock for ${product.name}` });

      const subtotal = product.price * it.quantity;
      total += subtotal;
      processedItems.push({ productId: product._id, name: product.name, price: product.price, quantity: it.quantity, subtotal });
    }

    // Deduct stock and create transactions
    for (const it of processedItems) {
      await Product.findByIdAndUpdate(it.productId, { $inc: { quantity: -it.quantity } });
      // create transaction record
      await Transaction.create({ productId: it.productId, type: 'out', quantity: it.quantity, userId: req.user ? req.user._id : null });
    }

    const sale = await Sale.create({ items: processedItems, total, paymentType: paymentType || 'cash', cashier: req.user ? req.user._id : null, notes });

    res.status(201).json({ success: true, data: sale, message: 'Sale recorded' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error creating sale', error: err.message });
  }
};

// List sales
exports.listSales = async (req, res) => {
  try {
    const sales = await Sale.find().sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, data: sales });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching sales' });
  }
};

// Get sale by id
exports.getSale = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) return res.status(404).json({ success: false, message: 'Sale not found' });
    res.json({ success: true, data: sale });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching sale' });
  }
};
