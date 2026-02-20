const { validationResult } = require('express-validator');
const Order = require('../models/Order');
const Coffee = require('../models/Coffee');

const canSeeOrder = (reqUser, order) => {
  if (reqUser.role === 'admin' || reqUser.role === 'barista') return true;
  return order.user.toString() === reqUser.id;
};

exports.create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  const { items, pickupTime, comment, paymentMethod } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'items должен быть непустым массивом' });
  }

  // Собираем позиции и считаем итог
  let normalizedItems = [];
  let totalPrice = 0;

  for (const it of items) {
    const coffee = await Coffee.findById(it.coffee);
    if (!coffee || !coffee.isAvailable) {
      return res.status(400).json({ success: false, message: 'Один из напитков недоступен' });
    }

    const quantity = Math.max(1, Number(it.quantity || 1));
    const extras = Array.isArray(it.extras) ? it.extras : [];

    const extrasSum = extras.reduce((sum, e) => sum + Number(e.price || 0), 0);
    const itemPrice = Number(coffee.price) + extrasSum;

    normalizedItems.push({
      coffee: coffee._id,
      quantity,
      size: it.size || coffee.size || 'medium',
      extras,
      price: itemPrice
    });

    totalPrice += itemPrice * quantity;
  }

  const order = await Order.create({
    user: req.user.id,
    items: normalizedItems,
    totalPrice,
    pickupTime,
    comment,
    paymentMethod: paymentMethod || 'cash'
  });

  res.status(201).json({ success: true, order });
};

exports.getMy = async (req, res) => {
  const orders = await Order.find({ user: req.user.id })
    .populate('items.coffee', 'name price category size')
    .sort({ createdAt: -1 });

  res.json({ success: true, orders });
};

exports.getAll = async (req, res) => {
  const orders = await Order.find()
    .populate('user', 'name email phone role')
    .populate('items.coffee', 'name price category size')
    .sort({ createdAt: -1 });

  res.json({ success: true, orders });
};

exports.getOne = async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email phone role')
    .populate('items.coffee', 'name price category size');

  if (!order) return res.status(404).json({ success: false, message: 'Заказ не найден' });
  if (!canSeeOrder(req.user, order)) return res.status(403).json({ success: false, message: 'Недостаточно прав' });

  res.json({ success: true, order });
};

exports.updateStatus = async (req, res) => {
  const { status } = req.body;

  const allowed = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ success: false, message: 'Некорректный статус' });
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status, updatedAt: Date.now() },
    { new: true, runValidators: true }
  );

  if (!order) return res.status(404).json({ success: false, message: 'Заказ не найден' });

  res.json({ success: true, order });
};

exports.cancelMyOrder = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Заказ не найден' });

  if (order.user.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Нельзя отменять чужой заказ' });
  }

  if (!['pending', 'confirmed'].includes(order.status)) {
    return res.status(400).json({ success: false, message: 'Этот заказ уже нельзя отменить' });
  }

  order.status = 'cancelled';
  order.updatedAt = Date.now();
  await order.save();

  res.json({ success: true, order });
};
