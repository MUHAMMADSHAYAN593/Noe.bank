const { Router } = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const adminController = require('../controllers/admin.controller');

const adminRoutes = Router();

// All routes below require admin role
adminRoutes.use(authMiddleware.adminMiddleware);

// GET /api/admin/stats – Dashboard overview stats
adminRoutes.get('/stats', adminController.getStatsController);

// GET /api/admin/users – Paginated list of all users
adminRoutes.get('/users', adminController.getAllUsersController);

// GET /api/admin/users/:userId – Single user detail with transactions
adminRoutes.get('/users/:userId', adminController.getUserDetailController);

// GET /api/admin/transactions – All transactions (filterable)
adminRoutes.get('/transactions', adminController.getAllTransactionsController);

// GET /api/admin/cards/pending – Pending card applications
adminRoutes.get('/cards/pending', adminController.getPendingCardsController);

// PATCH /api/admin/cards/:cardId/approve – Approve a card
adminRoutes.patch('/cards/:cardId/approve', adminController.approveCardController);

// PATCH /api/admin/cards/:cardId/reject – Reject a card
adminRoutes.patch('/cards/:cardId/reject', adminController.rejectCardController);

module.exports = adminRoutes;
