const router = require('express').Router();
const { body } = require('express-validator');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const orderController = require('../controllers/orderController');

// user: создать заказ
router.post(
  '/',
  auth,
  roleCheck(['user', 'admin', 'barista']),
  [
    body('items').isArray({ min: 1 }).withMessage('items должен быть массивом'),
    body('pickupTime').notEmpty().withMessage('pickupTime обязателен')
  ],
  orderController.create
);

// user: мои заказы
router.get('/my', auth, roleCheck(['user', 'admin', 'barista']), orderController.getMy);

// barista/admin: все заказы
router.get('/', auth, roleCheck(['barista', 'admin']), orderController.getAll);

// user: отменить свой заказ (если можно)
router.put('/:id/cancel', auth, roleCheck(['user', 'admin', 'barista']), orderController.cancelMyOrder);

// barista/admin: поменять статус
router.put('/:id/status', auth, roleCheck(['barista', 'admin']), orderController.updateStatus);

// получить заказ по id (user только свой; barista/admin любой)
router.get('/:id', auth, orderController.getOne);

module.exports = router;
