const express = require('express');
const router = express.Router();
const accountController = require('../controllers/account.controller');
const authMiddleware = require('../middleware/auth.middleware');

// POST /api/accounts – Create additional account
router.post('/', authMiddleware.authMiddleware, accountController.createAccountController);

// GET /api/accounts – List user's accounts with balances
router.get('/', authMiddleware.authMiddleware, accountController.getAccountsController);

// GET /api/accounts/balance/:accountId – Get account balance
router.get('/balance/:accountId', authMiddleware.authMiddleware, accountController.getAccountBalanceController);

// POST /api/accounts/deposit – Self-service deposit (no system user required)
router.post('/deposit', authMiddleware.authMiddleware, accountController.depositController);

// GET /api/accounts/lookup/:accountNumber – Look up account by account number (public info)
router.get('/lookup/:accountNumber', authMiddleware.authMiddleware, accountController.getAccountByNumberController);

// GET /api/accounts/statement/:accountId – Mini-statement (last 10 transactions)
router.get('/statement/:accountId', authMiddleware.authMiddleware, accountController.getMiniStatementController);

module.exports = router;