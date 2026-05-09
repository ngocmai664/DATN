import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Spin, message, DatePicker, Radio, Input, Form, Select } from 'antd';
import {
    MapPin,
    Users,
    Fuel,
    Calendar,
    Star,
    CheckCircle2,
    ShieldCheck,
    Zap,
    Navigation,
    CalendarDays,
    Lock,
    Phone,
    MessageCircle,
} from 'lucide-react';
import { requestGetOrCreateConversation } from '../config/ChatRequest';
import { requestGetVehicleById, requestGetAllVehicles } from '../config/VehicleRequest.jsx';
import { requestPreviewBooking, requestCreateBooking, requestGetVehicleBookedDates } from '../config/BookingRequest';
import { requestGetVehicleReviews } from '../config/ReviewRequest';
import FavoriteButton from '../components/FavoriteButton';
import ActiveVouchersWidget from '../components/ActiveVouchersWidget';
import dayjs from 'dayjs';
import { useStore } from '../hooks/useStore';

const FUEL_LABEL = { xang: 'Xăng', dien: 'Điện', hybrid: 'Hybrid' };
const TRANS_LABEL = { automatic: 'Tự động', manual: 'Số sàn' };
const PLACEHOLDER_IMG = 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1200&auto=format&fit=crop&q=80';

