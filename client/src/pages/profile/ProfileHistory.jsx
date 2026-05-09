import { useState, useEffect } from 'react';
import { Button, Spin, Empty, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { Calendar, ChevronRight, XCircle } from 'lucide-react';
import dayjs from 'dayjs';
import { apiClient } from '../../config/axiosClient';
import { requestPayRemainingBooking, requestPayDepositBooking } from '../../config/BookingRequest';
import ReviewModal from '../../components/ReviewModal';
import ViewReviewModal from '../../components/ViewReviewModal';

const STATUS_TEXT = {
    pending: 'thanh toán',
    confirmed: 'Đã cọc',
    preparing: 'Chuẩn bị giao xe',
    in_progress: 'Đang thuê',
    completed: 'Hoàn thành',
    cancelled: 'Đã hủy',
};

const STATUS_COLORS = {
    pending: '#EA580C',
    confirmed: '#2563EB',
    preparing: '#4F46E5',
    in_progress: '#16A34A',
    completed: '#6B7280',
    cancelled: '#DC2626',
};

const STATUS_BG = {
    pending: '#FFEDD5',
    confirmed: '#DBEAFE',
    preparing: '#E0E7FF',
    in_progress: '#DCFCE7',
    completed: '#F3F4F6',
    cancelled: '#FEE2E2',
};

const PAYMENT_LABEL = {
    pending: 'Chưa TT',
    deposited: 'Đã cọc',
    paid: 'Đã TT hết',
    failed: 'Thất bại',
};

const PLACEHOLDER_CAR = 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600&auto=format&fit=crop&q=80';

function BookingCard({ booking, onView, onRefresh }) {
    const {
        vehicle,
        startDate,
        endDate,
        totalPrice,
        status,
        paymentStatus,
        _id,
        paymentMethod,
        voucherCode,
        discountAmount,
    } = booking;
    const imgSrc = vehicle?.thumbnail && vehicle.thumbnail !== 'placeholder' ? vehicle.thumbnail : PLACEHOLDER_CAR;
    const [loadingPayment, setLoadingPayment] = useState(false);
    const [reviewOpen, setReviewOpen] = useState(false);
    const [viewReviewOpen, setViewReviewOpen] = useState(false);
    const [hasReviewed, setHasReviewed] = useState(booking?.isReviewed ?? false);

    const handlePayRemaining = async (e) => {
        e.stopPropagation();
        try {
            setLoadingPayment(true);
            const res = await requestPayRemainingBooking(_id, { paymentMethod });
            window.location.href = res.metadata;
        } catch (err) {
            message.error(err.response?.data?.message || 'Lỗi khi tạo thanh toán');
            setLoadingPayment(false);
        }
    };

    const handlePayDeposit = async (e) => {
        e.stopPropagation();
        try {
            setLoadingPayment(true);
            const res = await requestPayDepositBooking(_id, { paymentMethod });
            if (res.metadata) {
                window.location.href = res.metadata;
            } else {
                message.success('Thanh toán cọc thành công!');
                onRefresh?.();
            }
        } catch (err) {
            message.error(err.response?.data?.message || 'Lỗi khi tạo thanh toán cọc');
            setLoadingPayment(false);
        }
    };

    const showDepositBtn = status === 'pending' && paymentStatus === 'pending';
    const showReviewBtn = status === 'completed';
    const showCancelBtn = ['pending', 'confirmed', 'preparing'].includes(status);

    return (
        <>
            <div
                style={{
                    background: '#fff',
                    borderRadius: 16,
                    border: '1px solid #F3F4F6',
                    overflow: 'hidden',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                    display: 'flex',
                    cursor: 'pointer',
                    transition: 'box-shadow 0.2s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.08)')}
                onMouseLeave={(e) => (e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)')}
                onClick={onView}
            >
                <img
                    src={imgSrc}
                    alt={vehicle?.name}
                    style={{ width: 160, height: 110, objectFit: 'cover', flexShrink: 0 }}
                />

                <div
                    style={{
                        flex: 1,
                        padding: '16px 20px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 16,
                    }}
                >
                    <div style={{ minWidth: 0 }}>
                        <div
                            style={{
                                fontSize: 11,
                                color: '#9CA3AF',
                                fontWeight: 600,
                                textTransform: 'uppercase',
                                letterSpacing: 1,
                                marginBottom: 4,
                            }}
                        >
                            {vehicle?.brand} · {vehicle?.type}
                        </div>
                        <div
                            style={{
                                fontSize: 17,
                                fontWeight: 800,
                                color: '#111827',
                                marginBottom: 10,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                            }}
                        >
                            {vehicle?.name}
                        </div>
                        <div style={{ display: 'flex', gap: 12, fontSize: 13, color: '#64748B', flexWrap: 'wrap' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                <Calendar size={13} /> {dayjs(startDate).format('DD/MM/YY')} –{' '}
                                {dayjs(endDate).format('DD/MM/YY')}
                            </span>
                            {voucherCode && discountAmount > 0 && (
                                <span
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: 4,
                                        background: '#ECFDF5',
                                        color: '#059669',
                                        fontWeight: 700,
                                        fontSize: 11,
                                        borderRadius: 99,
                                        padding: '2px 8px',
                                        border: '1px solid #6EE7B7',
                                    }}
                                >
                                    🏷️ {voucherCode} −{discountAmount.toLocaleString('vi-VN')}đ
                                </span>
                            )}
                        </div>
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-end',
                            gap: 10,
                            flexShrink: 0,
                        }}
                    >
                        <span style={{ fontSize: 18, fontWeight: 900, color: '#16A34A' }}>
                            {totalPrice?.toLocaleString()}đ
                        </span>

                        <span
                            style={{
                                fontSize: 12,
                                fontWeight: 700,
                                padding: '4px 12px',
                                borderRadius: 99,
                                background: STATUS_BG[status] || '#F3F4F6',
                                color: STATUS_COLORS[status] || '#374151',
                            }}
                        >
                            {STATUS_TEXT[status] || status}
                        </span>

                        <span style={{ fontSize: 11, color: '#9CA3AF' }}>
                            {status === 'cancelled' && (paymentStatus === 'deposited' || paymentStatus === 'paid')
                                ? 'Đã hoàn cọc'
                                : PAYMENT_LABEL[paymentStatus] || paymentStatus}
                        </span>
                    </div>
                </div>

                {status === 'preparing' && paymentStatus === 'deposited' ? (
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '0 16px',
                            borderLeft: '1px solid #F3F4F6',
                            flexShrink: 0,
                        }}
                    >
                        <Button
                            type="primary"
                            loading={loadingPayment}
                            onClick={handlePayRemaining}
                            style={{ background: '#DC2626', border: 'none', fontWeight: 600, borderRadius: 8 }}
                        >
                            Thanh toán phần còn lại
                        </Button>
                    </div>
                ) : showDepositBtn ? (
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'center',
                            padding: '0 20px',
                            borderLeft: '1px solid #F3F4F6',
                            flexShrink: 0,
                            gap: 10,
                            flexDirection: 'column',
                            minWidth: 140,
                        }}
                    >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
                            <Button
                                type="primary"
                                loading={loadingPayment}
                                onClick={handlePayDeposit}
                                style={{
                                    background: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
                                    border: 'none',
                                    fontWeight: 700,
                                    borderRadius: 10,
                                    padding: '0 20px',
                                    height: 38,
                                    boxShadow: '0 4px 14px rgba(234, 88, 12, 0.3)',
                                    textShadow: '0 1px 2px rgba(0,0,0,0.1)',
                                }}
                            >
                                Thanh toán cọc
                            </Button>
                            <span style={{ fontSize: 12, color: '#EA580C', fontWeight: 700, letterSpacing: 0.2 }}>
                                {booking.depositAmount?.toLocaleString('vi-VN')}đ
                            </span>
                        </div>
                    </div>
                ) : showReviewBtn ? (
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '0 16px',
                            borderLeft: '1px solid #F3F4F6',
                            flexShrink: 0,
                        }}
                    >
                        {hasReviewed ? (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                                <span
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setViewReviewOpen(true);
                                    }}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: 5,
                                        fontSize: 12,
                                        fontWeight: 700,
                                        color: '#16A34A',
                                        background: '#DCFCE7',
                                        border: '1px solid #BBF7D0',
                                        borderRadius: 99,
                                        padding: '5px 14px',
                                        whiteSpace: 'nowrap',
                                        cursor: 'pointer',
                                    }}
                                >
                                    ✓ Đã đánh giá
                                </span>
                            </div>
                        ) : (
                            <Button
                                type="default"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setReviewOpen(true);
                                }}
                                style={{
                                    borderColor: '#16A34A',
                                    color: '#16A34A',
                                    fontWeight: 600,
                                    borderRadius: 8,
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                ★ Đánh giá
                            </Button>
                        )}
                    </div>
                ) : showCancelBtn ? (
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '0 16px',
                            borderLeft: '1px solid #F3F4F6',
                            flexShrink: 0,
                        }}
                    >
                        <Button
                            danger
                            size="small"
                            onClick={(e) => {
                                e.stopPropagation();
                                onView();
                            }}
                            style={{
                                fontWeight: 600,
                                borderRadius: 8,
                                whiteSpace: 'nowrap',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 4,
                            }}
                        >
                            <XCircle size={13} /> Hủy
                        </Button>
                    </div>
                ) : (
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '0 16px',
                            borderLeft: '1px solid #F3F4F6',
                            flexShrink: 0,
                        }}
                    >
                        <ChevronRight size={20} color="#9CA3AF" />
                    </div>
                )}
            </div>
            <ReviewModal
                open={reviewOpen}
                onClose={() => setReviewOpen(false)}
                booking={booking}
                onSuccess={() => {
                    setHasReviewed(true);
                    setReviewOpen(false);
                    onRefresh?.();
                }}
            />
            <ViewReviewModal open={viewReviewOpen} onClose={() => setViewReviewOpen(false)} booking={booking} />
        </>
    );
}

