const mongoose = require('mongoose');

const CoffeeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Укажите название напитка'],
    unique: true,
    trim: true,
    maxlength: [100, 'Название не может быть длиннее 100 символов']
  },
  description: {
    type: String,
    maxlength: [500, 'Описание не может быть длиннее 500 символов']
  },
  price: {
    type: Number,
    required: [true, 'Укажите цену'],
    min: [0, 'Цена не может быть отрицательной']
  },
  category: {
    type: String,
    enum: ['espresso', 'latte', 'cappuccino', 'americano', 'cold', 'tea', 'other'],
    default: 'other'
  },
  size: {
    type: String,
    enum: ['small', 'medium', 'large'],
    default: 'medium'
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  image: {
    type: String,
    default: 'default-coffee.jpg'
  },
  ingredients: [{
    type: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Coffee', CoffeeSchema);
