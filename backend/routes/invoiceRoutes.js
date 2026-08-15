const express = require('express');
const {
  getInvoices,
  generateInvoices,
  updateInvoiceStatus,
  deleteInvoice,
} = require('../controllers/invoiceController');
const { auth, isAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(auth);
router.get('/', getInvoices);
router.post('/generate', isAdmin, generateInvoices);
router.put('/:id/status', isAdmin, updateInvoiceStatus);
router.delete('/:id', isAdmin, deleteInvoice);

module.exports = router;
