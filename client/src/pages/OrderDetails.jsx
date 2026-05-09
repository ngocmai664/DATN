import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { Spin, Button, message, Tag, Divider, Modal, Input } from 'antd';
import {
    CheckCircle,
    Info,
    Calendar,
    MapPin,
    Car,
    CreditCard,
    Clock,
    ChevronLeft,
    XCircle,
    AlertTriangle,
    Shield,
    Phone,
} from 'lucide-react';
import {
    requestGetBookingById,
    requestPayRemainingBooking,
    requestPreviewCancelBooking,
    requestCancelBooking,
} from '../config/BookingRequest';
import dayjs from 'dayjs';

export default function OrderDetails() {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const isVnpaySuccess = searchParams.get('status') === 'vnpay';
    const navigate = useNavigate();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loadingPayment, setLoadingPayment] = useState(false);

    // Cancel states
    const [cancelModalOpen, setCancelModalOpen] = useState(false);
    const [cancelPreview, setCancelPreview] = useState(null);
    const [cancelPreviewLoading, setCancelPreviewLoading] = useState(false);
    const [cancelLoading, setCancelLoading] = useState(false);
    const [cancelReason, setCancelReason] = useState('');

    const handlePayRemaining = async () => {
        try {
            setLoadingPayment(true);
            const res = await requestPayRemainingBooking(order._id, { paymentMethod: order.paymentMethod });
            window.location.href = res.metadata;
        } catch (err) {
            message.error(err.response?.data?.message || 'Lỗi khi tạo thanh toán');
        } finally {
            setLoadingPayment(false);
        }
    };

    useEffect(() => {
        setLoading(true);
        requestGetBookingById(id)
            .then((res) => setOrder(res.metadata))
            .catch((err) => message.error(err.response?.data?.message || 'Không thể lấy thông tin đơn hàng'))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
                <Spin size="large" />
            </div>
        );
    }

    if (!order) {
        return (
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '60vh',
                    gap: 16,
                }}
            >
                <Info size={48} color="#9CA3AF" />
                <h3 style={{ fontSize: 20, margin: 0, color: '#111827', fontWeight: 700 }}>Không tìm thấy đơn hàng</h3>
                <Button type="primary" size="large" onClick={() => navigate('/')} style={{ borderRadius: 8 }}>
                    Về trang chủ
                </Button>
            </div>
        );
    }

    const {
        vehicle,
        provider,
        startDate,
        endDate,
        totalPrice,
        depositAmount,
        remainingAmount,
        paymentStatus,
        paymentMethod,
    } = order;
    const status = order.status;

    const canShowCancelBtn = ['pending', 'confirmed', 'preparing'].includes(status);

    const handleOpenCancelModal = async () => {
        setCancelModalOpen(true);
        setCancelPreviewLoading(true);
        setCancelPreview(null);
        setCancelReason('');
        try {
            const res = await requestPreviewCancelBooking(order._id);
            setCancelPreview(res.metadata);
        } catch (err) {
            message.error(err.response?.data?.message || 'Không thể xem trước chính sách hủy');
            setCancelModalOpen(false);
        } finally {
            setCancelPreviewLoading(false);
        }
    };

    const handleConfirmCancel = async () => {
        setCancelLoading(true);
        try {
            await requestCancelBooking(order._id, { reason: cancelReason });
            message.success('Đã hủy đơn thành công!');
            setCancelModalOpen(false);
            // Reload order
            const res = await requestGetBookingById(id);
            setOrder(res.metadata);
        } catch (err) {
            message.error(err.response?.data?.message || 'Lỗi khi hủy đơn');
        } finally {
            setCancelLoading(false);
        }
    };

    return (
        <div style={{ background: '#F9FAFB', minHeight: '100vh', paddingBottom: 80 }}>
            {/* Success Banner */}
            {isVnpaySuccess && (
                <div style={{ background: '#16A34A', padding: '32px 24px', textAlign: 'center', color: '#fff' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                        <div
                            style={{
                                width: 64,
                                height: 64,
                                background: 'rgba(255,255,255,0.2)',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <CheckCircle size={36} color="#fff" />
                        </div>
                        <div>
                            <h2 style={{ fontSize: 28, fontWeight: 800, margin: '0 0 8px', color: '#fff' }}>
                                {paymentStatus === 'paid' ? 'Thanh toán thành công!' : 'Thanh toán cọc thành công!'}
                            </h2>
                            <p style={{ fontSize: 16, margin: 0, opacity: 0.9 }}>
                                Cảm ơn bạn đã sử dụng dịch vụ. Dưới đây là biên lai đặt xe của bạn.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 24px' }}>
                {/* Back button */}
                <div style={{ marginBottom: 24 }}>
                    <div
                        onClick={() => navigate('/vehicles')}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            color: '#6B7280',
                            fontSize: 14,
                            cursor: 'pointer',
                            fontWeight: 500,
                            transition: '0.2s',
                        }}
                    >
                        <ChevronLeft size={16} /> Quay lại danh sách xe
                    </div>
                </div>

                {/* Main Card */}
                <div
                    style={{
                        background: '#fff',
                        borderRadius: 24,
                        boxShadow: '0 10px 40px rgba(0,0,0,0.03)',
                        border: '1px solid #E5E7EB',
                        overflow: 'hidden',
                    }}
                >
                    {/* Header */}
                    <div
                        style={{
                            background: '#F8FAFC',
                            padding: '24px 32px',
                            borderBottom: '1px solid #F1F5F9',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                        }}
                    >
                        <div>
                            <div
                                style={{
                                    fontSize: 12,
                                    fontWeight: 800,
                                    color: '#94A3B8',
                                    textTransform: 'uppercase',
                                    letterSpacing: 1,
                                    marginBottom: 8,
                                }}
                            >
                                Mã đơn thuê
                            </div>
                            <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                                #{order._id.slice(-8).toUpperCase()}
                            </div>
                            <div style={{ fontSize: 14, color: '#64748B', marginTop: 8 }}>
                                Tạo lúc: {dayjs(order.createdAt).format('DD/MM/YYYY HH:mm')}
                            </div>
                        </div>
                        <div>
                            {status === 'pending' && (
                                <Tag
                                    color="orange"
                                    style={{
                                        margin: 0,
                                        padding: '6px 16px',
                                        borderRadius: 99,
                                        fontSize: 14,
                                        fontWeight: 600,
                                        border: 'none',
                                        background: '#FFEDD5',
                                        color: '#EA580C',
                                    }}
                                >
                                    thanh toán cọc
                                </Tag>
                            )}
                            {status === 'confirmed' && (
                                <Tag
                                    color="blue"
                                    style={{
                                        margin: 0,
                                        padding: '6px 16px',
                                        borderRadius: 99,
                                        fontSize: 14,
                                        fontWeight: 600,
                                        border: 'none',
                                        background: '#DBEAFE',
                                        color: '#2563EB',
                                    }}
                                >
                                    Đã thanh toán cọc
                                </Tag>
                            )}
                            {status === 'preparing' && (
                                <Tag
                                    color="geekblue"
                                    style={{
                                        margin: 0,
                                        padding: '6px 16px',
                                        borderRadius: 99,
                                        fontSize: 14,
                                        fontWeight: 600,
                                        border: 'none',
                                        background: '#E0E7FF',
                                        color: '#4F46E5',
                                    }}
                                >
                                    Chuẩn bị giao xe
                                </Tag>
                            )}
                            {status === 'in_progress' && (
                                <Tag
                                    color="green"
                                    style={{
                                        margin: 0,
                                        padding: '6px 16px',
                                        borderRadius: 99,
                                        fontSize: 14,
                                        fontWeight: 600,
                                        border: 'none',
                                        background: '#DCFCE7',
                                        color: '#16A34A',
                                    }}
                                >
                                    Đã giao xe / Đã TT
                                </Tag>
                            )}
                            {status === 'completed' && (
                                <Tag
                                    color="default"
                                    style={{
                                        margin: 0,
                                        padding: '6px 16px',
                                        borderRadius: 99,
                                        fontSize: 14,
                                        fontWeight: 600,
                                        border: 'none',
                                    }}
                                >
                                    Hoàn thành
                                </Tag>
                            )}
                            {status === 'cancelled' && (
                                <Tag
                                    color="error"
                                    style={{
                                        margin: 0,
                                        padding: '6px 16px',
                                        borderRadius: 99,
                                        fontSize: 14,
                                        fontWeight: 600,
                                        border: 'none',
                                    }}
                                >
                                    Đã hủy
                                </Tag>
                            )}
                        </div>
                    </div>

                    <div style={{ padding: 32 }}>
                        {/* Vehicle & Provider Info */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
                            {/* Vehicle */}
                            <div>
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 8,
                                        fontSize: 13,
                                        fontWeight: 800,
                                        color: '#94A3B8',
                                        textTransform: 'uppercase',
                                        letterSpacing: 1,
                                        marginBottom: 16,
                                    }}
                                >
                                    <Car size={16} /> Thông tin xe
                                </div>
                                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                                    <img
                                        src={
                                            vehicle?.thumbnail !== 'placeholder'
                                                ? vehicle?.thumbnail
                                                : 'https://placehold.co/400x300'
                                        }
                                        alt={vehicle?.name}
                                        style={{
                                            width: 80,
                                            height: 60,
                                            objectFit: 'cover',
                                            borderRadius: 12,
                                            border: '1px solid #E5E7EB',
                                        }}
                                    />
                                    <div>
                                        <div
                                            style={{ fontSize: 18, fontWeight: 800, color: '#111827', marginBottom: 4 }}
                                        >
                                            {vehicle?.name}
                                        </div>
                                        <div style={{ fontSize: 14, color: '#6B7280', fontWeight: 500 }}>
                                            {vehicle?.brand} • {vehicle?.year}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Provider */}
                            <div>
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 8,
                                        fontSize: 13,
                                        fontWeight: 800,
                                        color: '#94A3B8',
                                        textTransform: 'uppercase',
                                        letterSpacing: 1,
                                        marginBottom: 16,
                                    }}
                                >
                                    <CheckCircle size={16} /> Nhà cung cấp
                                </div>
                                <div style={{ fontSize: 16, fontWeight: 700, color: '#111827', marginBottom: 4 }}>
                                    {provider?.name}
                                </div>
                                <div style={{ fontSize: 14, color: '#6B7280', marginBottom: 2 }}>{provider?.phone}</div>
                                <div style={{ fontSize: 14, color: '#6B7280', marginBottom: 12 }}>
                                    {provider?.email}
                                </div>

                                {/* Contact Buttons */}
                                {provider?.phone && (
                                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                        <Button
                                            type="primary"
                                            size="small"
                                            onClick={() =>
                                                window.open(
                                                    `https://zalo.me/${provider.phone.replace(/[^0-9]/g, '')}`,
                                                    '_blank',
                                                )
                                            }
                                            style={{
                                                background: '#0068FF',
                                                border: 'none',
                                                borderRadius: 8,
                                                fontWeight: 600,
                                            }}
                                        >
                                            Zalo
                                        </Button>
                                        <Button
                                            size="small"
                                            icon={<Phone size={12} />}
                                            onClick={() => (window.location.href = `tel:${provider.phone}`)}
                                            style={{
                                                borderColor: '#16A34A',
                                                color: '#16A34A',
                                                borderRadius: 8,
                                                fontWeight: 600,
                                            }}
                                        >
                                            Gọi điện
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>

                        <Divider style={{ margin: '32px 0', borderColor: '#F1F5F9' }} />

                        {/* Rental Time */}
                        <div>
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    fontSize: 13,
                                    fontWeight: 800,
                                    color: '#94A3B8',
                                    textTransform: 'uppercase',
                                    letterSpacing: 1,
                                    marginBottom: 16,
                                }}
                            >
                                <Clock size={16} /> Lịch trình thuê xe
                            </div>
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 16,
                                    background: '#F8FAFC',
                                    borderRadius: 16,
                                    padding: 20,
                                }}
                            >
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: 13, color: '#64748B', fontWeight: 600, marginBottom: 8 }}>
                                        Nhận xe
                                    </div>
                                    <div style={{ fontSize: 18, fontWeight: 800, color: '#0F172A', marginBottom: 8 }}>
                                        {dayjs(startDate).format('HH:mm - DD/MM/YYYY')}
                                    </div>
                                    <div
                                        style={{
                                            fontSize: 14,
                                            color: '#64748B',
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            gap: 4,
                                        }}
                                    >
                                        <MapPin size={16} style={{ marginTop: 2, flexShrink: 0 }} />{' '}
                                        {order.pickupLocation}
                                    </div>
                                </div>
                                <div style={{ padding: '0 16px', color: '#CBD5E1' }}>
                                    <ChevronLeft size={24} style={{ transform: 'rotate(180deg)' }} />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: 13, color: '#64748B', fontWeight: 600, marginBottom: 8 }}>
                                        Trả xe
                                    </div>
                                    <div style={{ fontSize: 18, fontWeight: 800, color: '#0F172A', marginBottom: 8 }}>
                                        {dayjs(endDate).format('HH:mm - DD/MM/YYYY')}
                                    </div>
                                    <div
                                        style={{
                                            fontSize: 14,
                                            color: '#64748B',
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            gap: 4,
                                        }}
                                    >
                                        <MapPin size={16} style={{ marginTop: 2, flexShrink: 0 }} />{' '}
                                        {order.returnLocation}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {order.note && (
                            <div
                                style={{
                                    marginTop: 24,
                                    background: '#F0F9FF',
                                    border: '1px solid #E0F2FE',
                                    padding: 16,
                                    borderRadius: 12,
                                }}
                            >
                                <div style={{ fontSize: 13, fontWeight: 700, color: '#0284C7', marginBottom: 4 }}>
                                    Ghi chú cho nhà cung cấp:
                                </div>
                                <div style={{ fontSize: 14, color: '#0369A1', lineHeight: 1.5 }}>{order.note}</div>
                            </div>
                        )}

                        <Divider style={{ margin: '32px 0', borderColor: '#F1F5F9' }} />

                        {/* Payment Details */}
                        <div>
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    fontSize: 13,
                                    fontWeight: 800,
                                    color: '#94A3B8',
                                    textTransform: 'uppercase',
                                    letterSpacing: 1,
                                    marginBottom: 16,
                                }}
                            >
                                <CreditCard size={16} /> Chi tiết thanh toán
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        fontSize: 15,
                                        color: '#64748B',
                                    }}
                                >
                                    <span>Đơn giá thuê ({order.totalDays} ngày)</span>
                                    <span style={{ fontWeight: 600, color: '#0F172A' }}>
                                        {order.pricePerDay.toLocaleString()}đ / ngày
                                    </span>
                                </div>
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        fontSize: 15,
                                        color: '#64748B',
                                    }}
                                >
                                    <span>Tổng tiền xe</span>
                                    <span style={{ fontWeight: 600, color: '#0F172A' }}>
                                        {totalPrice.toLocaleString()}đ
                                    </span>
                                </div>
                                {paymentStatus === 'paid' ? (
                                    <div
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            fontSize: 16,
                                            background: '#F0FDF4',
                                            border: '1px solid #DCFCE7',
                                            padding: '16px',
                                            borderRadius: 12,
                                            color: '#166534',
                                        }}
                                    >
                                        <span style={{ fontWeight: 700 }}>Đã thanh toán toàn bộ</span>
                                        <span style={{ fontSize: 24, fontWeight: 900 }}>
                                            {totalPrice.toLocaleString()}đ
                                        </span>
                                    </div>
                                ) : (
                                    <>
                                        <div
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                fontSize: 15,
                                                background: paymentStatus === 'deposited' ? '#F0FDF4' : '#FFF7ED',
                                                border:
                                                    paymentStatus === 'deposited'
                                                        ? '1px solid #DCFCE7'
                                                        : '1px solid #FFEDD5',
                                                padding: '12px 16px',
                                                borderRadius: 12,
                                                color: paymentStatus === 'deposited' ? '#166534' : '#C2410C',
                                                fontWeight: 600,
                                            }}
                                        >
                                            <span>
                                                {paymentStatus === 'deposited'
                                                    ? 'Đã thanh toán cọc'
                                                    : 'Tiền cọc cần thanh toán'}{' '}
                                                ({paymentMethod?.toUpperCase()})
                                            </span>
                                            <span>{depositAmount.toLocaleString()}đ</span>
                                        </div>
                                        <div
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                marginTop: 8,
                                            }}
                                        >
                                            <span style={{ fontSize: 16, fontWeight: 800, color: '#0F172A' }}>
                                                Số tiền còn lại
                                            </span>
                                            <span style={{ fontSize: 24, fontWeight: 900, color: '#DC2626' }}>
                                                {remainingAmount.toLocaleString()}đ
                                            </span>
                                        </div>
                                    </>
                                )}
                                {status === 'preparing' && paymentStatus === 'deposited' && (
                                    <div style={{ marginTop: 16 }}>
                                        <Button
                                            type="primary"
                                            size="large"
                                            loading={loadingPayment}
                                            onClick={handlePayRemaining}
                                            style={{
                                                width: '100%',
                                                height: 48,
                                                borderRadius: 12,
                                                background: '#DC2626',
                                                fontWeight: 700,
                                                border: 'none',
                                            }}
                                        >
                                            Thanh toán {remainingAmount.toLocaleString()}đ để nhận xe
                                        </Button>
                                    </div>
                                )}
                                {status === 'confirmed' && paymentStatus === 'deposited' && (
                                    <div
                                        style={{
                                            marginTop: 16,
                                            padding: 12,
                                            background: '#F8FAFC',
                                            borderRadius: 8,
                                            textAlign: 'center',
                                            fontSize: 13,
                                            color: '#64748B',
                                            border: '1px dashed #CBD5E1',
                                        }}
                                    >
                                        Nhà cung cấp đang chuẩn bị xe. Nút thanh toán sẽ mở khi sẵn sàng giao xe.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {canShowCancelBtn && (
                    <div style={{ marginTop: 24, display: 'flex', justifyContent: 'center' }}>
                        <Button
                            danger
                            size="large"
                            onClick={handleOpenCancelModal}
                            style={{
                                height: 48,
                                padding: '0 32px',
                                borderRadius: 99,
                                fontSize: 15,
                                fontWeight: 700,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                            }}
                        >
                            <XCircle size={18} /> Hủy đơn thuê
                        </Button>
                    </div>
                )}

                {/* Cancellation info if already cancelled */}
                {status === 'cancelled' && order.cancelledAt && (
                    <div
                        style={{
                            marginTop: 24,
                            background: '#FEF2F2',
                            border: '1px solid #FECACA',
                            borderRadius: 16,
                            padding: '20px 24px',
                        }}
                    >
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                fontSize: 16,
                                fontWeight: 800,
                                color: '#DC2626',
                                marginBottom: 12,
                            }}
                        >
                            <XCircle size={18} /> Thông tin hủy đơn
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#991B1B' }}>
                                <span>Thời gian hủy</span>
                                <span style={{ fontWeight: 600 }}>
                                    {dayjs(order.cancelledAt).format('HH:mm DD/MM/YYYY')}
                                </span>
                            </div>
                            {order.cancelReason && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#991B1B' }}>
                                    <span>Lý do</span>
                                    <span style={{ fontWeight: 600 }}>{order.cancelReason}</span>
                                </div>
                            )}
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#991B1B' }}>
                                <span>Phí phạt</span>
                                <span style={{ fontWeight: 600 }}>
                                    {order.penaltyPercent || 0}% ({(order.penaltyAmount || 0).toLocaleString()}đ)
                                </span>
                            </div>
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    color: '#16A34A',
                                    fontWeight: 700,
                                    fontSize: 16,
                                    paddingTop: 8,
                                    borderTop: '1px dashed #FECACA',
                                }}
                            >
                                <span>Hoàn tiền</span>
                                <span>{(order.refundAmount || 0).toLocaleString()}đ</span>
                            </div>
                        </div>
                    </div>
                )}

                <div style={{ marginTop: 32, display: 'flex', justifyContent: 'center' }}>
                    <Button
                        type="primary"
                        size="large"
                        onClick={() => navigate('/vehicles')}
                        style={{
                            height: 56,
                            padding: '0 40px',
                            borderRadius: 99,
                            fontSize: 16,
                            fontWeight: 700,
                            background: '#16A34A',
                            border: 'none',
                            boxShadow: '0 10px 20px rgba(22, 163, 74, 0.2)',
                        }}
                    >
                        Tiếp tục khám phá xe
                    </Button>
                </div>

                {/* Cancel Modal */}
                <Modal
                    open={cancelModalOpen}
                    onCancel={() => setCancelModalOpen(false)}
                    footer={null}
                    centered
                    width={520}
                    title={null}
                    closable={!cancelLoading}
                >
                    <div style={{ padding: '8px 0' }}>
                        {/* Header */}
                        <div style={{ textAlign: 'center', marginBottom: 24 }}>
                            <div
                                style={{
                                    width: 64,
                                    height: 64,
                                    borderRadius: '50%',
                                    background: 'linear-gradient(135deg, #FEE2E2, #FECACA)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '0 auto 16px',
                                }}
                            >
                                <AlertTriangle size={32} color="#DC2626" />
                            </div>
                            <h3 style={{ fontSize: 22, fontWeight: 900, color: '#111827', margin: '0 0 4px' }}>
                                Hủy đơn thuê xe
                            </h3>
                            <p style={{ fontSize: 14, color: '#6B7280', margin: 0 }}>
                                Vui lòng xem kỹ chính sách hủy trước khi xác nhận
                            </p>
                        </div>

                        {cancelPreviewLoading ? (
                            <div style={{ textAlign: 'center', padding: 40 }}>
                                <Spin size="large" />
                            </div>
                        ) : cancelPreview && !cancelPreview.canCancel ? (
                            <div style={{ textAlign: 'center', padding: '20px 0' }}>
                                <div
                                    style={{
                                        width: 56,
                                        height: 56,
                                        borderRadius: '50%',
                                        background: '#FEE2E2',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        margin: '0 auto 16px',
                                    }}
                                >
                                    <XCircle size={28} color="#DC2626" />
                                </div>
                                <p style={{ fontSize: 16, fontWeight: 700, color: '#DC2626', margin: '0 0 8px' }}>
                                    Không thể hủy đơn
                                </p>
                                <p style={{ fontSize: 14, color: '#6B7280', margin: '0 0 20px' }}>
                                    {cancelPreview.reason}
                                </p>
                                <Button
                                    block
                                    size="large"
                                    onClick={() => setCancelModalOpen(false)}
                                    style={{ borderRadius: 12, height: 48, fontWeight: 600 }}
                                >
                                    Đóng
                                </Button>
                            </div>
                        ) : cancelPreview ? (
                            <>
                                {/* Policy info card */}
                                <div
                                    style={{
                                        background: '#F8FAFC',
                                        borderRadius: 16,
                                        padding: 20,
                                        marginBottom: 20,
                                        border: '1px solid #E2E8F0',
                                    }}
                                >
                                    <div
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 8,
                                            fontSize: 14,
                                            fontWeight: 700,
                                            color: '#334155',
                                            marginBottom: 16,
                                        }}
                                    >
                                        <Shield size={16} color="#3B82F6" /> Chính sách hủy đơn
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                        {[
                                            {
                                                label: 'Trước 24 giờ',
                                                desc: 'Hoàn 100% tiền cọc',
                                                color: '#16A34A',
                                                active: cancelPreview.tier === 'free',
                                            },
                                            {
                                                label: '6h – 24h trước',
                                                desc: 'Phạt 10% tiền cọc',
                                                color: '#F59E0B',
                                                active: cancelPreview.tier === 'low',
                                            },
                                            {
                                                label: 'Dưới 6 giờ',
                                                desc: 'Phạt 30% tiền cọc',
                                                color: '#EF4444',
                                                active: cancelPreview.tier === 'high',
                                            },
                                        ].map((tier) => (
                                            <div
                                                key={tier.label}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    padding: '10px 14px',
                                                    borderRadius: 10,
                                                    background: tier.active ? `${tier.color}12` : 'transparent',
                                                    border: tier.active
                                                        ? `2px solid ${tier.color}`
                                                        : '1px solid transparent',
                                                    transition: 'all 0.2s',
                                                }}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                    <div
                                                        style={{
                                                            width: 10,
                                                            height: 10,
                                                            borderRadius: '50%',
                                                            background: tier.active ? tier.color : '#CBD5E1',
                                                        }}
                                                    />
                                                    <span
                                                        style={{
                                                            fontSize: 13,
                                                            fontWeight: tier.active ? 700 : 500,
                                                            color: tier.active ? tier.color : '#64748B',
                                                        }}
                                                    >
                                                        {tier.label}
                                                    </span>
                                                </div>
                                                <span
                                                    style={{
                                                        fontSize: 13,
                                                        fontWeight: 600,
                                                        color: tier.active ? tier.color : '#94A3B8',
                                                    }}
                                                >
                                                    {tier.desc}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Current calculation */}
                                <div
                                    style={{
                                        background: (cancelPreview.penaltyPercent || 0) > 0 ? '#FEF2F2' : '#F0FDF4',
                                        border: `1px solid ${(cancelPreview.penaltyPercent || 0) > 0 ? '#FECACA' : '#BBF7D0'}`,
                                        borderRadius: 16,
                                        padding: 20,
                                        marginBottom: 20,
                                    }}
                                >
                                    <div style={{ fontSize: 13, color: '#6B7280', marginBottom: 4 }}>
                                        Còn khoảng{' '}
                                        <strong style={{ color: '#111827' }}>
                                            {cancelPreview.hoursUntilStart || 0} giờ
                                        </strong>{' '}
                                        trước giờ nhận xe
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
                                        <div
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                fontSize: 14,
                                                color: '#374151',
                                            }}
                                        >
                                            <span>Đã thanh toán</span>
                                            <span style={{ fontWeight: 600 }}>
                                                {(cancelPreview.paidAmount || 0).toLocaleString()}đ
                                            </span>
                                        </div>
                                        {(cancelPreview.penaltyPercent || 0) > 0 && (
                                            <div
                                                style={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    fontSize: 14,
                                                    color: '#DC2626',
                                                }}
                                            >
                                                <span>Phí phạt ({cancelPreview.penaltyPercent}%)</span>
                                                <span style={{ fontWeight: 700 }}>
                                                    -{(cancelPreview.penaltyAmount || 0).toLocaleString()}đ
                                                </span>
                                            </div>
                                        )}
                                        <div
                                            style={{
                                                borderTop: '1px dashed #D1D5DB',
                                                paddingTop: 10,
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                fontSize: 18,
                                            }}
                                        >
                                            <span style={{ fontWeight: 800, color: '#111827' }}>Hoàn tiền</span>
                                            <span style={{ fontWeight: 900, color: '#16A34A' }}>
                                                {(cancelPreview.refundAmount || 0).toLocaleString()}đ
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Reason input */}
                                <div style={{ marginBottom: 20 }}>
                                    <label
                                        style={{
                                            fontSize: 13,
                                            fontWeight: 600,
                                            color: '#374151',
                                            display: 'block',
                                            marginBottom: 6,
                                        }}
                                    >
                                        Lý do hủy (tùy chọn)
                                    </label>
                                    <Input.TextArea
                                        value={cancelReason}
                                        onChange={(e) => setCancelReason(e.target.value)}
                                        placeholder="Nhập lý do hủy đơn..."
                                        rows={2}
                                        style={{ borderRadius: 10 }}
                                    />
                                </div>

                                {/* Actions */}
                                <div style={{ display: 'flex', gap: 12 }}>
                                    <Button
                                        block
                                        size="large"
                                        onClick={() => setCancelModalOpen(false)}
                                        disabled={cancelLoading}
                                        style={{ borderRadius: 12, height: 48, fontWeight: 600 }}
                                    >
                                        Giữ đơn
                                    </Button>
                                    <Button
                                        block
                                        danger
                                        type="primary"
                                        size="large"
                                        loading={cancelLoading}
                                        onClick={handleConfirmCancel}
                                        style={{ borderRadius: 12, height: 48, fontWeight: 700 }}
                                    >
                                        Xác nhận hủy đơn
                                    </Button>
                                </div>
                            </>
                        ) : null}
                    </div>
                </Modal>
            </div>
        </div>
    );
}
