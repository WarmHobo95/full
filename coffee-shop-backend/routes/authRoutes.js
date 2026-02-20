const router = require('express').Router();
const { body } = require('express-validator');
const auth = require('../middleware/auth');
const authController = require('../controllers/authController');

router.post(
  '/register',
  [
    body('name').isLength({ min: 2 }).withMessage('name минимум 2 символа'),
    body('email').isEmail().withMessage('Некорректный email'),
    body('phone').isLength({ min: 10 }).withMessage('Некорректный телефон'),
    body('password').isLength({ min: 6 }).withMessage('password минимум 6 символов')
  ],
  authController.register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Некорректный email'),
    body('password').notEmpty().withMessage('Укажите пароль')
  ],
  authController.login
);

router.get('/me', auth, authController.me);

module.exports = router;
