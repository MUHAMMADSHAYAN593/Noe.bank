const mongoose = require('mongoose');

const cardSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User reference is required'],
        index: true
    },
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: [true, 'Account reference is required'],
        index: true
    },
    cardType: {
        type: String,
        enum: {
            values: ['DEBIT', 'CREDIT'],
            message: 'Card type must be DEBIT or CREDIT'
        },
        required: [true, 'Card type is required']
    },
    status: {
        type: String,
        enum: {
            values: ['PENDING', 'APPROVED', 'REJECTED', 'ACTIVE', 'BLOCKED'],
            message: 'Invalid card status'
        },
        default: 'PENDING'
    },
    cardNumber: {
        type: String,
        default: null,
        select: false  // only returned when explicitly selected
    },
    expiryDate: {
        type: Date,
        default: null
    }
}, { timestamps: true });

const CardModel = mongoose.model('Card', cardSchema);

module.exports = CardModel;
