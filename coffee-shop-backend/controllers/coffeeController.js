const { validationResult } = require('express-validator');
const Coffee = require('../models/Coffee');

exports.getAll = async (req, res) => {
  const onlyAvailable = req.query.available === 'true';
  const filter = onlyAvailable ? { isAvailable: true } : {};
  const coffees = await Coffee.find(filter).sort({ name: 1 });
  res.json({ success: true, coffees });
};

exports.getOne = async (req, res) => {
  const coffee = await Coffee.findById(req.params.id);
  if (!coffee) return res.status(404).json({ success: false, message: 'Напиток не найден' });
  res.json({ success: true, coffee });
};

exports.create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  const coffee = await Coffee.create(req.body);
  res.status(201).json({ success: true, coffee });
};

exports.update = async (req, res) => {
  const coffee = await Coffee.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!coffee) return res.status(404).json({ success: false, message: 'Напиток не найден' });
  res.json({ success: true, coffee });
};

exports.remove = async (req, res) => {
  const coffee = await Coffee.findById(req.params.id);
  if (!coffee) return res.status(404).json({ success: false, message: 'Напиток не найден' });
  await coffee.deleteOne();
  res.json({ success: true, message: 'Удалено' });
};
