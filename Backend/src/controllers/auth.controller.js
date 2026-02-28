const userModel = require('../models/user.model');
const accountModel = require('../models/account.model');
const blackListModel = require('../models/Black.list.model');
const jwt = require('jsonwebtoken');

/**
 * POST /api/auth/register
 */
async function userRegisterController(req, res) {
    const { email, password, name } = req.body;
    try {
        const isUserExist = await userModel.findOne({ email });
        if (isUserExist) {
            return res.status(422).json({ message: 'User already exists', status: 'failed' });
        }

        const newUser = await userModel.create({ email, password, name });

        // Automatically create a bank account — accountNumber is auto-generated in the model
        const newAccount = await accountModel.create({ user: newUser._id });

        const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '7d' });

        res.cookie('JWT_TOKEN', token, { httpOnly: true });
        return res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: newUser._id,
                email: newUser.email,
                name: newUser.name
            },
            account: {
                id: newAccount._id,
                accountNumber: newAccount.accountNumber,
                accountType: newAccount.accountType,
                currency: newAccount.currency
            },
            token
        });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

/**
 * POST /api/auth/login
 */
async function userLoginController(req, res) {
    const { email, password } = req.body;
    try {
        const user = await userModel.findOne({ email }).select('+password');
        if (!user) return res.status(401).json({ message: 'Invalid email or password' });

        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) return res.status(401).json({ message: 'Invalid email or password' });

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '7d' });
        res.cookie('JWT_TOKEN', token, { httpOnly: true });

        // Return account info with login too
        const account = await accountModel.findOne({ user: user._id });

        return res.status(200).json({
            message: 'User logged in successfully',
            user: {
                id: user._id,
                email: user.email,
                name: user.name
            },
            account: account ? {
                id: account._id,
                accountNumber: account.accountNumber,
                accountType: account.accountType,
                currency: account.currency
            } : null,
            token
        });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

/**
 * POST /api/auth/logout
 * Protected
 */
async function userLogoutController(req, res) {
    try {
        const token = req.cookies.JWT_TOKEN || (req.headers.authorization && req.headers.authorization.split(' ')[1]);
        if (!token) return res.status(401).json({ message: 'Unauthorized' });
        await blackListModel.create({ token });
        res.clearCookie('JWT_TOKEN');
        return res.status(200).json({ message: 'User logged out successfully' });
    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

module.exports = { userRegisterController, userLoginController, userLogoutController };