const { validationResult } = require('express-validator');
const User = require('../models/User');

const sendToken = (user, res) => {
  const token = user.getSignedJwtToken();
  res.json({
    success: true,
    token,
    user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role }
  });
};

exports.register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  const { name, email, phone, password } = req.body;

  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ success: false, message: 'Email уже зарегистрирован' });

  const user = await User.create({ name, email, phone, password }); // role по умолчанию user
  sendToken(user, res);
};

exports.login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !user.isActive) return res.status(401).json({ success: false, message: 'Неверные данные' });

  const ok = await user.matchPassword(password);
  if (!ok) return res.status(401).json({ success: false, message: 'Неверные данные' });

  sendToken(user, res);
};

exports.me = async (req, res) => {
  const user = await User.findById(req.user.id);
  res.json({
    success: true,
    user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, isActive: user.isActive }
  });
};
