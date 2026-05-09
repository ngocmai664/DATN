const { OK, Created } = require('../core/success.response');
const VoucherService = require('../services/voucher.service');

class VoucherController {
    async create(req, res) {
        const data = await VoucherService.create(req.body);
        new Created({ message: 'Tạo voucher thành công', metadata: data }).send(res);
    }
    async getAll(req, res) {
        const data = await VoucherService.getAll();
        new OK({ message: 'OK', metadata: data }).send(res);
    }
    async update(req, res) {
        const data = await VoucherService.update(req.params.id, req.body);
        new OK({ message: 'Cập nhật thành công', metadata: data }).send(res);
    }
    async deleteVoucher(req, res) {
        const data = await VoucherService.deleteVoucher(req.params.id);
        new OK({ message: 'Đã xóa', metadata: data }).send(res);
    }
    async validate(req, res) {
        const { code, orderTotal } = req.body;
        const data = await VoucherService.validate(code, Number(orderTotal));
        new OK({ message: 'Mã hợp lệ', metadata: data }).send(res);
    }
    async getActive(req, res) {
        const data = await VoucherService.getActiveVouchers();
        new OK({ message: 'OK', metadata: data }).send(res);
    }
}

module.exports = new VoucherController();
