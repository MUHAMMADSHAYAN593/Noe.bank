const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    fromAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        default: null,  // null for DEPOSIT type
        index: true
    },
    toAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: [true, 'To account reference is required'],
        index: true
    },
    type: {
        type: String,
        enum: {
            values: ['TRANSFER', 'DEPOSIT', 'BILL_PAYMENT', 'MOBILE_TOPUP'],
            message: 'Invalid transaction type'
        },
        required: [true, 'Transaction type is required']
    },
    status: {
        type: String,
        enum: {
            values: ['PENDING', 'COMPLETED', 'FAILED', 'REVERSED'],
            message: 'Status must be either PENDING, COMPLETED, FAILED, or REVERSED',
        },
        default: 'PENDING'
    },
    amount: {
        type: Number,
        required: [true, 'Amount is required'],
        min: [1, 'Amount must be at least 1']
    },
    description: {
        type: String,
        trim: true,
        default: ''
    },
    idempotencyKey: {
        type: String,
        required: [true, 'Idempotency key is required'],
        unique: true,
        index: true
    }
}, { timestamps: true });

const TransactionModel = mongoose.model('Transaction', transactionSchema);

module.exports = TransactionModel;