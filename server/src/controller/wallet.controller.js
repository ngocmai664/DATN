const WalletService = require('../services/wallet.service');
const { OK } = require('../core/success.response');

class WalletController {
    async getMyTransactions(req, res) {
        const userId = req.user.id;
        const data = await WalletService.getMyTransactions(userId);
        return new OK({ message: 'Thành công', metadata: data }).send(res);
    }

    async requestWithdrawal(req, res) {
        const userId = req.user.id;
        const { amount, bankInfo } = req.body;
        const data = await WalletService.requestWithdrawal(userId, { amount, bankInfo });
        return new OK({ message: 'Đã gửi yêu cầu rút tiền', metadata: data }).send(res);
    }

    async getAdminWithdrawals(req, res) {
        const data = await WalletService.getAdminWithdrawals();
        return new OK({ message: 'Thành công', metadata: data }).send(res);
    }

    async approveWithdrawal(req, res) {
        const { id } = req.params;
        const data = await WalletService.approveWithdrawal(id);
        return new OK({ message: 'Đã duyệt yêu cầu rút tiền', metadata: data }).send(res);
    }

    async rejectWithdrawal(req, res) {
        const { id } = req.params;
        const { note } = req.body;
        const data = await WalletService.rejectWithdrawal(id, note);
        return new OK({ message: 'Đã từ chối yêu cầu rút tiền', metadata: data }).send(res);
    }
}

module.exports = new WalletController();
