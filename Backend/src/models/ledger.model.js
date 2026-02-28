const mongoose = require('mongoose');

const ledgerSchema = new mongoose.Schema({
    account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true , index: true , immutable: true},
    amount: { type: Number, required: true  , immutable: true},
    transection: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Transaction',
        required: [true, 'Transaction reference is required'],
        index: true,
        immutable: true
    },
    type: { type: String, enum: ['DEBIT', 'CREDIT'], required: [true, 'Transaction Type is required'] , immutable: true},
    date: { type: Date, default: Date.now , immutable: true}
});

function preventledgermodification(next) {
    next(new Error('Ledger entries cannot be modified or deleted'));
}

ledgerSchema.pre('findOneAndUpdate', preventledgermodification);
ledgerSchema.pre('findOneAndDelete', preventledgermodification);
ledgerSchema.pre('updateOne', preventledgermodification);
ledgerSchema.pre('deleteOne', preventledgermodification);
ledgerSchema.pre('deleteMany', preventledgermodification);
ledgerSchema.pre('updateMany', preventledgermodification);
ledgerSchema.pre('findOneAndReplace', preventledgermodification);
ledgerSchema.pre('remove', preventledgermodification);


const ledgerModel = mongoose.model('Ledger', ledgerSchema);

module.exports = ledgerModel;

