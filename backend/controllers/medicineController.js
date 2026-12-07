const Medicine = require('../models/Medicine');

function parsePositiveInt(val) {
  const num = Number(val);
  return Number.isInteger(num) && num > 0 ? num : null;
}

function parseNonNegativeInt(val, defaultVal) {
  if (val === undefined || val === null || val === '') return defaultVal;
  const num = Number(val);
  if (!Number.isInteger(num) || num < 0) return NaN;
  return num;
}

exports.getAll = async (req, res) => {
  try {
    const dependentId = req.query.dependent_id ? parseInt(req.query.dependent_id, 10) : null;
    const medicines = await Medicine.findByUser(req.user.id, dependentId);
    return res.json({ success: true, count: medicines.length, data: medicines });
  } catch (err) {
    console.error('Get medicines error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve medicines.' });
  }
};

exports.getById = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: 'Invalid medicine ID.' });
    }
    const medicine = await Medicine.findById(id);
    if (!medicine || Number(medicine.user_id) !== Number(req.user.id)) {
      return res.status(404).json({ success: false, message: 'Medicine not found.' });
    }
    return res.json({ success: true, data: medicine });
  } catch (err) {
    console.error('Get medicine error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve medicine.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { name, dosage, form, instructions, stock_count, low_stock_threshold, color, shape, icon, dependent_id } = req.body;
    if (!name || !String(name).trim() || !dosage || !String(dosage).trim()) {
      return res.status(400).json({ success: false, message: 'Medicine name and dosage are required.' });
    }

    const parsedStock = parseNonNegativeInt(stock_count, 30);
    if (Number.isNaN(parsedStock)) {
      return res.status(400).json({ success: false, message: 'Stock count must be a non-negative integer.' });
    }

    const parsedThreshold = parseNonNegativeInt(low_stock_threshold, 5);
    if (Number.isNaN(parsedThreshold)) {
      return res.status(400).json({ success: false, message: 'Low stock threshold must be a non-negative integer.' });
    }

    const newMed = await Medicine.create({
      user_id: req.user.id,
      dependent_id: dependent_id ? parseInt(dependent_id, 10) : null,
      name: String(name).trim(),
      dosage: String(dosage).trim(),
      form: form || 'tablet',
      instructions: instructions || '',
      stock_count: parsedStock,
      low_stock_threshold: parsedThreshold,
      color: color || '#0d9488',
      shape: shape || 'round',
      icon: icon || 'pill'
    });

    return res.status(201).json({ success: true, message: 'Medicine added successfully.', data: newMed });
  } catch (err) {
    console.error('Create medicine error:', err);
    return res.status(500).json({ success: false, message: 'Failed to add medicine.' });
  }
};

exports.update = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: 'Invalid medicine ID.' });
    }
    const existing = await Medicine.findById(id);
    if (!existing || Number(existing.user_id) !== Number(req.user.id)) {
      return res.status(404).json({ success: false, message: 'Medicine not found.' });
    }

    if (req.body.stock_count !== undefined) {
      const parsedStock = parseNonNegativeInt(req.body.stock_count, existing.stock_count);
      if (Number.isNaN(parsedStock)) {
        return res.status(400).json({ success: false, message: 'Stock count must be a non-negative integer.' });
      }
      req.body.stock_count = parsedStock;
    }

    if (req.body.low_stock_threshold !== undefined) {
      const parsedThreshold = parseNonNegativeInt(req.body.low_stock_threshold, existing.low_stock_threshold);
      if (Number.isNaN(parsedThreshold)) {
        return res.status(400).json({ success: false, message: 'Low stock threshold must be a non-negative integer.' });
      }
      req.body.low_stock_threshold = parsedThreshold;
    }

    const updated = await Medicine.update(id, req.user.id, req.body);
    return res.json({ success: true, message: 'Medicine updated successfully.', data: updated });
  } catch (err) {
    console.error('Update medicine error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update medicine.' });
  }
};

exports.delete = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: 'Invalid medicine ID.' });
    }
    const existing = await Medicine.findById(id);
    if (!existing || Number(existing.user_id) !== Number(req.user.id)) {
      return res.status(404).json({ success: false, message: 'Medicine not found.' });
    }

    await Medicine.delete(id, req.user.id);
    return res.json({ success: true, message: 'Medicine deleted successfully.' });
  } catch (err) {
    console.error('Delete medicine error:', err);
    return res.status(500).json({ success: false, message: 'Failed to delete medicine.' });
  }
};

exports.refill = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: 'Invalid medicine ID.' });
    }
    const { amount } = req.body;
    const refillQty = amount === undefined || amount === null ? 30 : parsePositiveInt(amount);
    if (!refillQty) {
      return res.status(400).json({ success: false, message: 'Refill amount must be a positive integer.' });
    }

    const existing = await Medicine.findById(id);
    if (!existing || Number(existing.user_id) !== Number(req.user.id)) {
      return res.status(404).json({ success: false, message: 'Medicine not found.' });
    }

    const updated = await Medicine.refillStock(id, req.user.id, refillQty);
    return res.json({ success: true, message: `Refilled +${refillQty} units.`, data: updated });
  } catch (err) {
    console.error('Refill medicine error:', err);
    return res.status(500).json({ success: false, message: 'Failed to refill medicine.' });
  }
};
