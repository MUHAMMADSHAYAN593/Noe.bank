const CardModel = require('../models/card.model');
const accountModel = require('../models/account.model');

/**
 * POST /api/cards/apply
 * Apply for a debit or credit card
 * Body: { accountId, cardType }
 */
async function applyForCardController(req, res) {
    try {
        const { accountId, cardType } = req.body;
        if (!accountId || !cardType) {
            return res.status(400).json({ message: 'accountId and cardType are required' });
        }
        if (!['DEBIT', 'CREDIT'].includes(cardType)) {
            return res.status(400).json({ message: 'cardType must be DEBIT or CREDIT' });
        }

        const account = await accountModel.findOne({ _id: accountId, user: req.user._id });
        if (!account) return res.status(404).json({ message: 'Account not found or does not belong to you' });
        if (account.status !== 'ACTIVE') return res.status(400).json({ message: 'Account must be active to apply for a card' });

        // Prevent duplicate pending applications for same account + type
        const existing = await CardModel.findOne({ account: accountId, cardType, status: { $in: ['PENDING', 'APPROVED', 'ACTIVE'] } });
        if (existing) {
            return res.status(409).json({ message: `You already have a ${cardType} card in status: ${existing.status}` });
        }

        const card = await CardModel.create({
            user: req.user._id,
            account: account._id,
            cardType,
            status: 'PENDING'
        });

        return res.status(201).json({
            message: 'Card application submitted successfully. Awaiting admin approval.',
            card: {
                id: card._id,
                cardType: card.cardType,
                status: card.status,
                accountNumber: account.accountNumber,
                appliedAt: card.createdAt
            }
        });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

/**
 * GET /api/cards
 * Get all cards for the logged-in user
 */
async function getMyCardsController(req, res) {
    try {
        const cards = await CardModel.find({ user: req.user._id }).populate('account', 'accountNumber accountType');
        return res.status(200).json({
            cards: cards.map(c => ({
                id: c._id,
                cardType: c.cardType,
                status: c.status,
                expiryDate: c.expiryDate,
                accountNumber: c.account?.accountNumber,
                accountType: c.account?.accountType,
                appliedAt: c.createdAt
            }))
        });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

module.exports = { applyForCardController, getMyCardsController };
