const { OK, Created } = require('../core/success.response');
const ContactService = require('../services/contact.service');

class ContactController {
    async create(req, res) {
        const data = await ContactService.create(req.body);
        new Created({ message: 'Gửi tin nhắn thành công', metadata: data }).send(res);
    }

    async getAll(req, res) {
        const data = await ContactService.getAll(req.query);
        new OK({ message: 'OK', metadata: data }).send(res);
    }

    async updateStatus(req, res) {
        const { id } = req.params;
        const { status, adminNote } = req.body;
        const data = await ContactService.updateStatus(id, status, adminNote);
        new OK({ message: 'Cập nhật thành công', metadata: data }).send(res);
    }

    async deleteContact(req, res) {
        const data = await ContactService.deleteContact(req.params.id);
        new OK({ message: 'Đã xóa', metadata: data }).send(res);
    }
}

module.exports = new ContactController();
