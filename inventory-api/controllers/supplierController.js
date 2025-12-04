const Supplier = require('../models/Supplier');
const { getDBStatus, inMemorySuppliers } = require('../config/db');

exports.getSuppliers = async (req, res) => {
  try {
    // Check if using in-memory storage
    if (!getDBStatus()) {
      const suppliers = Array.from(inMemorySuppliers.values()).sort((a, b) => 
        a.name.localeCompare(b.name)
      );
      
      return res.status(200).json({
        success: true,
        count: suppliers.length,
        data: suppliers
      });
    }

    const suppliers = await Supplier.find().sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: suppliers.length,
      data: suppliers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching suppliers',
      error: error.message
    });
  }
};

exports.getSupplier = async (req, res) => {
  try {
    // Check if using in-memory storage
    if (!getDBStatus()) {
      const supplier = inMemorySuppliers.get(req.params.id);
      if (!supplier) {
        return res.status(404).json({
          success: false,
          message: 'Supplier not found'
        });
      }
      
      return res.status(200).json({
        success: true,
        data: supplier
      });
    }

    const supplier = await Supplier.findById(req.params.id);

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Supplier not found'
      });
    }

    res.status(200).json({
      success: true,
      data: supplier
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching supplier',
      error: error.message
    });
  }
};

exports.createSupplier = async (req, res) => {
  try {
    // Check if using in-memory storage
    if (!getDBStatus()) {
      const supplierId = `supp_${Date.now()}`;
      const newSupplier = {
        _id: supplierId,
        ...req.body,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      inMemorySuppliers.set(supplierId, newSupplier);
      
      return res.status(201).json({
        success: true,
        message: 'Supplier created successfully',
        data: newSupplier
      });
    }

    const supplier = await Supplier.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Supplier created successfully',
      data: supplier
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error creating supplier',
      error: error.message
    });
  }
};

exports.updateSupplier = async (req, res) => {
  try {
    // Check if using in-memory storage
    if (!getDBStatus()) {
      const supplierId = req.params.id;
      if (!inMemorySuppliers.has(supplierId)) {
        return res.status(404).json({
          success: false,
          message: 'Supplier not found'
        });
      }
      
      const supplier = inMemorySuppliers.get(supplierId);
      const updatedSupplier = {
        ...supplier,
        ...req.body,
        _id: supplier._id,
        createdAt: supplier.createdAt,
        updatedAt: new Date()
      };
      inMemorySuppliers.set(supplierId, updatedSupplier);
      
      return res.status(200).json({
        success: true,
        message: 'Supplier updated successfully',
        data: updatedSupplier
      });
    }

    const supplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Supplier not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Supplier updated successfully',
      data: supplier
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error updating supplier',
      error: error.message
    });
  }
};

exports.deleteSupplier = async (req, res) => {
  try {
    // Check if using in-memory storage
    if (!getDBStatus()) {
      const supplierId = req.params.id;
      if (!inMemorySuppliers.has(supplierId)) {
        return res.status(404).json({
          success: false,
          message: 'Supplier not found'
        });
      }
      
      const supplier = inMemorySuppliers.get(supplierId);
      inMemorySuppliers.delete(supplierId);
      
      return res.status(200).json({
        success: true,
        message: 'Supplier deleted successfully',
        data: {}
      });
    }

    const supplier = await Supplier.findByIdAndDelete(req.params.id);

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Supplier not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Supplier deleted successfully',
      data: {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting supplier',
      error: error.message
    });
  }
};