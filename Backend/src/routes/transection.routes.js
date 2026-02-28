const { Router } = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const transactionController = require('../controllers/transection.controller');

const transactionRoutes = Router();

// POST /api/transactions – Transfer money to another account by account number
transactionRoutes.post('/', authMiddleware.authMiddleware, transactionController.createTransactionController);

// POST /api/transactions/bill-pay – Pay a utility bill
transactionRoutes.post('/bill-pay', authMiddleware.authMiddleware, transactionController.payBillController);

// POST /api/transactions/mobile-topup – Mobile balance top-up
transactionRoutes.post('/mobile-topup', authMiddleware.authMiddleware, transactionController.mobileTopupController);

// GET /api/transactions/history/:accountId – Full transaction history (paginated)
transactionRoutes.get('/history/:accountId', authMiddleware.authMiddleware, transactionController.getTransactionHistoryController);

module.exports = transactionRoutes;