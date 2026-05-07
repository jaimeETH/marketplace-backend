const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// 👇 IMPORT MIDDLEWARE
const authMiddleware = require('../middleware/authMiddleware');


// ======================
// CREATE PRODUCT (PROTECTED)
// ======================
router.post('/', authMiddleware, async (req, res) => {
  try {
    const product = await Product.create({
  ...req.body,
  userId: req.user.userId
});
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// ======================
// GET ALL PRODUCTS (PROTECTED)
// ======================
router.get('/', authMiddleware, async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// ======================
// UPDATE PRODUCT (PROTECTED)
// ======================
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// ======================
// DELETE PRODUCT (PROTECTED)
// ======================
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;