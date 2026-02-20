const router = require('express').Router();
const { body } = require('express-validator');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const userController = require('../controllers/userController');

router.get('/', auth, roleCheck(['admin']), userController.getAll);
router.get('/:id', auth, roleCheck(['admin']), userController.getOne);

router.put(
  '/:id/role',
  auth,
  roleCheck(['admin']),
  [body('role').isIn(['user', 'barista', 'admin']).withMessage('role должен быть user/barista/admin')],
  userController.updateRole
);

router.put('/:id/deactivate', auth, roleCheck(['admin']), userController.deactivate);

module.exports = router;