export default function VehicleDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { dataUser, token } = useStore();

    const [vehicle, setVehicle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeImg, setActiveImg] = useState('');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [bookingForm] = Form.useForm();
    const [dates, setDates] = useState(null);
    const [previewLoading, setPreviewLoading] = useState(false);
    const [previewData, setPreviewData] = useState(null);
    const [submitLoading, setSubmitLoading] = useState(false);

    const [voucherCode, setVoucherCode] = useState('');
    const [voucherResult, setVoucherResult] = useState(null);
    const [voucherLoading, setVoucherLoading] = useState(false);
    const [voucherError, setVoucherError] = useState('');

    const [reviews, setReviews] = useState([]);
    const [reviewStats, setReviewStats] = useState({ avgRating: 0, total: 0 });

    const [relatedVehicles, setRelatedVehicles] = useState([]);
    const [bookedDates, setBookedDates] = useState([]);
    const [locationWarning, setLocationWarning] = useState(false);

    useEffect(() => {
        setLoading(true);
        requestGetVehicleById(id)
            .then((res) => {
                const data = res.metadata;
                setVehicle(data);
                const firstImg = data.thumbnail !== 'placeholder' ? data.thumbnail : PLACEHOLDER_IMG;
                setActiveImg(firstImg);
                // Auto-fill location fields with vehicle's location
                if (data.location) {
                    bookingForm.setFieldsValue({
                        pickupLocation: data.location,
                        returnLocation: data.location,
                    });
                }
            })
            .catch(() => {
                message.error('Không tìm thấy xe');
            })
            .finally(() => setLoading(false));
    }, [id, navigate]);

    useEffect(() => {
        if (!id) return;
        requestGetVehicleReviews(id, { limit: 20 })
            .then((res) => {
                setReviews(res.metadata.reviews ?? []);
                setReviewStats({ avgRating: res.metadata.avgRating, total: res.metadata.total });
            })
            .catch(() => {});
    }, [id]);

    useEffect(() => {
        if (!vehicle) return;
        requestGetAllVehicles({ type: vehicle.type, limit: 8, status: 'available' })
            .then((res) => {
                const list = (res.metadata?.vehicles ?? res.metadata ?? []).filter((v) => v._id !== id);
                setRelatedVehicles(list.slice(0, 6));
            })
            .catch(() => {});
    }, [vehicle, id]);

    useEffect(() => {
        if (!id) return;
        requestGetVehicleBookedDates(id)
            .then((res) => {
                setBookedDates(res.metadata || []);
            })
            .catch(() => {});
    }, [id]);

    const isDateBooked = (current) => {
        if (!current) return false;
        const d = current.startOf('day');
        return bookedDates.some((b) => {
            const start = dayjs(b.startDate).startOf('day');
            const end = dayjs(b.endDate).startOf('day');
            return d.isSame(start) || d.isSame(end) || (d.isAfter(start) && d.isBefore(end));
        });
    };

    const generateCalendarMonths = () => {
        const months = [];
        const now = dayjs();
        for (let i = 0; i < 3; i++) {
            const month = now.add(i, 'month');
            const startOfMonth = month.startOf('month');
            const endOfMonth = month.endOf('month');
            const startDay = startOfMonth.day();
            const daysInMonth = endOfMonth.date();
            months.push({ month, startDay, daysInMonth, startOfMonth });
        }
        return months;
    };

    useEffect(() => {
        if (!dates || !dates[0] || !dates[1]) {
            setPreviewData(null);
            return;
        }
        setPreviewLoading(true);
        requestPreviewBooking({
            vehicleId: id,
            startDate: dates[0].toISOString(),
            endDate: dates[1].toISOString(),
        })
            .then((res) => {
                setPreviewData(res.metadata);
            })
            .catch((err) => {
                message.error(err.response?.data?.message || 'Có lỗi khi tính giá');
                setPreviewData(null);
            })
            .finally(() => {
                setPreviewLoading(false);
            });
    }, [dates, id]);

    const handleRentClick = () => {
        if (!dataUser) {
            message.warning('Bạn cần đăng nhập để đặt xe', 2);
            navigate('/login');
            return;
        }
        setIsModalOpen(true);
    };

    const handleApplyVoucher = async () => {
        if (!voucherCode.trim()) return;
        if (!previewData) return message.warning('Vui lòng chọn ngày thuê trước');
        setVoucherLoading(true);
        setVoucherError('');
        setVoucherResult(null);
        try {
            const { apiClient } = await import('../config/axiosClient');
            const res = await apiClient.post('/api/vouchers/validate', {
                code: voucherCode.trim().toUpperCase(),
                orderTotal: previewData.totalPrice,
            });
            setVoucherResult(res.data.metadata);
            message.success(`Áp dụng thành công! Giảm ${res.data.metadata.discountAmount.toLocaleString('vi-VN')}đ`);
        } catch (err) {
            setVoucherError(err.response?.data?.message || 'Mã không hợp lệ');
        } finally {
            setVoucherLoading(false);
        }
    };

    const handleRemoveVoucher = () => {
        setVoucherCode('');
        setVoucherResult(null);
        setVoucherError('');
    };

    const onFinishBooking = async (values) => {
        if (!dates || !dates[0] || !dates[1]) return message.error('Vui lòng chọn ngày đi và ngày về');

        setSubmitLoading(true);
        try {
            const res = await requestCreateBooking(
                {
                    vehicleId: id,
                    startDate: dates[0].toISOString(),
                    endDate: dates[1].toISOString(),
                    paymentMethod: values.paymentMethod,
                    pickupLocation: values.pickupLocation,
                    returnLocation: values.returnLocation,
                    note: values.note,
                    voucherCode: voucherResult ? voucherCode.trim().toUpperCase() : undefined,
                },
                token,
            );
            message.success('Tạo đơn thành công! Đang chuyển hướng đến thanh toán...', 2);
            setIsModalOpen(false);
            if (values.paymentMethod === 'wallet') {
                message.success('Thanh toán thành công bằng ví!');
                navigate('/profile'); // Chuyển đến trang cá nhân để xem đơn
            } else if (values.paymentMethod === 'vnpay') {
                window.open(res.metadata, '_blank');
            } else if (values.paymentMethod === 'momo') {
                window.open(res.metadata.payUrl, '_blank');
            }
        } catch (err) {
            message.error(err.response?.data?.message || 'Lỗi khi đặt xe');
        } finally {
            setSubmitLoading(false);
        }
    };

    if (loading)
        return (
            <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Spin size="large" />
            </div>
        );
    if (!vehicle) return null;

    const images = [vehicle.thumbnail, ...(vehicle.images || [])].filter((url) => url && url !== 'placeholder');
    if (images.length === 0) images.push(PLACEHOLDER_IMG);

    const discountedPrice =
        vehicle.discount > 0 ? Math.round(vehicle.pricePerDay * (1 - vehicle.discount / 100)) : vehicle.pricePerDay;

    return (
        <div style={{ background: '#F9FAFB', minHeight: '100vh', paddingBottom: 80, paddingTop: 24 }}>
            <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
                {/* Breadcrumb */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 13,
                        color: '#6B7280',
                        marginBottom: 24,
                    }}
                >
                    <span
                        style={{ cursor: 'pointer', transition: 'color 0.2s' }}
                        onClick={() => navigate('/')}
                        onMouseEnter={(e) => (e.target.style.color = '#111827')}
                        onMouseLeave={(e) => (e.target.style.color = '#6B7280')}
                    >
                        Trang chủ
                    </span>
                    <span>/</span>
                    <span
                        style={{ cursor: 'pointer', transition: 'color 0.2s' }}
                        onClick={() => navigate('/vehicles')}
                        onMouseEnter={(e) => (e.target.style.color = '#111827')}
                        onMouseLeave={(e) => (e.target.style.color = '#6B7280')}
                    >
                        Thuê xe
                    </span>
                    <span>/</span>
                    <span style={{ color: '#111827', fontWeight: 600 }}>{vehicle.name}</span>
                </div>

                {/* ── TOP SECTION: Image + Basic Info & Form ── */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(0, 5fr) 4fr',
                        gap: 40,
                        alignItems: 'start',
                        marginBottom: 40,
                    }}
                    className="responsive-grid"
                >
                    {/* LEFT: Image Gallery */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div
                            style={{
                                position: 'relative',
                                width: '100%',
                                aspectRatio: '4/3',
                                borderRadius: 16,
                                overflow: 'hidden',
                                background: '#E5E7EB',
                                boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
                            }}
                        >
                            <img
                                src={activeImg}
                                alt={vehicle.name}
                                style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'all 0.3s' }}
                            />
                            <div style={{ position: 'absolute', top: 16, right: 16 }}>
                                <FavoriteButton vehicleId={id} size={22} />
                            </div>
                        </div>
                        {images.length > 1 && (
                            <div
                                className="gallery-thumbs"
                                style={{
                                    display: 'flex',
                                    gap: 12,
                                    overflowX: 'auto',
                                    paddingBottom: 8,
                                    paddingRight: 8,
                                }}
                            >
                                {images.map((img, i) => (
                                    <div
                                        key={i}
                                        onClick={() => setActiveImg(img)}
                                        style={{
                                            width: 80,
                                            height: 60,
                                            borderRadius: 8,
                                            overflow: 'hidden',
                                            cursor: 'pointer',
                                            flexShrink: 0,
                                            border: activeImg === img ? '2px solid #16A34A' : '2px solid transparent',
                                            opacity: activeImg === img ? 1 : 0.6,
                                            transition: 'all 0.2s',
                                        }}
                                    >
                                        <img
                                            src={img}
                                            alt=""
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        />
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Mô tả xe */}
                        {vehicle.description && (
                            <div
                                style={{
                                    background: '#fff',
                                    borderRadius: 20,
                                    border: '1px solid #E5E7EB',
                                    padding: 28,
                                }}
                            >
                                <h3 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 12px', color: '#111827' }}>
                                    Mô tả xe
                                </h3>
                                <p
                                    style={{
                                        fontSize: 14,
                                        color: '#4B5563',
                                        lineHeight: 1.8,
                                        margin: 0,
                                        whiteSpace: 'pre-wrap',
                                    }}
                                >
                                    {vehicle.description}
                                </p>
                            </div>
                        )}

                        {/* Trang bị & Tiện ích */}
                        {vehicle.features && vehicle.features.length > 0 && (
                            <div
                                style={{
                                    background: '#fff',
                                    borderRadius: 20,
                                    border: '1px solid #E5E7EB',
                                    padding: 28,
                                }}
                            >
                                <h3 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 16px', color: '#111827' }}>
                                    Trang bị &amp; Tiện ích
                                </h3>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                                    {vehicle.features.map((f, i) => (
                                        <div
                                            key={i}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 8,
                                                background: '#F0FDF4',
                                                border: '1px solid #BBF7D0',
                                                borderRadius: 10,
                                                padding: '7px 14px',
                                                fontSize: 13,
                                                fontWeight: 600,
                                                color: '#15803D',
                                            }}
                                        >
                                            <CheckCircle2 size={13} /> {f}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Đánh giá từ khách thuê */}
                        <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #E5E7EB', padding: 28 }}>
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    marginBottom: 20,
                                }}
                            >
                                <h3 style={{ fontSize: 18, fontWeight: 800, margin: 0, color: '#111827' }}>
                                    Đánh giá từ khách thuê
                                </h3>
                                {reviewStats.total > 0 && (
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ fontSize: 32, fontWeight: 900, color: '#111827', lineHeight: 1 }}>
                                            {reviewStats.avgRating.toFixed(1)}
                                        </div>
                                        <div
                                            style={{ display: 'flex', gap: 2, justifyContent: 'center', marginTop: 3 }}
                                        >
                                            {[1, 2, 3, 4, 5].map((s) => (
                                                <Star
                                                    key={s}
                                                    size={13}
                                                    fill={s <= Math.round(reviewStats.avgRating) ? '#EAB308' : 'none'}
                                                    color={
                                                        s <= Math.round(reviewStats.avgRating) ? '#EAB308' : '#D1D5DB'
                                                    }
                                                />
                                            ))}
                                        </div>
                                        <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 2 }}>
                                            {reviewStats.total} đánh giá
                                        </div>
                                    </div>
                                )}
                            </div>
                            {reviews.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '36px 0', color: '#D1D5DB' }}>
                                    <Star size={36} style={{ marginBottom: 8 }} />
                                    <div style={{ fontSize: 14, color: '#9CA3AF' }}>
                                        Chưa có đánh giá nào cho xe này.
                                    </div>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    {reviews.map((rv, idx) => (
                                        <div
                                            key={rv._id}
                                            style={{
                                                display: 'flex',
                                                gap: 14,
                                                padding: '16px 0',
                                                borderBottom: idx < reviews.length - 1 ? '1px solid #F3F4F6' : 'none',
                                            }}
                                        >
                                            <div
                                                style={{
                                                    width: 40,
                                                    height: 40,
                                                    borderRadius: '50%',
                                                    background: 'linear-gradient(135deg,#16A34A,#4ADE80)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    color: '#fff',
                                                    fontWeight: 800,
                                                    fontSize: 15,
                                                    flexShrink: 0,
                                                    overflow: 'hidden',
                                                }}
                                            >
                                                {rv.user?.avatar ? (
                                                    <img
                                                        src={rv.user.avatar}
                                                        alt=""
                                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                    />
                                                ) : (
                                                    (rv.user?.fullName || rv.user?.name || '?')[0]?.toUpperCase()
                                                )}
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                        alignItems: 'flex-start',
                                                        marginBottom: 4,
                                                    }}
                                                >
                                                    <div>
                                                        <div
                                                            style={{ fontWeight: 700, color: '#111827', fontSize: 14 }}
                                                        >
                                                            {rv.user?.fullName || rv.user?.name}
                                                        </div>
                                                        <div style={{ display: 'flex', gap: 2, marginTop: 2 }}>
                                                            {[1, 2, 3, 4, 5].map((s) => (
                                                                <Star
                                                                    key={s}
                                                                    size={11}
                                                                    fill={s <= rv.rating ? '#EAB308' : 'none'}
                                                                    color={s <= rv.rating ? '#EAB308' : '#D1D5DB'}
                                                                />
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <div style={{ fontSize: 12, color: '#9CA3AF' }}>
                                                        {dayjs(rv.createdAt).format('DD/MM/YYYY')}
                                                    </div>
                                                </div>
                                                {rv.comment && (
                                                    <p
                                                        style={{
                                                            margin: 0,
                                                            fontSize: 14,
                                                            color: '#4B5563',
                                                            lineHeight: 1.65,
                                                        }}
                                                    >
                                                        {rv.comment}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* RIGHT: Product Info & Booking */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                        {/* Title & Badges */}
                        <div>
                            <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                                <span
                                    style={{
                                        background: '#16A34A',
                                        color: '#fff',
                                        fontSize: 12,
                                        fontWeight: 700,
                                        padding: '3px 12px',
                                        borderRadius: 99,
                                    }}
                                >
                                    {vehicle.type}
                                </span>
                                <span
                                    style={{
                                        background: '#F3F4F6',
                                        color: '#374151',
                                        fontSize: 12,
                                        fontWeight: 600,
                                        padding: '3px 12px',
                                        borderRadius: 99,
                                    }}
                                >
                                    {vehicle.brand}
                                </span>
                                {vehicle.status === 'available' && (
                                    <span
                                        style={{
                                            background: '#DCFCE7',
                                            color: '#16A34A',
                                            fontSize: 12,
                                            fontWeight: 600,
                                            padding: '3px 12px',
                                            borderRadius: 99,
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 4,
                                        }}
                                    >
                                        <CheckCircle2 size={11} /> Có sẵn
                                    </span>
                                )}
                            </div>
                            <h1
                                style={{
                                    fontSize: 26,
                                    fontWeight: 900,
                                    color: '#111827',
                                    margin: '0 0 12px',
                                    lineHeight: 1.3,
                                }}
                            >
                                {vehicle.name} {vehicle.year}
                            </h1>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                                {vehicle.rating > 0 && (
                                    <span
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 5,
                                            color: '#D97706',
                                            fontWeight: 700,
                                            fontSize: 14,
                                        }}
                                    >
                                        <Star size={14} fill="#FDE68A" color="#D97706" /> {vehicle.rating.toFixed(1)}
                                        <span style={{ color: '#9CA3AF', fontWeight: 400, fontSize: 13 }}>
                                            ({reviewStats.total} đánh giá)
                                        </span>
                                    </span>
                                )}
                                <span
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 5,
                                        color: '#6B7280',
                                        fontSize: 14,
                                    }}
                                >
                                    <MapPin size={14} /> {vehicle.location}
                                </span>
                            </div>
                        </div>

                        {/* Price Block */}
                        <div
                            style={{
                                background: '#F0FDF4',
                                padding: '20px 24px',
                                borderRadius: 16,
                                border: '1px solid #BBF7D0',
                            }}
                        >
                            {vehicle.discount > 0 && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                    <span
                                        style={{
                                            background: '#DC2626',
                                            color: '#fff',
                                            fontSize: 12,
                                            fontWeight: 800,
                                            padding: '2px 10px',
                                            borderRadius: 99,
                                        }}
                                    >
                                        -{vehicle.discount}% SALE
                                    </span>
                                    <span style={{ color: '#9CA3AF', fontSize: 14, textDecoration: 'line-through' }}>
                                        {vehicle.pricePerDay.toLocaleString()}đ/ngày
                                    </span>
                                </div>
                            )}
                            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4 }}>
                                <div style={{ fontSize: 32, fontWeight: 900, color: '#16A34A', lineHeight: 1 }}>
                                    {discountedPrice.toLocaleString()}đ
                                </div>
                                <div style={{ fontSize: 14, color: '#6B7280', paddingBottom: 2 }}>/ ngày</div>
                            </div>
                        </div>

                        {/* Quick Specs Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                            {[
                                { icon: <Users size={16} />, label: 'Chỗ ngồi', value: `${vehicle.seat} chỗ` },
                                {
                                    icon: <Navigation size={16} />,
                                    label: 'Hộp số',
                                    value: TRANS_LABEL[vehicle.transmission] || vehicle.transmission,
                                },
                                {
                                    icon: <Fuel size={16} />,
                                    label: 'Nhiên liệu',
                                    value: FUEL_LABEL[vehicle.fuel] || vehicle.fuel,
                                },
                                { icon: <Calendar size={16} />, label: 'Đời xe', value: vehicle.year || '—' },
                            ].map((s, i) => (
                                <div
                                    key={i}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 10,
                                        background: '#fff',
                                        padding: '12px 16px',
                                        borderRadius: 12,
                                        border: '1px solid #F3F4F6',
                                    }}
                                >
                                    <div style={{ color: '#16A34A' }}>{s.icon}</div>
                                    <div>
                                        <div
                                            style={{
                                                fontSize: 11,
                                                color: '#9CA3AF',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.5px',
                                                fontWeight: 600,
                                            }}
                                        >
                                            {s.label}
                                        </div>
                                        <div style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>{s.value}</div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Provider Overview */}
                        {vehicle.provider && (
                            <div
                                style={{
                                    background: '#fff',
                                    borderRadius: 16,
                                    border: '1px solid #E5E7EB',
                                    padding: '16px 20px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    flexWrap: 'wrap',
                                    gap: 16,
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                                    <div
                                        style={{
                                            width: 44,
                                            height: 44,
                                            borderRadius: '50%',
                                            background: 'linear-gradient(135deg, #16A34A, #4ADE80)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: '#fff',
                                            fontWeight: 800,
                                            fontSize: 18,
                                        }}
                                    >
                                        {(vehicle.provider?.name || 'P')[0].toUpperCase()}
                                    </div>
                                    <div>
                                        <div
                                            style={{ fontSize: 12, color: '#6B7280', fontWeight: 600, marginBottom: 2 }}
                                        >
                                            Chủ xe <ShieldCheck size={12} color="#16A34A" />
                                        </div>
                                        <div style={{ fontSize: 15, fontWeight: 700, color: '#111827' }}>
                                            {vehicle.provider?.name}
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    {vehicle.provider.phone && (
                                        <>
                                            <Button
                                                type="primary"
                                                size="small"
                                                onClick={() =>
                                                    window.open(
                                                        `https://zalo.me/${vehicle.provider.phone.replace(/[^0-9]/g, '')}`,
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
                                                onClick={() => (window.location.href = `tel:${vehicle.provider.phone}`)}
                                                style={{
                                                    borderColor: '#16A34A',
                                                    color: '#16A34A',
                                                    borderRadius: 8,
                                                    fontWeight: 600,
                                                }}
                                            >
                                                Gọi
                                            </Button>
                                        </>
                                    )}
                                    {/* Chat button */}
                                    {vehicle.provider?._id && (
                                        <Button
                                            size="small"
                                            icon={<MessageCircle size={12} />}
                                            onClick={async () => {
                                                if (!dataUser) {
                                                    message.warning('Bạn cần đăng nhập để nhắn tin');
                                                    navigate('/login');
                                                    return;
                                                }
                                                try {
                                                    await requestGetOrCreateConversation(vehicle.provider._id, null);
                                                    navigate('/chat');
                                                } catch {
                                                    message.error('Không thể mở chat');
                                                }
                                            }}
                                            style={{
                                                borderColor: '#7C3AED',
                                                color: '#7C3AED',
                                                borderRadius: 8,
                                                fontWeight: 600,
                                            }}
                                        >
                                            Nhắn tin
                                        </Button>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Booking Form Card */}
                        <div
                            style={{
                                background: '#fff',
                                borderRadius: 16,
                                border: '1px solid #E5E7EB',
                                overflow: 'hidden',
                                boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
                            }}
                        >
                            <div style={{ padding: '24px 28px' }}>
                                <Form form={bookingForm} layout="vertical" onFinish={onFinishBooking}>
                                    <Form.Item
                                        label={<span style={{ fontWeight: 600, fontSize: 13 }}>Thời gian thuê xe</span>}
                                        required
                                    >
                                        <DatePicker.RangePicker
                                            style={{ width: '100%', borderRadius: 10, height: 42 }}
                                            format="DD/MM/YYYY HH:mm"
                                            showTime
                                            disabledDate={(current) => {
                                                if (!current) return false;
                                                if (current < dayjs().startOf('day')) return true;
                                                return isDateBooked(current);
                                            }}
                                            onChange={(val) => setDates(val)}
                                        />
                                    </Form.Item>

                                    {previewLoading ? (
                                        <div style={{ padding: '16px 0', textAlign: 'center' }}>
                                            <Spin />
                                        </div>
                                    ) : previewData ? (
                                        <div
                                            style={{
                                                background: '#F0FDF4',
                                                border: '1px solid #DCFCE7',
                                                borderRadius: 14,
                                                padding: '16px 18px',
                                                marginBottom: 20,
                                            }}
                                        >
                                            {[
                                                {
                                                    label: 'Đơn giá',
                                                    value: `${previewData.pricePerDay.toLocaleString()}đ`,
                                                },
                                                { label: 'Số ngày thuê', value: `${previewData.totalDays} ngày` },
                                            ].map((r) => (
                                                <div
                                                    key={r.label}
                                                    style={{
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                        fontSize: 13,
                                                        color: '#4B5563',
                                                        marginBottom: 8,
                                                    }}
                                                >
                                                    <span>{r.label}</span>
                                                    <span style={{ fontWeight: 600, color: '#111827' }}>{r.value}</span>
                                                </div>
                                            ))}
                                            <div style={{ borderTop: '1px dashed #BBF7D0', margin: '10px 0' }} />

                                            {/* Tổng tiền gốc + giảm giá */}
                                            {voucherResult ? (
                                                <>
                                                    <div
                                                        style={{
                                                            display: 'flex',
                                                            justifyContent: 'space-between',
                                                            fontSize: 13,
                                                            color: '#9CA3AF',
                                                            marginBottom: 4,
                                                        }}
                                                    >
                                                        <span>Giá gốc</span>
                                                        <span style={{ textDecoration: 'line-through' }}>
                                                            {previewData.totalPrice.toLocaleString()}đ
                                                        </span>
                                                    </div>
                                                    <div
                                                        style={{
                                                            display: 'flex',
                                                            justifyContent: 'space-between',
                                                            fontSize: 13,
                                                            color: '#10B981',
                                                            fontWeight: 600,
                                                            marginBottom: 6,
                                                        }}
                                                    >
                                                        <span>🏷️ Giảm giá voucher</span>
                                                        <span>-{voucherResult.discountAmount.toLocaleString()}đ</span>
                                                    </div>
                                                    <div
                                                        style={{
                                                            display: 'flex',
                                                            justifyContent: 'space-between',
                                                            fontSize: 16,
                                                            marginBottom: 6,
                                                        }}
                                                    >
                                                        <span style={{ fontWeight: 700, color: '#111827' }}>
                                                            Tổng tiền
                                                        </span>
                                                        <span
                                                            style={{ fontWeight: 900, color: '#16A34A', fontSize: 18 }}
                                                        >
                                                            {voucherResult.finalPrice.toLocaleString()}đ
                                                        </span>
                                                    </div>
                                                    <div
                                                        style={{
                                                            display: 'flex',
                                                            justifyContent: 'space-between',
                                                            fontSize: 13,
                                                            color: '#6B7280',
                                                        }}
                                                    >
                                                        <span>Cọc trước ({previewData.depositPercent}%)</span>
                                                        <span style={{ fontWeight: 700, color: '#D97706' }}>
                                                            {Math.round(
                                                                (voucherResult.finalPrice *
                                                                    previewData.depositPercent) /
                                                                    100,
                                                            ).toLocaleString()}
                                                            đ
                                                        </span>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <div
                                                        style={{
                                                            display: 'flex',
                                                            justifyContent: 'space-between',
                                                            fontSize: 16,
                                                            marginBottom: 6,
                                                        }}
                                                    >
                                                        <span style={{ fontWeight: 700, color: '#111827' }}>
                                                            Tổng tiền
                                                        </span>
                                                        <span
                                                            style={{ fontWeight: 900, color: '#16A34A', fontSize: 18 }}
                                                        >
                                                            {previewData.totalPrice.toLocaleString()}đ
                                                        </span>
                                                    </div>
                                                    <div
                                                        style={{
                                                            display: 'flex',
                                                            justifyContent: 'space-between',
                                                            fontSize: 13,
                                                            color: '#6B7280',
                                                        }}
                                                    >
                                                        <span>Cọc trước ({previewData.depositPercent}%)</span>
                                                        <span style={{ fontWeight: 700, color: '#D97706' }}>
                                                            {previewData.depositAmount.toLocaleString()}đ
                                                        </span>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    ) : null}

                                    {previewData && (
                                        <div style={{ marginBottom: 18 }}>
                                            <ActiveVouchersWidget
                                                onApply={async (code) => {
                                                    setVoucherCode(code);
                                                    // Validate immediately after setting code
                                                    if (!previewData)
                                                        return message.warning('Vui lòng chọn ngày thuê trước');
                                                    setVoucherLoading(true);
                                                    setVoucherError('');
                                                    setVoucherResult(null);
                                                    try {
                                                        const { apiClient } = await import('../config/axiosClient');
                                                        const res = await apiClient.post('/api/vouchers/validate', {
                                                            code: code.trim().toUpperCase(),
                                                            orderTotal: previewData.totalPrice,
                                                        });
                                                        setVoucherResult(res.data.metadata);
                                                        message.success(
                                                            `Áp dụng thành công! Giảm ${res.data.metadata.discountAmount.toLocaleString('vi-VN')}đ`,
                                                        );
                                                    } catch (err) {
                                                        setVoucherError(
                                                            err.response?.data?.message || 'Mã không hợp lệ',
                                                        );
                                                        message.error(err.response?.data?.message || 'Mã không hợp lệ');
                                                    } finally {
                                                        setVoucherLoading(false);
                                                    }
                                                }}
                                            />
                                            <div
                                                style={{
                                                    fontWeight: 600,
                                                    fontSize: 13,
                                                    color: '#374151',
                                                    marginBottom: 8,
                                                }}
                                            >
                                                Mã giảm giá (tùy chọn)
                                            </div>
                                            {voucherResult ? (
                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        background: '#ECFDF5',
                                                        border: '1px solid #6EE7B7',
                                                        borderRadius: 10,
                                                        padding: '9px 14px',
                                                    }}
                                                >
                                                    <div>
                                                        <span style={{ fontWeight: 700, color: '#10B981' }}>
                                                            {voucherCode.toUpperCase()}
                                                        </span>
                                                        <span style={{ marginLeft: 8, color: '#059669', fontSize: 12 }}>
                                                            Giảm {voucherResult.discountAmount.toLocaleString('vi-VN')}đ
                                                        </span>
                                                    </div>
                                                    <Button
                                                        type="text"
                                                        onClick={handleRemoveVoucher}
                                                        size="small"
                                                        style={{ color: '#EF4444', fontWeight: 600 }}
                                                    >
                                                        × Xóa
                                                    </Button>
                                                </div>
                                            ) : (
                                                <div style={{ display: 'flex', gap: 8 }}>
                                                    <Input
                                                        placeholder="Nhập mã voucher..."
                                                        value={voucherCode}
                                                        onChange={(e) => {
                                                            setVoucherCode(e.target.value);
                                                            setVoucherError('');
                                                        }}
                                                        onPressEnter={handleApplyVoucher}
                                                        style={{
                                                            borderRadius: 10,
                                                            fontFamily: 'monospace',
                                                            fontWeight: 600,
                                                        }}
                                                        status={voucherError ? 'error' : ''}
                                                    />
                                                    <Button
                                                        onClick={handleApplyVoucher}
                                                        loading={voucherLoading}
                                                        style={{
                                                            borderRadius: 10,
                                                            background: '#6366F1',
                                                            color: '#fff',
                                                            border: 'none',
                                                            fontWeight: 600,
                                                        }}
                                                    >
                                                        Áp dụng
                                                    </Button>
                                                </div>
                                            )}
                                            {voucherError && (
                                                <div style={{ color: '#EF4444', fontSize: 12, marginTop: 5 }}>
                                                    {voucherError}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <Form.Item
                                        name="pickupLocation"
                                        label={<span style={{ fontWeight: 600, fontSize: 13 }}>Nơi nhận xe</span>}
                                        rules={[{ required: true, message: 'Chọn hoặc nhập địa điểm nhận xe' }]}
                                        extra={
                                            locationWarning ? (
                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'flex-start',
                                                        gap: 6,
                                                        marginTop: 6,
                                                        padding: '8px 12px',
                                                        background: '#FFF7ED',
                                                        border: '1px solid #FED7AA',
                                                        borderRadius: 8,
                                                    }}
                                                >
                                                    <span style={{ fontSize: 14, flexShrink: 0 }}>⚠️</span>
                                                    <span style={{ fontSize: 12, color: '#92400E', lineHeight: 1.5 }}>
                                                        Xe chỉ có sẵn tại <strong>{vehicle?.location}</strong>. Nơi nhận
                                                        xe và trả xe nên là cùng một địa điểm.
                                                    </span>
                                                </div>
                                            ) : null
                                        }
                                    >
                                        {vehicle?.pickupLocations?.length > 0 ? (
                                            <Select
                                                placeholder="Chọn điểm nhận xe..."
                                                style={{ borderRadius: 10, height: 40 }}
                                                onChange={(val) => {
                                                    bookingForm.setFieldValue('returnLocation', val);
                                                    setLocationWarning(false);
                                                }}
                                                options={vehicle.pickupLocations.map((loc) => ({
                                                    value: loc,
                                                    label: loc,
                                                }))}
                                            />
                                        ) : (
                                            <Input
                                                placeholder="Địa chỉ nhận xe..."
                                                style={{
                                                    borderRadius: 10,
                                                    height: 40,
                                                    borderColor: locationWarning ? '#F97316' : undefined,
                                                }}
                                                onChange={(e) => {
                                                    const val = e.target.value.trim();
                                                    const isMatch =
                                                        !vehicle?.location ||
                                                        val === '' ||
                                                        val.toLowerCase() === vehicle.location.toLowerCase();
                                                    setLocationWarning(!isMatch);
                                                    bookingForm.setFieldValue('returnLocation', e.target.value);
                                                }}
                                            />
                                        )}
                                    </Form.Item>

                                    <Form.Item
                                        name="returnLocation"
                                        label={<span style={{ fontWeight: 600, fontSize: 13 }}>Nơi trả xe</span>}
                                        rules={[{ required: true, message: 'Nhập địa điểm trả xe' }]}
                                    >
                                        {vehicle?.pickupLocations?.length > 0 ? (
                                            <Select
                                                placeholder="Chọn điểm trả xe..."
                                                style={{ borderRadius: 10, height: 40 }}
                                                options={vehicle.pickupLocations.map((loc) => ({
                                                    value: loc,
                                                    label: loc,
                                                }))}
                                            />
                                        ) : (
                                            <Input
                                                placeholder="Địa chỉ trả xe..."
                                                style={{
                                                    borderRadius: 10,
                                                    height: 40,
                                                    background: '#F9FAFB',
                                                    color: '#6B7280',
                                                }}
                                                readOnly
                                            />
                                        )}
                                    </Form.Item>

                                    <Form.Item
                                        name="note"
                                        label={<span style={{ fontWeight: 600, fontSize: 13 }}>Ghi chú</span>}
                                    >
                                        <Input.TextArea
                                            placeholder="Yêu cầu thêm cho chủ xe..."
                                            rows={2}
                                            style={{ borderRadius: 10 }}
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        name="paymentMethod"
                                        label={<span style={{ fontWeight: 600, fontSize: 13 }}>Phương thức cọc</span>}
                                        rules={[{ required: true, message: 'Chọn phương thức' }]}
                                        initialValue="momo"
                                    >
                                        <Radio.Group style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                                            <Radio.Button
                                                value="momo"
                                                style={{
                                                    borderRadius: 10,
                                                    flex: 1,
                                                    minWidth: 'calc(50% - 5px)',
                                                    textAlign: 'center',
                                                    height: 40,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontWeight: 600,
                                                }}
                                            >
                                                Ví MoMo
                                            </Radio.Button>
                                            <Radio.Button
                                                value="vnpay"
                                                style={{
                                                    borderRadius: 10,
                                                    flex: 1,
                                                    minWidth: 'calc(50% - 5px)',
                                                    textAlign: 'center',
                                                    height: 40,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontWeight: 600,
                                                }}
                                            >
                                                VNPAY
                                            </Radio.Button>

                                            {/* Ví hoàn cọc */}
                                            {dataUser && dataUser.walletCredit > 0 && (
                                                <Radio.Button
                                                    value="wallet"
                                                    disabled={
                                                        !previewData ||
                                                        dataUser.walletCredit < previewData.depositAmount
                                                    }
                                                    style={{
                                                        borderRadius: 10,
                                                        flex: '1 1 100%',
                                                        textAlign: 'center',
                                                        height: 40,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        fontWeight: 600,
                                                        marginTop: 4,
                                                        background:
                                                            !previewData ||
                                                            dataUser.walletCredit < previewData.depositAmount
                                                                ? '#F3F4F6'
                                                                : '#F0FDF4',
                                                        borderColor:
                                                            !previewData ||
                                                            dataUser.walletCredit < previewData.depositAmount
                                                                ? '#E5E7EB'
                                                                : '#BBF7D0',
                                                        color:
                                                            !previewData ||
                                                            dataUser.walletCredit < previewData.depositAmount
                                                                ? '#9CA3AF'
                                                                : '#16A34A',
                                                    }}
                                                >
                                                    Ví hoàn cọc — {dataUser.walletCredit.toLocaleString()}đ
                                                    {previewData &&
                                                        dataUser.walletCredit < previewData.depositAmount &&
                                                        ' (Không đủ)'}
                                                </Radio.Button>
                                            )}
                                        </Radio.Group>
                                    </Form.Item>

                                    <Button
                                        type="primary"
                                        htmlType="submit"
                                        size="large"
                                        block
                                        loading={submitLoading}
                                        disabled={!dates || !dates[0] || !dates[1]}
                                        onClick={() => {
                                            if (!dataUser) {
                                                message.warning('Bạn cần đăng nhập để đặt xe', 2);
                                                navigate('/login');
                                            }
                                        }}
                                        style={{
                                            background: 'linear-gradient(135deg, #16A34A 0%, #15803D 100%)',
                                            border: 'none',
                                            borderRadius: 12,
                                            height: 50,
                                            fontWeight: 800,
                                            fontSize: 16,
                                            marginTop: 4,
                                            boxShadow: '0 6px 18px rgba(22,163,74,0.35)',
                                        }}
                                    >
                                        {!dates || !dates[0] || !dates[1]
                                            ? 'Chọn ngày để tiếp tục'
                                            : previewData
                                              ? `Đặt xe — cọc ${previewData.depositAmount.toLocaleString()}đ`
                                              : 'Đang tính giá...'}
                                    </Button>
                                </Form>

                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'center',
                                        gap: 20,
                                        marginTop: 16,
                                        paddingTop: 16,
                                        borderTop: '1px solid #F3F4F6',
                                    }}
                                >
                                    {[
                                        { icon: <ShieldCheck size={13} />, label: 'Bảo hiểm' },
                                        { icon: <CheckCircle2 size={13} />, label: 'Xác minh xe' },
                                        { icon: <Zap size={13} />, label: 'Đặt nhanh' },
                                    ].map((b) => (
                                        <div
                                            key={b.label}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 4,
                                                fontSize: 11,
                                                color: '#6B7280',
                                                fontWeight: 600,
                                            }}
                                        >
                                            <span style={{ color: '#16A34A' }}>{b.icon}</span> {b.label}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Related Vehicles ── */}
            {relatedVehicles.length > 0 && (
                <div
                    style={{
                        background: '#fff',
                        borderTop: '1px solid #E5E7EB',
                        marginTop: 40,
                        padding: '48px 0 56px',
                    }}
                >
                    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'flex-end',
                                justifyContent: 'space-between',
                                marginBottom: 28,
                            }}
                        >
                            <div>
                                <span
                                    style={{
                                        display: 'inline-block',
                                        background: '#DCFCE7',
                                        color: '#16A34A',
                                        fontSize: 12,
                                        fontWeight: 700,
                                        padding: '3px 12px',
                                        borderRadius: 99,
                                        marginBottom: 8,
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.5px',
                                    }}
                                >
                                    Gợi ý cho bạn
                                </span>
                                <h2 style={{ fontSize: 24, fontWeight: 900, color: '#111827', margin: 0 }}>
                                    Xe tương tự bạn có thể thích
                                </h2>
                            </div>
                            <span
                                onClick={() => navigate('/vehicles')}
                                style={{
                                    fontSize: 14,
                                    color: '#16A34A',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                Xem tất cả →
                            </span>
                        </div>

                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                                gap: 20,
                            }}
                        >
                            {relatedVehicles.map((v) => {
                                const price =
                                    v.discount > 0 ? Math.round(v.pricePerDay * (1 - v.discount / 100)) : v.pricePerDay;
                                const thumb =
                                    v.thumbnail && v.thumbnail !== 'placeholder'
                                        ? v.thumbnail
                                        : 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&auto=format&fit=crop&q=60';
                                return (
                                    <div
                                        key={v._id}
                                        onClick={() => navigate(`/vehicles/${v._id}`)}
                                        style={{
                                            background: '#fff',
                                            borderRadius: 18,
                                            border: '1px solid #E5E7EB',
                                            overflow: 'hidden',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s',
                                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.transform = 'translateY(-4px)';
                                            e.currentTarget.style.boxShadow = '0 12px 28px rgba(0,0,0,0.1)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.transform = 'translateY(0)';
                                            e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)';
                                        }}
                                    >
                                        <div style={{ position: 'relative', height: 170, overflow: 'hidden' }}>
                                            <img
                                                src={thumb}
                                                alt={v.name}
                                                style={{
                                                    width: '100%',
                                                    height: '100%',
                                                    objectFit: 'cover',
                                                    transition: 'transform 0.3s',
                                                }}
                                                onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                                                onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                                            />
                                            {v.discount > 0 && (
                                                <span
                                                    style={{
                                                        position: 'absolute',
                                                        top: 10,
                                                        left: 10,
                                                        background: '#DC2626',
                                                        color: '#fff',
                                                        fontSize: 11,
                                                        fontWeight: 800,
                                                        padding: '2px 8px',
                                                        borderRadius: 99,
                                                    }}
                                                >
                                                    -{v.discount}%
                                                </span>
                                            )}
                                            <span
                                                style={{
                                                    position: 'absolute',
                                                    top: 10,
                                                    right: 10,
                                                    background: 'rgba(0,0,0,0.45)',
                                                    backdropFilter: 'blur(4px)',
                                                    color: '#fff',
                                                    fontSize: 11,
                                                    fontWeight: 600,
                                                    padding: '2px 10px',
                                                    borderRadius: 99,
                                                }}
                                            >
                                                {v.type}
                                            </span>
                                        </div>

                                        <div style={{ padding: '14px 16px 16px' }}>
                                            <div
                                                style={{
                                                    fontSize: 15,
                                                    fontWeight: 800,
                                                    color: '#111827',
                                                    marginBottom: 6,
                                                    whiteSpace: 'nowrap',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                }}
                                            >
                                                {v.name}
                                            </div>
                                            <div
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 10,
                                                    fontSize: 13,
                                                    color: '#6B7280',
                                                    marginBottom: 12,
                                                }}
                                            >
                                                {v.rating > 0 && (
                                                    <span
                                                        style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 3,
                                                            color: '#D97706',
                                                            fontWeight: 600,
                                                        }}
                                                    >
                                                        <Star size={12} fill="#EAB308" color="#EAB308" />{' '}
                                                        {v.rating.toFixed(1)}
                                                    </span>
                                                )}
                                                <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                                                    <Users size={12} /> {v.seat} chỗ
                                                </span>
                                                <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                                                    <MapPin size={12} /> {v.location?.split(',')[0]}
                                                </span>
                                            </div>
                                            <div
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                }}
                                            >
                                                <div>
                                                    <span style={{ fontSize: 18, fontWeight: 900, color: '#16A34A' }}>
                                                        {price.toLocaleString()}đ
                                                    </span>
                                                    <span style={{ fontSize: 12, color: '#9CA3AF', marginLeft: 3 }}>
                                                        /ngày
                                                    </span>
                                                    {v.discount > 0 && (
                                                        <div
                                                            style={{
                                                                fontSize: 11,
                                                                color: '#9CA3AF',
                                                                textDecoration: 'line-through',
                                                            }}
                                                        >
                                                            {v.pricePerDay.toLocaleString()}đ
                                                        </div>
                                                    )}
                                                </div>
                                                <div
                                                    style={{
                                                        background: '#F0FDF4',
                                                        border: '1px solid #BBF7D0',
                                                        borderRadius: 8,
                                                        padding: '4px 10px',
                                                        fontSize: 12,
                                                        color: '#16A34A',
                                                        fontWeight: 700,
                                                    }}
                                                >
                                                    Thuê ngay
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                @media (max-width: 768px) {
                    .responsive-grid { grid-template-columns: 1fr !important; }
                    .gallery-thumbs { padding-bottom: 10px; }
                }
                .gallery-thumbs::-webkit-scrollbar { height: 6px; }
                .gallery-thumbs::-webkit-scrollbar-track { background: #f1f1f1; border-radius: 4px; }
                .gallery-thumbs::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 4px; }
            `}</style>
        </div>
    );
}
