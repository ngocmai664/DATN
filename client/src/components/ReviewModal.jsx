import { useState } from 'react';
import { Modal, Rate, Input, Button, message } from 'antd';
import { Star } from 'lucide-react';
import { requestCreateReview } from '../config/ReviewRequest';

const { TextArea } = Input;

const RATING_LABELS = {
    1: 'Rất tệ',
    2: 'Không tốt',
    3: 'Bình thường',
    4: 'Tốt',
    5: 'Xuất sắc',
};

export default function ReviewModal({ open, onClose, booking, onSuccess }) {
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!rating) { message.warning('Vui lòng chọn số sao'); return; }
        try {
            setLoading(true);
            await requestCreateReview({ bookingId: booking._id, rating, comment });
            message.success('Cảm ơn bạn đã đánh giá!');
            setRating(5); setComment('');
            onSuccess?.();
            onClose();
        } catch (err) {
            message.error(err.response?.data?.message || 'Gửi đánh giá thất bại');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            open={open}
            onCancel={onClose}
            footer={null}
            title={null}
            width={480}
            centered
            styles={{ content: { borderRadius: 20, padding: 0, overflow: 'hidden' } }}
        >
            {/* Header */}
            <div style={{ background: 'linear-gradient(135deg, #16A34A 0%, #15803D 100%)', padding: '24px 28px' }}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                    <img
                        src={booking?.vehicle?.thumbnail && booking.vehicle.thumbnail !== 'placeholder'
                            ? booking.vehicle.thumbnail
                            : 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600&auto=format&fit=crop&q=80'}
                        alt={booking?.vehicle?.name}
                        style={{ width: 64, height: 44, objectFit: 'cover', borderRadius: 10, border: '2px solid rgba(255,255,255,0.3)' }}
                    />
                    <div>
                        <div style={{ fontWeight: 800, fontSize: 16, color: '#fff' }}>{booking?.vehicle?.name}</div>
                        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>Đánh giá trải nghiệm thuê xe</div>
                    </div>
                </div>
            </div>

            {/* Body */}
            <div style={{ padding: '28px 28px 24px' }}>
                {/* Star Rating */}
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                    <div style={{ fontSize: 13, color: '#6B7280', fontWeight: 600, marginBottom: 12 }}>Bạn đánh giá như thế nào?</div>
                    <Rate
                        value={rating}
                        onChange={setRating}
                        style={{ fontSize: 40 }}
                        character={<Star size={36} />}
                    />
                    {rating > 0 && (
                        <div style={{ marginTop: 8, fontSize: 14, fontWeight: 700, color: '#16A34A' }}>
                            {RATING_LABELS[rating]}
                        </div>
                    )}
                </div>

                {/* Comment */}
                <div style={{ marginBottom: 20 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 8 }}>
                        Nhận xét của bạn <span style={{ color: '#9CA3AF', fontWeight: 400 }}>(tùy chọn)</span>
                    </div>
                    <TextArea
                        rows={4}
                        value={comment}
                        onChange={e => setComment(e.target.value)}
                        placeholder="Chia sẻ trải nghiệm của bạn về xe, nhà cung cấp, dịch vụ..."
                        style={{ borderRadius: 12, resize: 'none' }}
                        maxLength={500}
                        showCount
                    />
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 12 }}>
                    <Button block onClick={onClose} style={{ borderRadius: 10, height: 44 }}>Để sau</Button>
                    <Button
                        block
                        type="primary"
                        loading={loading}
                        onClick={handleSubmit}
                        style={{ borderRadius: 10, height: 44, background: '#16A34A', fontWeight: 700, border: 'none' }}
                    >
                        Gửi đánh giá
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
