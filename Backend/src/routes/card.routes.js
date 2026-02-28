const { Router } = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const cardController = require('../controllers/card.controller');

const cardRoutes = Router();

// POST /api/cards/apply – Apply for a debit or credit card
cardRoutes.post('/apply', authMiddleware.authMiddleware, cardController.applyForCardController);

// GET /api/cards – Get all my cards
cardRoutes.get('/', authMiddleware.authMiddleware, cardController.getMyCardsController);

module.exports = cardRoutes;
