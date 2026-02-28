const TransactionModel = require('../models/transactions.model');
const ledgerModel = require('../models/ledger.model');
const accountModel = require('../models/account.model');
const mongoose = require('mongoose');

/**
 * POST /api/transactions/
 * Transfer money to another account by account number
 * Body: { fromAccountId, toAccountNumber, amount, idempotencyKey }
 */
async function createTransactionController(req, res) {
    try {
        const { fromAccountId, toAccountNumber, amount, idempotencyKey } = req.body;
        if (!fromAccountId || !toAccountNumber || !amount || !idempotencyKey) {
            return res.status(400).json({ message: 'fromAccountId, toAccountNumber, amount, and idempotencyKey are required' });
        }
        if (amount <= 0) return res.status(400).json({ message: 'Amount must be greater than 0' });

        // Verify sender's account belongs to logged-in user
        const fromAccount = await accountModel.findOne({ _id: fromAccountId, user: req.user._id });
        if (!fromAccount) return res.status(404).json({ message: 'Sender account not found or does not belong to you' });

        // Find receiver by account number
        const toAccount = await accountModel.findOne({ accountNumber: toAccountNumber });
        if (!toAccount) return res.status(404).json({ message: 'Recipient account not found' });

        if (fromAccount._id.equals(toAccount._id)) {
            return res.status(400).json({ message: 'Cannot transfer to the same account' });
        }

        if (fromAccount.status !== 'ACTIVE' || toAccount.status !== 'ACTIVE') {
            return res.status(400).json({ message: 'Both accounts must be active' });
        }

        // Idempotency
        const existing = await TransactionModel.findOne({ idempotencyKey });
        if (existing) {
            if (existing.status === 'COMPLETED') return res.status(409).json({ message: 'Transaction already completed', transaction: existing });
            return res.status(409).json({ message: `Transaction is ${existing.status.toLowerCase()}` });
        }

        // Balance check
        const balance = await fromAccount.getBalance();
        if (balance < amount) {
            return res.status(400).json({ message: `Insufficient funds. Balance: ${balance} PKR, Required: ${amount} PKR` });
        }

        const transaction = await TransactionModel.create({
            fromAccount: fromAccount._id,
            toAccount: toAccount._id,
            type: 'TRANSFER',
            amount,
            status: 'PENDING',
            idempotencyKey,
            description: `Transfer to account ${toAccountNumber}`
        });

        await ledgerModel.create([
            { account: fromAccount._id, amount, transection: transaction._id, type: 'DEBIT' },
            { account: toAccount._id, amount, transection: transaction._id, type: 'CREDIT' }
        ]);

        transaction.status = 'COMPLETED';
        await transaction.save();

        const newBalance = await fromAccount.getBalance();
        return res.status(201).json({
            message: 'Transfer successful',
            transaction: { id: transaction._id, amount, type: 'TRANSFER', status: 'COMPLETED' },
            newBalance
        });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

/**
 * POST /api/transactions/bill-pay
 * Pay a utility bill (electricity, gas, internet, etc.)
 * Body: { accountId, billerName, referenceNumber, amount, idempotencyKey }
 */
async function payBillController(req, res) {
    try {
        const { accountId, billerName, referenceNumber, amount, idempotencyKey } = req.body;
        if (!accountId || !billerName || !referenceNumber || !amount || !idempotencyKey) {
            return res.status(400).json({ message: 'accountId, billerName, referenceNumber, amount, and idempotencyKey are required' });
        }
        if (amount <= 0) return res.status(400).json({ message: 'Amount must be greater than 0' });

        const account = await accountModel.findOne({ _id: accountId, user: req.user._id });
        if (!account) return res.status(404).json({ message: 'Account not found or does not belong to you' });
        if (account.status !== 'ACTIVE') return res.status(400).json({ message: 'Account is not active' });

        const existing = await TransactionModel.findOne({ idempotencyKey });
        if (existing) {
            if (existing.status === 'COMPLETED') return res.status(409).json({ message: 'Transaction already completed', transaction: existing });
            return res.status(409).json({ message: `Transaction is ${existing.status.toLowerCase()}` });
        }

        const balance = await account.getBalance();
        if (balance < amount) {
            return res.status(400).json({ message: `Insufficient funds. Balance: ${balance} PKR, Required: ${amount} PKR` });
        }

        const description = `Bill payment - ${billerName} | Ref: ${referenceNumber}`;
        const transaction = await TransactionModel.create({
            fromAccount: account._id,
            toAccount: account._id,  // debit from user's own account, no real "to" account
            type: 'BILL_PAYMENT',
            amount,
            status: 'PENDING',
            idempotencyKey,
            description
        });

        await ledgerModel.create({
            account: account._id,
            amount,
            transection: transaction._id,
            type: 'DEBIT'
        });

        transaction.status = 'COMPLETED';
        await transaction.save();

        const newBalance = await account.getBalance();
        return res.status(201).json({
            message: 'Bill payment successful',
            transaction: { id: transaction._id, amount, type: 'BILL_PAYMENT', description, status: 'COMPLETED' },
            newBalance
        });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

/**
 * POST /api/transactions/mobile-topup
 * Mobile balance top-up
 * Body: { accountId, mobileNumber, network, amount, idempotencyKey }
 */
async function mobileTopupController(req, res) {
    try {
        const { accountId, mobileNumber, network, amount, idempotencyKey } = req.body;
        if (!accountId || !mobileNumber || !network || !amount || !idempotencyKey) {
            return res.status(400).json({ message: 'accountId, mobileNumber, network, amount, and idempotencyKey are required' });
        }
        if (amount <= 0) return res.status(400).json({ message: 'Amount must be greater than 0' });

        const account = await accountModel.findOne({ _id: accountId, user: req.user._id });
        if (!account) return res.status(404).json({ message: 'Account not found or does not belong to you' });
        if (account.status !== 'ACTIVE') return res.status(400).json({ message: 'Account is not active' });

        const existing = await TransactionModel.findOne({ idempotencyKey });
        if (existing) {
            if (existing.status === 'COMPLETED') return res.status(409).json({ message: 'Transaction already completed', transaction: existing });
            return res.status(409).json({ message: `Transaction is ${existing.status.toLowerCase()}` });
        }

        const balance = await account.getBalance();
        if (balance < amount) {
            return res.status(400).json({ message: `Insufficient funds. Balance: ${balance} PKR, Required: ${amount} PKR` });
        }

        const description = `Mobile top-up - ${network} | Number: ${mobileNumber}`;
        const transaction = await TransactionModel.create({
            fromAccount: account._id,
            toAccount: account._id,
            type: 'MOBILE_TOPUP',
            amount,
            status: 'PENDING',
            idempotencyKey,
            description
        });

        await ledgerModel.create({
            account: account._id,
            amount,
            transection: transaction._id,
            type: 'DEBIT'
        });

        transaction.status = 'COMPLETED';
        await transaction.save();

        const newBalance = await account.getBalance();
        return res.status(201).json({
            message: 'Mobile top-up successful',
            transaction: { id: transaction._id, amount, type: 'MOBILE_TOPUP', description, status: 'COMPLETED' },
            newBalance
        });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

/**
 * GET /api/transactions/history/:accountId
 * Full transaction history for a user's account (with pagination)
 * Query params: ?page=1&limit=20&type=TRANSFER
 */
async function getTransactionHistoryController(req, res) {
    try {
        const account = await accountModel.findOne({ _id: req.params.accountId, user: req.user._id });
        if (!account) return res.status(404).json({ message: 'Account not found' });

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const filter = {
            $or: [{ fromAccount: account._id }, { toAccount: account._id }]
        };
        if (req.query.type) filter.type = req.query.type;

        const total = await TransactionModel.countDocuments(filter);
        const transactions = await TransactionModel
            .find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate('fromAccount', 'accountNumber')
            .populate('toAccount', 'accountNumber');

        return res.status(200).json({
            total, page, limit,
            transactions
        });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

module.exports = {
    createTransactionController,
    payBillController,
    mobileTopupController,
    getTransactionHistoryController
};