export default function ProfileHistory() {
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [loadingBookings, setLoadingBookings] = useState(false);

    const loadBookings = () => {
        setLoadingBookings(true);
        apiClient
            .get('/api/bookings/user/my-bookings')
            .then((res) => setBookings(res.data.metadata ?? []))
            .catch(() => setBookings([]))
            .finally(() => setLoadingBookings(false));
    };

    useEffect(() => {
        loadBookings();
    }, []);

    return (
        <div>
            <h2 style={{ margin: '0 0 24px', fontSize: 22, fontWeight: 800 }}>Lịch sử thuê xe</h2>

            {loadingBookings ? (
                <div style={{ textAlign: 'center', padding: 80 }}>
                    <Spin size="large" />
                </div>
            ) : bookings.length === 0 ? (
                <div
                    style={{
                        background: '#fff',
                        borderRadius: 20,
                        padding: 60,
                        textAlign: 'center',
                        border: '1px solid #F3F4F6',
                    }}
                >
                    <Empty
                        description={
                            <span style={{ fontSize: 15, color: '#9CA3AF' }}>Bạn chưa có lịch sử thuê xe nào</span>
                        }
                    />
                    <Button
                        type="primary"
                        onClick={() => navigate('/vehicles')}
                        style={{ marginTop: 16, background: '#16A34A', borderRadius: 10 }}
                    >
                        Khám phá xe ngay
                    </Button>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {bookings.map((booking) => (
                        <BookingCard
                            key={booking._id}
                            booking={booking}
                            onView={() => navigate(`/orders/${booking._id}`)}
                            onRefresh={loadBookings}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
