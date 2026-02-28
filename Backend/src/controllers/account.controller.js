const accountModel = require('../models/account.model');
const TransactionModel = require('../models/transactions.model');
const ledgerModel = require('../models/ledger.model');
const mongoose = require('mongoose');

/**
 * POST /api/accounts
 * Create an additional account for the logged-in user
 */
async function createAccountController(req, res) {
    try {
        const { accountType } = req.body;
        const newAccount = await accountModel.create({
            user: req.user._id,
            accountType: accountType || 'SAVINGS'
        });
        return res.status(201).json({
            message: 'Account created successfully',
            account: {
                id: newAccount._id,
                accountNumber: newAccount.accountNumber,
                accountType: newAccount.accountType,
                currency: newAccount.currency,
                status: newAccount.status
            }
        });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

/**
 * GET /api/accounts
 * Get all accounts for the logged-in user
 */
async function getAccountsController(req, res) {
    try {
        const accounts = await accountModel.find({ user: req.user._id });
        const accountsWithBalance = await Promise.all(
            accounts.map(async (acc) => ({
                id: acc._id,
                accountNumber: acc.accountNumber,
                accountType: acc.accountType,
                currency: acc.currency,
                status: acc.status,
                balance: await acc.getBalance(),
                createdAt: acc.createdAt
            }))
        );
        return res.status(200).json({ accounts: accountsWithBalance });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

/**
 * GET /api/accounts/balance/:accountId
 * Get balance of a specific account (owner only)
 */
async function getAccountBalanceController(req, res) {
    try {
        const account = await accountModel.findOne({ _id: req.params.accountId, user: req.user._id });
        if (!account) return res.status(404).json({ message: 'Account not found' });
        const balance = await account.getBalance();
        return res.status(200).json({ accountNumber: account.accountNumber, balance, currency: account.currency });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

/**
 * POST /api/accounts/deposit
 * Self-service deposit – user deposits into their own account
 * Body: { accountId, amount, idempotencyKey }
 */
async function depositController(req, res) {
    try {
        const { accountId, amount, idempotencyKey } = req.body;
        if (!accountId || !amount || !idempotencyKey) {
            return res.status(400).json({ message: 'accountId, amount and idempotencyKey are required' });
        }
        if (amount <= 0) return res.status(400).json({ message: 'Amount must be greater than 0' });

        // Verify the account belongs to the logged-in user
        const account = await accountModel.findOne({ _id: accountId, user: req.user._id });
        if (!account) return res.status(404).json({ message: 'Account not found or does not belong to you' });
        if (account.status !== 'ACTIVE') return res.status(400).json({ message: 'Account is not active' });

        // Idempotency check
        const existing = await TransactionModel.findOne({ idempotencyKey });
        if (existing) {
            if (existing.status === 'COMPLETED') return res.status(409).json({ message: 'Transaction already completed', transaction: existing });
            return res.status(409).json({ message: `Transaction is ${existing.status.toLowerCase()}` });
        }

        const transaction = await TransactionModel.create({
            fromAccount: null,
            toAccount: account._id,
            type: 'DEPOSIT',
            amount,
            status: 'PENDING',
            idempotencyKey,
            description: `Deposit to account ${account.accountNumber}`
        });

        await ledgerModel.create({
            account: account._id,
            amount,
            transection: transaction._id,
            type: 'CREDIT'
        });

        transaction.status = 'COMPLETED';
        await transaction.save();

        const newBalance = await account.getBalance();
        return res.status(201).json({
            message: 'Deposit successful',
            transaction: { id: transaction._id, amount, type: 'DEPOSIT', status: 'COMPLETED' },
            newBalance
        });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

/**
 * GET /api/accounts/lookup/:accountNumber
 * Look up a public account summary by 10-digit account number
 */
async function getAccountByNumberController(req, res) {
    try {
        const account = await accountModel.findOne({ accountNumber: req.params.accountNumber }).populate('user', 'name');
        if (!account) return res.status(404).json({ message: 'Account not found' });
        return res.status(200).json({
            account: {
                accountNumber: account.accountNumber,
                accountType: account.accountType,
                currency: account.currency,
                status: account.status,
                holderName: account.user ? account.user.name : 'Unknown'
            }
        });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

/**
 * GET /api/accounts/statement/:accountId
 * Mini-statement: last 10 transactions for the user's account
 */
async function getMiniStatementController(req, res) {
    try {
        const account = await accountModel.findOne({ _id: req.params.accountId, user: req.user._id });
        if (!account) return res.status(404).json({ message: 'Account not found' });

        const ledgerEntries = await ledgerModel
            .find({ account: account._id })
            .sort({ date: -1 })
            .limit(10)
            .populate('transection', 'type description amount status createdAt');

        const balance = await account.getBalance();

        return res.status(200).json({
            accountNumber: account.accountNumber,
            balance,
            currency: account.currency,
            statement: ledgerEntries.map(e => ({
                type: e.type,
                amount: e.amount,
                transactionType: e.transection?.type,
                description: e.transection?.description,
                status: e.transection?.status,
                date: e.date
            }))
        });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

module.exports = {
    createAccountController,
    getAccountsController,
    getAccountBalanceController,
    depositController,
    getAccountByNumberController,
    getMiniStatementController
};