const router = require('express').Router();
const { body } = require('express-validator');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const coffeeController = require('../controllers/coffeeController');

router.get('/', coffeeController.getAll);
router.get('/:id', coffeeController.getOne);

router.post(
  '/',
  auth,
  roleCheck(['admin']),
  [
    body('name').isLength({ min: 2 }).withMessage('name минимум 2 символа'),
    body('price').isNumeric().withMessage('price должен быть числом')
  ],
  coffeeController.create
);

router.put('/:id', auth, roleCheck(['admin']), coffeeController.update);
router.delete('/:id', auth, roleCheck(['admin']), coffeeController.remove);

module.exports = router;
