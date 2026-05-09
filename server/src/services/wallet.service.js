const Transaction = require('../models/transaction.model');
const User = require('../models/users.model');
const { BadRequestError, NotFoundError } = require('../core/error.response');

class WalletService {
    async getMyTransactions(userId) {
        const user = await User.findById(userId);
        if (!user) throw new NotFoundError('Không tìm thấy người dùng');

        const transactions = await Transaction.find({ user: userId })
            .populate('booking', 'startDate endDate totalPrice')
            .sort({ createdAt: -1 });

        return {
            balance: user.balance || 0,
            walletCredit: user.walletCredit || 0,  // Tiền hoàn cọc — chỉ dùng đặt xe
            transactions,
        };
    }

    async requestWithdrawal(userId, data) {
        const { amount, bankInfo } = data;
        if (!amount || amount <= 0) throw new BadRequestError('Số tiền rút không hợp lệ');
        if (!bankInfo) throw new BadRequestError('Vui lòng cung cấp thông tin ngân hàng');

        const user = await User.findById(userId);
        if (!user) throw new NotFoundError('Không tìm thấy người dùng');

        if ((user.balance || 0) < amount) {
            throw new BadRequestError('Số dư không đủ để thực hiện giao dịch');
        }

        // Deduct balance immediately
        await User.findByIdAndUpdate(userId, {
            $inc: { balance: -amount },
        });

        // Create pending withdrawal transaction
        const transaction = await Transaction.create({
            user: userId,
            amount: amount,
            type: 'withdrawal',
            status: 'pending',
            bankInfo: bankInfo,
        });

        return transaction;
    }

    async getAdminWithdrawals() {
        return await Transaction.find({ type: 'withdrawal' })
            .populate('user', 'fullName email phone')
            .sort({ createdAt: -1 });
    }

    async approveWithdrawal(transactionId) {
        const transaction = await Transaction.findById(transactionId);
        if (!transaction) throw new NotFoundError('Không tìm thấy giao dịch');
        if (transaction.type !== 'withdrawal' || transaction.status !== 'pending') {
            throw new BadRequestError('Giao dịch không hợp lệ hoặc đã được xử lý');
        }

        transaction.status = 'completed';
        await transaction.save();
        return transaction;
    }

    async rejectWithdrawal(transactionId, note) {
        const transaction = await Transaction.findById(transactionId);
        if (!transaction) throw new NotFoundError('Không tìm thấy giao dịch');
        if (transaction.type !== 'withdrawal' || transaction.status !== 'pending') {
            throw new BadRequestError('Giao dịch không hợp lệ hoặc đã được xử lý');
        }

        // Refund the amount back to user
        await User.findByIdAndUpdate(transaction.user, {
            $inc: { balance: transaction.amount },
        });

        transaction.status = 'rejected';
        transaction.note = note || 'Bị từ chối bởi Admin';
        await transaction.save();
        return transaction;
    }
}

module.exports = new WalletService();
