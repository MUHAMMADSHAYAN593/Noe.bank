const userModel = require('../models/user.model');
const BlackListModel = require('../models/Black.list.model');
const jwt = require('jsonwebtoken');

/**
 * authMiddleware – verifies JWT and attaches user to req.user
 */
async function authMiddleware(req, res, next) {
    const token = (req.cookies && req.cookies.JWT_TOKEN) || (req.headers.authorization && req.headers.authorization.split(' ')[1]);
    if (!token) return res.status(401).json({ message: 'Authentication token is missing' });

    const isBlacklisted = await BlackListModel.findOne({ token });
    if (isBlacklisted) return res.status(401).json({ message: 'Unauthorized: Token is blacklisted' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
        const userId = decoded.id || decoded.userId || decoded.sub;
        const user = await userModel.findById(userId);
        if (!user) return res.status(401).json({ message: 'Invalid token' });
        req.user = user;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid token', error: err.message });
    }
}

/**
 * adminMiddleware – verifies JWT and checks role === 'admin'
 */
async function adminMiddleware(req, res, next) {
    const token = (req.cookies && req.cookies.JWT_TOKEN) || (req.headers.authorization && req.headers.authorization.split(' ')[1]);
    if (!token) return res.status(401).json({ message: 'Authentication token is missing' });

    const isBlacklisted = await BlackListModel.findOne({ token });
    if (isBlacklisted) return res.status(401).json({ message: 'Unauthorized: Token is blacklisted' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
        const userId = decoded.id || decoded.userId || decoded.sub;
        const user = await userModel.findById(userId).select('+role');
        if (!user) return res.status(401).json({ message: 'Invalid token' });
        if (user.role !== 'admin') return res.status(403).json({ message: 'Forbidden: Admin access required' });
        req.user = user;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid token', error: err.message });
    }
}

module.exports = { authMiddleware, adminMiddleware };