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

    const cleanForm = String(form || 'tablet').toLowerCase();
    const cleanColor = String(color || '#0d9488').toLowerCase();
    const depId = dependent_id ? parseInt(dependent_id, 10) : null;

    // Check for exact duplicate under same user and dependent
    const duplicate = await Medicine.findDuplicate(req.user.id, depId, {
      name: String(name).trim(),
      dosage: String(dosage).trim(),
      form: cleanForm,
      color: cleanColor
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'A medicine with identical name, dosage, form, and color already exists.'
      });
    }

    const newMed = await Medicine.create({
      user_id: req.user.id,
      dependent_id: depId,
      name: String(name).trim(),
      dosage: String(dosage).trim(),
      form: cleanForm,
      instructions: instructions || '',
      stock_count: parsedStock,
      low_stock_threshold: parsedThreshold,
      color: cleanColor,
      shape: shape || 'round',
      icon: icon || 'pill'
    });

    return res.status(201).json({ success: true, message: 'Medicine added successfully.', data: newMed });
  } catch (err) {
    console.error('Create medicine error:', err);
    if (err.code === '23505' || err.message?.includes('already exists')) {
      return res.status(409).json({ success: false, message: 'A medicine with identical parameters already exists.' });
    }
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

    const { name, dosage, form, instructions, stock_count, low_stock_threshold, color, shape, icon } = req.body;

    let parsedStock;
    if (stock_count !== undefined) {
      parsedStock = parseNonNegativeInt(stock_count, existing.stock_count);
      if (Number.isNaN(parsedStock)) {
        return res.status(400).json({ success: false, message: 'Stock count must be a non-negative integer.' });
      }
    }

    let parsedThreshold;
    if (low_stock_threshold !== undefined) {
      parsedThreshold = parseNonNegativeInt(low_stock_threshold, existing.low_stock_threshold);
      if (Number.isNaN(parsedThreshold)) {
        return res.status(400).json({ success: false, message: 'Low stock threshold must be a non-negative integer.' });
      }
    }

    const checkName = name ? String(name).trim() : existing.name;
    const checkDosage = dosage ? String(dosage).trim() : existing.dosage;
    const checkForm = form ? String(form).toLowerCase() : existing.form;
    const checkColor = color ? String(color).toLowerCase() : existing.color;

    const duplicate = await Medicine.findDuplicate(req.user.id, existing.dependent_id, {
      name: checkName,
      dosage: checkDosage,
      form: checkForm,
      color: checkColor
    }, id);

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'Another medicine with identical name, dosage, form, and color already exists.'
      });
    }

    // Only pass allowed fields to update - exclude id, user_id, dependent_id, created_at
    const allowedUpdates = {};
    if (name !== undefined) allowedUpdates.name = String(name).trim();
    if (dosage !== undefined) allowedUpdates.dosage = String(dosage).trim();
    if (form !== undefined) allowedUpdates.form = String(form).toLowerCase();
    if (instructions !== undefined) allowedUpdates.instructions = instructions;
    if (stock_count !== undefined) allowedUpdates.stock_count = parsedStock;
    if (low_stock_threshold !== undefined) allowedUpdates.low_stock_threshold = parsedThreshold;
    if (color !== undefined) allowedUpdates.color = String(color).toLowerCase();
    if (shape !== undefined) allowedUpdates.shape = shape;
    if (icon !== undefined) allowedUpdates.icon = icon;

    const updated = await Medicine.update(id, req.user.id, allowedUpdates);
    return res.json({ success: true, message: 'Medicine updated successfully.', data: updated });
  } catch (err) {
    console.error('Update medicine error:', err);
    if (err.code === '23505' || err.message?.includes('already exists')) {
      return res.status(409).json({ success: false, message: 'A medicine with identical parameters already exists.' });
    }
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
    if (!updated) {
      return res.status(400).json({ success: false, message: 'Invalid refill amount.' });
    }
    return res.json({ success: true, message: `Refilled +${refillQty} units.`, data: updated });
  } catch (err) {
    console.error('Refill medicine error:', err);
    return res.status(500).json({ success: false, message: 'Failed to refill medicine.' });
  }
};
