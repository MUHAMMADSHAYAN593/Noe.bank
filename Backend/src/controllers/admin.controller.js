const userModel = require('../models/user.model');
const accountModel = require('../models/account.model');
const TransactionModel = require('../models/transactions.model');
const CardModel = require('../models/card.model');

/**
 * GET /api/admin/users
 * Paginated list of all users with their accounts
 * Query: ?page=1&limit=20&search=email
 */
async function getAllUsersController(req, res) {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const filter = {};
        if (req.query.search) {
            filter.$or = [
                { name: { $regex: req.query.search, $options: 'i' } },
                { email: { $regex: req.query.search, $options: 'i' } }
            ];
        }

        const total = await userModel.countDocuments(filter);
        const users = await userModel.find(filter).select('-__v').skip(skip).limit(limit).sort({ createdAt: -1 });

        const usersWithAccounts = await Promise.all(
            users.map(async (u) => {
                const accounts = await accountModel.find({ user: u._id });
                const accountsWithBalance = await Promise.all(
                    accounts.map(async (a) => ({
                        id: a._id,
                        accountNumber: a.accountNumber,
                        accountType: a.accountType,
                        status: a.status,
                        balance: await a.getBalance(),
                        currency: a.currency
                    }))
                );
                return { id: u._id, name: u.name, email: u.email, createdAt: u.createdAt, accounts: accountsWithBalance };
            })
        );

        return res.status(200).json({ total, page, limit, users: usersWithAccounts });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

/**
 * GET /api/admin/users/:userId
 * Single user detail with accounts and recent transactions
 */
async function getUserDetailController(req, res) {
    try {
        const user = await userModel.findById(req.params.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const accounts = await accountModel.find({ user: user._id });
        const accountsWithBalance = await Promise.all(
            accounts.map(async (a) => ({
                id: a._id,
                accountNumber: a.accountNumber,
                accountType: a.accountType,
                status: a.status,
                balance: await a.getBalance(),
                currency: a.currency
            }))
        );

        const accountIds = accounts.map(a => a._id);
        const transactions = await TransactionModel
            .find({ $or: [{ fromAccount: { $in: accountIds } }, { toAccount: { $in: accountIds } }] })
            .sort({ createdAt: -1 })
            .limit(20)
            .populate('fromAccount', 'accountNumber')
            .populate('toAccount', 'accountNumber');

        return res.status(200).json({
            user: { id: user._id, name: user.name, email: user.email, createdAt: user.createdAt },
            accounts: accountsWithBalance,
            recentTransactions: transactions
        });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

/**
 * GET /api/admin/transactions
 * All transactions with optional filters
 * Query: ?page=1&limit=20&type=TRANSFER&status=COMPLETED
 */
async function getAllTransactionsController(req, res) {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const filter = {};
        if (req.query.type) filter.type = req.query.type;
        if (req.query.status) filter.status = req.query.status;

        const total = await TransactionModel.countDocuments(filter);
        const transactions = await TransactionModel
            .find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate('fromAccount', 'accountNumber')
            .populate('toAccount', 'accountNumber');

        return res.status(200).json({ total, page, limit, transactions });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

/**
 * GET /api/admin/cards/pending
 * All card applications with PENDING status
 */
async function getPendingCardsController(req, res) {
    try {
        const cards = await CardModel.find({ status: 'PENDING' })
            .populate('user', 'name email')
            .populate('account', 'accountNumber accountType')
            .sort({ createdAt: -1 });

        return res.status(200).json({ total: cards.length, cards });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

/**
 * PATCH /api/admin/cards/:cardId/approve
 * Approve a card application – generates card number and expiry
 */
async function approveCardController(req, res) {
    try {
        const card = await CardModel.findById(req.params.cardId);
        if (!card) return res.status(404).json({ message: 'Card not found' });
        if (card.status !== 'PENDING') return res.status(400).json({ message: `Card is already ${card.status}` });

        // Generate a 16-digit card number
        const cardNumber = Array.from({ length: 4 }, () =>
            Math.floor(1000 + Math.random() * 9000).toString()
        ).join(' ');

        const expiryDate = new Date();
        expiryDate.setFullYear(expiryDate.getFullYear() + 5);

        card.status = 'APPROVED';
        card.cardNumber = cardNumber;
        card.expiryDate = expiryDate;
        await card.save();

        return res.status(200).json({
            message: 'Card approved successfully',
            card: {
                id: card._id,
                cardType: card.cardType,
                status: card.status,
                cardNumber: card.cardNumber,
                expiryDate: card.expiryDate
            }
        });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

/**
 * PATCH /api/admin/cards/:cardId/reject
 * Reject a card application
 */
async function rejectCardController(req, res) {
    try {
        const card = await CardModel.findById(req.params.cardId);
        if (!card) return res.status(404).json({ message: 'Card not found' });
        if (card.status !== 'PENDING') return res.status(400).json({ message: `Card is already ${card.status}` });

        card.status = 'REJECTED';
        await card.save();

        return res.status(200).json({ message: 'Card rejected', card: { id: card._id, cardType: card.cardType, status: card.status } });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

/**
 * GET /api/admin/stats
 * Dashboard overview stats
 */
async function getStatsController(req, res) {
    try {
        const [totalUsers, totalTransactions, pendingCards, totalAccounts] = await Promise.all([
            userModel.countDocuments(),
            TransactionModel.countDocuments(),
            CardModel.countDocuments({ status: 'PENDING' }),
            accountModel.countDocuments()
        ]);

        return res.status(200).json({ totalUsers, totalAccounts, totalTransactions, pendingCards });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

module.exports = {
    getAllUsersController,
    getUserDetailController,
    getAllTransactionsController,
    getPendingCardsController,
    approveCardController,
    rejectCardController,
    getStatsController
};
