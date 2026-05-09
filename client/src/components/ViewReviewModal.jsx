import { useState, useEffect } from 'react';
import { Modal, Rate, Spin } from 'antd';
import { Star, Calendar } from 'lucide-react';
import dayjs from 'dayjs';
import { apiClient } from '../config/axiosClient';

const RATING_LABELS = { 1: 'Rất tệ', 2: 'Không tốt', 3: 'Bình thường', 4: 'Tốt', 5: 'Xuất sắc' };

const PLACEHOLDER = 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600&auto=format&fit=crop&q=80';

export default function ViewReviewModal({ open, onClose, booking }) {
    const [review, setReview] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!open || !booking?._id) return;
        setLoading(true);
        apiClient
            .get(`/api/reviews/booking/${booking._id}`)
            .then((res) => setReview(res.data.metadata))
            .catch(() => setReview(null))
            .finally(() => setLoading(false));
    }, [open, booking?._id]);

    return (
        <Modal
            open={open}
            onCancel={onClose}
            footer={null}
            title={null}
            width={460}
            centered
            styles={{ content: { borderRadius: 20, padding: 0, overflow: 'hidden' } }}
        >
            {/* Header */}
            <div style={{ background: 'linear-gradient(135deg, #16A34A 0%, #15803D 100%)', padding: '22px 28px' }}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                    <img
                        src={
                            booking?.vehicle?.thumbnail && booking.vehicle.thumbnail !== 'placeholder'
                                ? booking.vehicle.thumbnail
                                : PLACEHOLDER
                        }
                        alt={booking?.vehicle?.name}
                        style={{
                            width: 64,
                            height: 44,
                            objectFit: 'cover',
                            borderRadius: 10,
                            border: '2px solid rgba(255,255,255,0.3)',
                        }}
                    />
                    <div>
                        <div style={{ fontWeight: 800, fontSize: 16, color: '#fff' }}>{booking?.vehicle?.name}</div>
                        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>Đánh giá của bạn</div>
                    </div>
                </div>
            </div>

            {/* Body */}
            <div style={{ padding: '28px 28px 24px' }}>
                {loading ? (
                    <div style={{ textAlign: 'center', padding: 40 }}>
                        <Spin />
                    </div>
                ) : !review ? (
                    <div style={{ textAlign: 'center', color: '#9CA3AF', padding: 32 }}>Không tìm thấy đánh giá.</div>
                ) : (
                    <>
                        {/* Stars */}
                        <div style={{ textAlign: 'center', marginBottom: 20 }}>
                            <Rate
                                disabled
                                value={review.rating}
                                style={{ fontSize: 36 }}
                                character={<Star size={32} />}
                            />
                            <div style={{ marginTop: 8, fontSize: 15, fontWeight: 800, color: '#16A34A' }}>
                                {RATING_LABELS[review.rating]} · {review.rating}/5 sao
                            </div>
                        </div>

                        {/* Comment */}
                        {review.comment && (
                            <div
                                style={{
                                    background: '#F9FAFB',
                                    borderRadius: 12,
                                    padding: '14px 18px',
                                    border: '1px solid #E5E7EB',
                                    color: '#374151',
                                    fontSize: 14,
                                    lineHeight: 1.7,
                                    marginBottom: 16,
                                }}
                            >
                                "{review.comment}"
                            </div>
                        )}

                        {/* Date */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#9CA3AF' }}>
                            <Calendar size={12} />
                            Đã đánh giá vào {dayjs(review.createdAt).format('DD/MM/YYYY HH:mm')}
                        </div>
                    </>
                )}
            </div>
        </Modal>
    );
}
