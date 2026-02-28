const mongoose = require('mongoose');
const ledgerModel = require('./ledger.model');
const CounterModel = require('./counter.model');

const accountSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User reference is required'],
        index: true
    },
    accountNumber: {
        type: String,
        unique: true,
        index: true
    },
    accountType: {
        type: String,
        enum: {
            values: ['SAVINGS', 'CURRENT'],
            message: 'Account type must be SAVINGS or CURRENT'
        },
        default: 'SAVINGS'
    },
    status: {
        type: String,
        enum: {
            values: ['ACTIVE', 'FROZEN', 'CLOSED'],
            message: 'Status must be either ACTIVE, FROZEN, or CLOSED',
        },
        default: 'ACTIVE'
    },
    currency: {
        type: String,
        required: [true, 'Currency is required'],
        default: 'PKR'
    },
}, { timestamps: true });

accountSchema.index({ user: 1, status: 1 });

// Auto-generate account number before saving if not set
accountSchema.pre('save', async function () {
    if (!this.isNew || this.accountNumber) return;
    const counter = await CounterModel.findOneAndUpdate(
        { name: 'accountNumber' },
        { $inc: { value: 1 } },
        { returnDocument: 'after', upsert: true }
    );
    // Format as 10-digit zero-padded number e.g. 0000000001
    this.accountNumber = String(counter.value).padStart(10, '0');
});

accountSchema.methods.getBalance = async function () {
    const balance = await ledgerModel.aggregate([
        { $match: { account: this._id } },
        {
            $group: {
                _id: null,
                totalDebit: {
                    $sum: {
                        $cond: [{ $eq: ['$type', 'DEBIT'] }, '$amount', 0]
                    }
                },
                totalCredit: {
                    $sum: {
                        $cond: [{ $eq: ['$type', 'CREDIT'] }, '$amount', 0]
                    }
                }
            }
        },
        {
            $project: {
                balance: { $subtract: ['$totalCredit', '$totalDebit'] }
            }
        }
    ]);
    if (balance.length === 0) return 0;
    return balance[0].balance;
};

const accountModel = mongoose.model('Account', accountSchema);

module.exports = accountModel;
