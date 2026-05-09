const Groq = require('groq-sdk');
const vehicleModel = require('../models/vehicle.model');
const bookingModel = require('../models/booking.model');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPT = `Bạn là trợ lý AI chuyên gợi ý xe phù hợp trên nền tảng thuê xe Việt Nam.
Nhiệm vụ của bạn:
1. Hiểu nhu cầu của người dùng (số người, chuyến đi, ngân sách, sở thích).
2. Dựa vào danh sách xe và lịch sử đặt xe của họ để gợi ý chính xác.
3. Trả lời thân thiện, ngắn gọn, bằng tiếng Việt.
4. Khi gợi ý xe, luôn trích dẫn rõ: tên xe, loại, số chỗ, giá/ngày (dạng "{tên xe}" — {số chỗ} chỗ, {loại}, {giá}đ/ngày).
5. KHÔNG bịa đặt xe nào không có trong danh sách được cung cấp.
6. Nếu không có xe phù hợp, hãy giải thích và hỏi thêm tùy chọn khác.`;

/**
 * Build a compact vehicle catalogue string for the prompt context.
 */
async function buildVehicleCatalogue() {
    const vehicles = await vehicleModel
        .find({ status: 'available' })
        .select('name brand type seat transmission fuel pricePerDay discount features location rating')
        .limit(60)
        .lean();

    return vehicles
        .map((v) => {
            const price = v.discount > 0
                ? Math.round(v.pricePerDay * (1 - v.discount / 100))
                : v.pricePerDay;
            const extras = v.features?.slice(0, 4).join(', ') || '';
            return `- "${v.name}" (${v.brand}): ${v.type}, ${v.seat} chỗ, ${v.transmission === 'automatic' ? 'số tự động' : 'số sàn'}, ${v.fuel === 'dien' ? 'điện' : v.fuel === 'hybrid' ? 'hybrid' : 'xăng'}, ${price.toLocaleString('vi-VN')}đ/ngày, ${v.location}${extras ? ', tiện ích: ' + extras : ''}${v.rating > 0 ? ', ' + v.rating.toFixed(1) + '⭐' : ''}`;
        })
        .join('\n');
}

/**
 * Build user behaviour summary from booking history.
 */
async function buildUserContext(userId) {
    if (!userId) return '';

    const bookings = await bookingModel
        .find({ user: userId })
        .populate('vehicle', 'name type seat pricePerDay')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();

    if (bookings.length === 0) return 'Người dùng chưa có lịch sử đặt xe.';

    const lines = bookings.map((b) => {
        const v = b.vehicle;
        if (!v) return null;
        return `- Đã thuê "${v.name}" (${v.type}, ${v.seat} chỗ, ${v.pricePerDay?.toLocaleString('vi-VN')}đ/ngày)`;
    }).filter(Boolean);

    return `Lịch sử thuê xe của khách:\n${lines.join('\n')}`;
}

class AIService {
    /**
     * Chat with conversation history support.
     * @param {string} userId
     * @param {Array} messages  - [{role: 'user'|'assistant', content: string}]
     * @returns {string} assistant reply
     */
    async chat(userId, messages) {
        const [catalogue, userCtx] = await Promise.all([
            buildVehicleCatalogue(),
            buildUserContext(userId),
        ]);

        const systemContent = [
            SYSTEM_PROMPT,
            '',
            '=== DANH SÁCH XE ĐANG CÓ SẮN ===',
            catalogue,
            '',
            '=== THÔNG TIN KHÁCH HÀNG ===',
            userCtx,
        ].join('\n');

        const completion = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [
                { role: 'system', content: systemContent },
                ...messages,
            ],
            max_tokens: 1024,
            temperature: 0.7,
        });

        return completion.choices[0]?.message?.content || 'Xin lỗi, không thể trả lời lúc này.';
    }
}

module.exports = new AIService();
