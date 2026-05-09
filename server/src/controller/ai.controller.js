const { OK } = require('../core/success.response');
const { BadRequestError } = require('../core/error.response');
const AIService = require('../services/ai.service');

class AIController {
    async chat(req, res) {
        const { messages } = req.body;
        if (!messages || !Array.isArray(messages) || messages.length === 0) {
            throw new BadRequestError('Thiếu nội dung tin nhắn');
        }
        // userId optional — anonymous users get no history context
        const userId = req.user?.id || null;
        const reply = await AIService.chat(userId, messages);
        new OK({ message: 'success', metadata: { reply } }).send(res);
    }
}

module.exports = new AIController();
