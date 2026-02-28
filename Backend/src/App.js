const express = require('express');
const cookieParser = require('cookie-parser');

const app = express();
app.use(express.json());
app.use(cookieParser());

/**
 * Routes
 */
const authRouter = require('./routes/auth.route');
const accountRouter = require('./routes/accounts.routes');
const transactionRouter = require('./routes/transection.routes');
const cardRouter = require('./routes/card.routes');
const adminRouter = require('./routes/admin.routes');

/**
 * Mount Routes
 */
app.use('/api/auth', authRouter);
app.use('/api/accounts', accountRouter);
app.use('/api/transactions', transactionRouter);
app.use('/api/cards', cardRouter);
app.use('/api/admin', adminRouter);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

module.exports = app;