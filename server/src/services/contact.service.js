const Contact = require('../models/contact.model');
const { BadRequestError, NotFoundError } = require('../core/error.response');

class ContactService {
    async create({ name, email, phone, subject, message }) {
        if (!name || !email || !subject || !message) {
            throw new BadRequestError('Vui lòng điền đầy đủ thông tin');
        }
        const contact = await Contact.create({ name, email, phone, subject, message });
        return contact;
    }

    async getAll(filters = {}) {
        const query = {};
        if (filters.status && filters.status !== 'all') query.status = filters.status;
        const contacts = await Contact.find(query).sort({ createdAt: -1 }).lean();
        if (filters.search) {
            const q = filters.search.toLowerCase();
            return contacts.filter(c =>
                (c.name || '').toLowerCase().includes(q) ||
                (c.email || '').toLowerCase().includes(q) ||
                (c.subject || '').toLowerCase().includes(q)
            );
        }
        return contacts;
    }

    async updateStatus(id, status, adminNote) {
        const validStatuses = ['new', 'seen', 'replied'];
        if (!validStatuses.includes(status)) throw new BadRequestError('Trạng thái không hợp lệ');
        const contact = await Contact.findById(id);
        if (!contact) throw new NotFoundError('Không tìm thấy tin nhắn');
        contact.status = status;
        if (adminNote !== undefined) contact.adminNote = adminNote;
        await contact.save();
        return contact;
    }

    async deleteContact(id) {
        const contact = await Contact.findByIdAndDelete(id);
        if (!contact) throw new NotFoundError('Không tìm thấy tin nhắn');
        return contact;
    }
}

module.exports = new ContactService();
