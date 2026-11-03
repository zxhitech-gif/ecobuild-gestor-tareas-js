const express = require('express');
const router = express.Router();
const Item = require('../models/Item');
const authMiddleware = require('../middleware/auth');

router.get('/', async (req, res, next) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (error) { next(error); }
});

router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const { title, description, category } = req.body;
    if (!title || !description) return res.status(400).json({ message: 'Título y descripción obligatorios.' });
    const newItem = new Item({ title, description, category: category || 'General', createdBy: req.user.id });
    const saved = await newItem.save();
    res.status(201).json(saved);
  } catch (error) { next(error); }
});

router.put('/:id', authMiddleware, async (req, res, next) => {
  try {
    const { title, description, category } = req.body;
    const updated = await Item.findByIdAndUpdate(req.params.id, { title, description, category }, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ message: 'No encontrado.' });
    res.json(updated);
  } catch (error) { next(error); }
});

router.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    const deleted = await Item.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'No encontrado.' });
    res.json({ message: 'Eliminado con éxito.' });
  } catch (error) { next(error); }
});

module.exports = router;