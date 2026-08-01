const express = require('express');
const { body, param, query } = require('express-validator');
const authenticate = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createCustomer,
  getCustomers,
  cancelCustomer,
  getStats,
} = require('../controllers/customerController');

const router = express.Router();

router.use(authenticate);

router.post(
  '/customer',
  [
    body('customerName')
      .optional({ checkFalsy: true })
      .trim()
      .isLength({ max: 120 })
      .withMessage('Customer name must be at most 120 characters'),
    body('whatsappNumber')
      .trim()
      .matches(/^\d{10}$/)
      .withMessage('WhatsApp number must be exactly 10 digits'),
    body('saleAmount')
      .isFloat({ gt: 0 })
      .withMessage('Sale amount must be a number greater than 0'),
  ],
  validate,
  createCustomer
);

router.get(
  '/customers',
  [
    query('status')
      .optional()
      .isIn(['pending', 'sent', 'cancelled'])
      .withMessage('Status must be one of: pending, sent, cancelled'),
  ],
  validate,
  getCustomers
);

router.patch(
  '/customer/:id/cancel',
  [
    param('id').isUUID().withMessage('Invalid customer id'),
  ],
  validate,
  cancelCustomer
);

router.get('/stats', getStats);

module.exports = router;
