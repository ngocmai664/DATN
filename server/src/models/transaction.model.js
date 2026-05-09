const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const transactionSchema = new Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
        amount: { type: Number, required: true },
        type: { type: String, enum: ['commission', 'withdrawal', 'wallet_payment'], required: true },
        status: { type: String, enum: ['pending', 'completed', 'rejected'], default: 'pending' },
        booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
        bankInfo: { type: String },
        note: { type: String },
    },
    {
        timestamps: true,
    },
);

module.exports = mongoose.model('transaction', transactionSchema);
