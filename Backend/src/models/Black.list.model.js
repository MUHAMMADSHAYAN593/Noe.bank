const mongoose = require('mongoose');

const blackListSchema = new mongoose.Schema({   
    token: { type: String, required: [true, 'Token is required'], unique: [true, 'Token must be unique'] },
    blacklistedAt: { type: Date, default: Date.now , immutable: true}
    }, { timestamps: true 
});


blackListSchema.index({ createdAt: 1 }, {
    expireAfterSeconds: 60 * 60 * 24 // 24 hours
});

const blackListModel = mongoose.model('BlackList', blackListSchema);

module.exports = blackListModel;