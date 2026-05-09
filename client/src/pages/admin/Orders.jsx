import { useState, useEffect } from 'react';
import {
    Table,
    Tag,
    Button,
    Space,
    Select,
    Input,
    Modal,
    message,
    Avatar,
    Tooltip,
    Badge,
    Drawer,
    Descriptions,
} from 'antd';
import { ClipboardList, Search, Eye, RefreshCw, Car, User, Calendar, CreditCard, MapPin, AlertCircle } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { apiClient } from '../../config/axiosClient';
import dayjs from 'dayjs';

const STATUS_OPTIONS = [
    { value: 'all', label: 'Tất cả trạng thái' },
    { value: 'pending', label: 'Chờ xác nhận' },
    { value: 'confirmed', label: 'Đã xác nhận' },
    { value: 'preparing', label: 'Đang chuẩn bị' },
    { value: 'in_progress', label: 'Đang thuê' },
    { value: 'completed', label: 'Hoàn thành' },
    { value: 'cancelled', label: 'Đã huỷ' },
];

const PAYMENT_OPTIONS = [
    { value: 'all', label: 'Mọi thanh toán' },
    { value: 'pending', label: 'Chưa thanh toán' },
    { value: 'deposited', label: 'Đã đặt cọc' },
    { value: 'paid', label: 'Đã thanh toán đủ' },
    { value: 'failed', label: 'Thanh toán lỗi' },
];

const STATUS_CONFIG = {
    pending: { color: 'orange', label: 'Chờ xác nhận' },
    confirmed: { color: 'blue', label: 'Đã xác nhận' },
    preparing: { color: 'geekblue', label: 'Đang chuẩn bị' },
    in_progress: { color: 'purple', label: 'Đang thuê' },
    completed: { color: 'green', label: 'Hoàn thành' },
    cancelled: { color: 'red', label: 'Đã huỷ' },
};

const PAYMENT_CONFIG = {
    pending: { color: 'default', label: 'Chưa TT' },
    deposited: { color: 'warning', label: 'Đặt cọc' },
    paid: { color: 'success', label: 'Đã TT đủ' },
    failed: { color: 'error', label: 'Lỗi TT' },
};

function formatVND(n) {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n || 0);
}

export default function AdminOrders() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [payFilter, setPayFilter] = useState('all');

    const [detail, setDetail] = useState(null);
    const [drawerOpen, setDrawerOpen] = useState(false);

    const [updatingId, setUpdatingId] = useState(null);

    useEffect(() => {
        loadBookings();
    }, [statusFilter, payFilter]);

    const loadBookings = async () => {
        try {
            setLoading(true);
            const params = {};
            if (statusFilter !== 'all') params.status = statusFilter;
            if (payFilter !== 'all') params.paymentStatus = payFilter;
            if (search) params.search = search;

            const res = await apiClient.get('/api/bookings/admin/all', { params });
            setBookings(res.data.metadata || []);
        } catch {
            message.error('Lỗi khi tải danh sách đơn thuê');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = () => loadBookings();

    const handleStatusChange = async (bookingId, newStatus) => {
        try {
            setUpdatingId(bookingId);
            await apiClient.put(`/api/bookings/admin/${bookingId}/status`, { status: newStatus });
            message.success('Cập nhật trạng thái thành công');
            loadBookings();
        } catch (err) {
            message.error(err.response?.data?.message || 'Lỗi khi cập nhật trạng thái');
        } finally {
            setUpdatingId(null);
        }
    };

    const openDetail = (record) => {
        setDetail(record);
        setDrawerOpen(true);
    };

    // Quick stats
    const total = bookings.length;
    const stats = {
        pending: bookings.filter((b) => b.status === 'pending').length,
        in_progress: bookings.filter((b) => b.status === 'in_progress').length,
        completed: bookings.filter((b) => b.status === 'completed').length,
        revenue: bookings.filter((b) => b.status === 'completed').reduce((s, b) => s + (b.totalPrice || 0), 0),
    };

    const columns = [
        {
            title: 'Đơn thuê',
            key: 'order',
            width: 200,
            render: (_, r) => (
                <div>
                    <div style={{ fontWeight: 700, fontSize: 12, color: '#6B7280', fontFamily: 'monospace' }}>
                        #{r._id?.slice(-8).toUpperCase()}
                    </div>
                    <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 2 }}>
                        {dayjs(r.createdAt).format('DD/MM/YYYY HH:mm')}
                    </div>
                </div>
            ),
        },
        {
            title: 'Khách hàng',
            key: 'user',
            render: (_, r) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Avatar size={32} src={r.user?.avatar} style={{ background: '#10B981', flexShrink: 0 }}>
                        {r.user?.fullName?.[0] || 'U'}
                    </Avatar>
                    <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{r.user?.fullName || '—'}</div>
                        <div style={{ fontSize: 11, color: '#9CA3AF' }}>{r.user?.email}</div>
                    </div>
                </div>
            ),
        },
        {
            title: 'Xe thuê',
            key: 'vehicle',
            render: (_, r) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <img
                        src={r.vehicle?.thumbnail}
                        alt=""
                        style={{
                            width: 48,
                            height: 32,
                            objectFit: 'cover',
                            borderRadius: 6,
                            border: '1px solid #E5E7EB',
                        }}
                        onError={(e) => (e.target.style.display = 'none')}
                    />
                    <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{r.vehicle?.name || '—'}</div>
                        <div style={{ fontSize: 11, color: '#9CA3AF' }}>{r.vehicle?.brand}</div>
                    </div>
                </div>
            ),
        },
        {
            title: 'Thời gian',
            key: 'dates',
            render: (_, r) => (
                <div style={{ fontSize: 12 }}>
                    <div>
                        <span>{dayjs(r.startDate).format('DD/MM/YY')}</span>
                        {' '}
                        <span style={{ color: '#2563EB', fontWeight: 600 }}>
                            {dayjs(r.startDate).format('HH:mm')}
                        </span>
                        {' →'}
                    </div>
                    <div>
                        <span>{dayjs(r.endDate).format('DD/MM/YY')}</span>
                        {' '}
                        <span style={{ color: '#DC2626', fontWeight: 600 }}>
                            {dayjs(r.endDate).format('HH:mm')}
                        </span>
                    </div>
                    <div style={{ color: '#6B7280' }}>{r.totalDays} ngày</div>
                </div>
            ),
        },
        {
            title: 'Tổng tiền',
            key: 'price',
            render: (_, r) => (
                <div>
                    <div style={{ fontWeight: 700, color: '#111827' }}>{formatVND(r.totalPrice)}</div>
                    <Badge
                        status={PAYMENT_CONFIG[r.paymentStatus]?.color || 'default'}
                        text={<span style={{ fontSize: 11 }}>{PAYMENT_CONFIG[r.paymentStatus]?.label}</span>}
                    />
                </div>
            ),
        },
        {
            title: 'Trạng thái',
            key: 'status',
            render: (_, r) => (
                <Select
                    value={r.status}
                    size="small"
                    loading={updatingId === r._id}
                    onChange={(v) => {
                        Modal.confirm({
                            title: 'Xác nhận thay đổi?',
                            content: `Chuyển từ "${STATUS_CONFIG[r.status]?.label}" → "${STATUS_CONFIG[v]?.label}"?`,
                            onOk: () => handleStatusChange(r._id, v),
                            okText: 'Xác nhận',
                            cancelText: 'Hủy',
                        });
                    }}
                    style={{ width: 145 }}
                    options={STATUS_OPTIONS.filter((o) => o.value !== 'all').map((o) => ({
                        ...o,
                        label: (
                            <Tag color={STATUS_CONFIG[o.value]?.color} style={{ margin: 0 }}>
                                {o.label}
                            </Tag>
                        ),
                    }))}
                />
            ),
        },
        {
            title: '',
            key: 'actions',
            width: 60,
            render: (_, r) => (
                <Tooltip title="Xem chi tiết">
                    <Button type="text" icon={<Eye size={16} />} onClick={() => openDetail(r)} />
                </Tooltip>
            ),
        },
    ];

    return (
        <AdminLayout>
            <div style={{ padding: '24px 32px' }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                    <div
                        style={{
                            width: 44,
                            height: 44,
                            borderRadius: '50%',
                            background: '#EFF6FF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <ClipboardList size={22} color="#3B82F6" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: 0 }}>Quản lý Đơn thuê</h1>
                        <p style={{ color: '#6B7280', margin: 0, fontSize: 13 }}>
                            Theo dõi và điều phối tất cả đơn thuê xe
                        </p>
                    </div>
                </div>

                {/* Quick stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
                    {[
                        {
                            label: 'Tổng đơn',
                            value: total,
                            color: '#6366F1',
                            bg: '#EEF2FF',
                            icon: <ClipboardList size={18} />,
                        },
                        {
                            label: 'Chờ xác nhận',
                            value: stats.pending,
                            color: '#F59E0B',
                            bg: '#FFFBEB',
                            icon: <Calendar size={18} />,
                        },
                        {
                            label: 'Đang thuê',
                            value: stats.in_progress,
                            color: '#8B5CF6',
                            bg: '#F5F3FF',
                            icon: <Car size={18} />,
                        },
                        {
                            label: 'Doanh thu (hoàn tất)',
                            value: formatVND(stats.revenue),
                            color: '#10B981',
                            bg: '#ECFDF5',
                            icon: <CreditCard size={18} />,
                            small: true,
                        },
                    ].map((s) => (
                        <div
                            key={s.label}
                            style={{
                                background: s.bg,
                                borderRadius: 16,
                                padding: '16px 20px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 12,
                            }}
                        >
                            <div style={{ color: s.color }}>{s.icon}</div>
                            <div>
                                <div style={{ fontSize: s.small ? 15 : 22, fontWeight: 800, color: s.color }}>
                                    {s.value}
                                </div>
                                <div style={{ fontSize: 12, color: '#6B7280' }}>{s.label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Filters */}
                <div
                    style={{
                        background: '#fff',
                        borderRadius: 16,
                        padding: '16px 20px',
                        marginBottom: 16,
                        boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                        display: 'flex',
                        gap: 12,
                        flexWrap: 'wrap',
                        alignItems: 'center',
                    }}
                >
                    <Input
                        prefix={<Search size={14} color="#9CA3AF" />}
                        placeholder="Tìm tên khách hàng, email, tên xe..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onPressEnter={handleSearch}
                        allowClear
                        style={{ width: 280, borderRadius: 8 }}
                    />
                    <Select
                        value={statusFilter}
                        onChange={setStatusFilter}
                        style={{ width: 180 }}
                        options={STATUS_OPTIONS}
                    />
                    <Select
                        value={payFilter}
                        onChange={setPayFilter}
                        style={{ width: 180 }}
                        options={PAYMENT_OPTIONS}
                    />
                    <Button icon={<RefreshCw size={14} />} onClick={loadBookings}>
                        Làm mới
                    </Button>
                </div>

                {/* Table */}
                <div
                    style={{
                        background: '#fff',
                        borderRadius: 16,
                        boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                        overflow: 'hidden',
                    }}
                >
                    <Table
                        columns={columns}
                        dataSource={bookings}
                        rowKey="_id"
                        loading={loading}
                        pagination={{ pageSize: 15, showSizeChanger: false, showTotal: (t) => `${t} đơn thuê` }}
                        scroll={{ x: 900 }}
                        size="middle"
                    />
                </div>

                {/* Detail Drawer */}
                <Drawer
                    title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <ClipboardList size={18} />
                            Chi tiết Đơn thuê #{detail?._id?.slice(-8).toUpperCase()}
                        </div>
                    }
                    open={drawerOpen}
                    onClose={() => setDrawerOpen(false)}
                    width={500}
                >
                    {detail && (
                        <Space direction="vertical" size="large" style={{ width: '100%' }}>
                            {/* Status */}
                            <Tag
                                color={STATUS_CONFIG[detail.status]?.color}
                                style={{ fontSize: 14, padding: '4px 12px' }}
                            >
                                {STATUS_CONFIG[detail.status]?.label}
                            </Tag>

                            {/* Vehicle */}
                            <div>
                                <div
                                    style={{
                                        fontWeight: 700,
                                        color: '#374151',
                                        marginBottom: 8,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 6,
                                    }}
                                >
                                    <Car size={16} /> Xe thuê
                                </div>
                                <div
                                    style={{
                                        display: 'flex',
                                        gap: 12,
                                        alignItems: 'center',
                                        background: '#F9FAFB',
                                        padding: 12,
                                        borderRadius: 10,
                                    }}
                                >
                                    <img
                                        src={detail.vehicle?.thumbnail}
                                        alt=""
                                        style={{ width: 80, height: 54, objectFit: 'cover', borderRadius: 8 }}
                                        onError={(e) => (e.target.style.display = 'none')}
                                    />
                                    <div>
                                        <div style={{ fontWeight: 700 }}>{detail.vehicle?.name}</div>
                                        <div style={{ color: '#6B7280', fontSize: 13 }}>{detail.vehicle?.brand}</div>
                                        <div
                                            style={{
                                                color: '#6B7280',
                                                fontSize: 12,
                                                display: 'flex',
                                                gap: 4,
                                                alignItems: 'center',
                                            }}
                                        >
                                            <MapPin size={12} />
                                            {detail.vehicle?.location}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Customer */}
                            <div>
                                <div
                                    style={{
                                        fontWeight: 700,
                                        color: '#374151',
                                        marginBottom: 8,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 6,
                                    }}
                                >
                                    <User size={16} /> Khách hàng
                                </div>
                                <Descriptions column={1} size="small" bordered>
                                    <Descriptions.Item label="Họ tên">{detail.user?.fullName}</Descriptions.Item>
                                    <Descriptions.Item label="Email">{detail.user?.email}</Descriptions.Item>
                                    <Descriptions.Item label="SĐT">{detail.user?.phone || '—'}</Descriptions.Item>
                                </Descriptions>
                            </div>

                            {/* Booking Info */}
                            <div>
                                <div
                                    style={{
                                        fontWeight: 700,
                                        color: '#374151',
                                        marginBottom: 8,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 6,
                                    }}
                                >
                                    <Calendar size={16} /> Thời gian & Giá
                                </div>
                                <Descriptions column={1} size="small" bordered>
                                    <Descriptions.Item label="Ngày bắt đầu">
                                        {dayjs(detail.startDate).format('DD/MM/YYYY')}
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Giờ bắt đầu">
                                        <strong style={{ color: '#2563EB' }}>
                                            {dayjs(detail.startDate).format('HH:mm')}
                                        </strong>
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Ngày trả xe">
                                        {dayjs(detail.endDate).format('DD/MM/YYYY')}
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Giờ trả xe">
                                        <strong style={{ color: '#DC2626' }}>
                                            {dayjs(detail.endDate).format('HH:mm')}
                                        </strong>
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Số ngày">{detail.totalDays} ngày</Descriptions.Item>
                                    <Descriptions.Item label="Giá / ngày">
                                        {formatVND(detail.pricePerDay)}
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Đặt cọc (30%)">
                                        {formatVND(detail.depositAmount)}
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Còn lại">
                                        {formatVND(detail.remainingAmount)}
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Tổng cộng">
                                        <strong style={{ color: '#10B981' }}>{formatVND(detail.totalPrice)}</strong>
                                    </Descriptions.Item>
                                </Descriptions>
                            </div>

                            {/* Payment */}
                            <div>
                                <div
                                    style={{
                                        fontWeight: 700,
                                        color: '#374151',
                                        marginBottom: 8,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 6,
                                    }}
                                >
                                    <CreditCard size={16} /> Thanh toán
                                </div>
                                <Descriptions column={1} size="small" bordered>
                                    <Descriptions.Item label="Phương thức">
                                        {detail.paymentMethod?.toUpperCase()}
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Trạng thái TT">
                                        <Badge
                                            status={PAYMENT_CONFIG[detail.paymentStatus]?.color}
                                            text={PAYMENT_CONFIG[detail.paymentStatus]?.label}
                                        />
                                    </Descriptions.Item>
                                </Descriptions>
                            </div>

                            {/* Cancellation & Refund Info */}
                            {detail.status === 'cancelled' && (
                                <div>
                                    <div
                                        style={{
                                            fontWeight: 700,
                                            color: '#DC2626',
                                            marginBottom: 8,
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 6,
                                        }}
                                    >
                                        <AlertCircle size={16} /> Thông tin hủy & Hoàn tiền
                                    </div>
                                    <div
                                        style={{
                                            background: '#FEF2F2',
                                            border: '1px solid #FECACA',
                                            borderRadius: 12,
                                            padding: '14px 16px',
                                        }}
                                    >
                                        <Descriptions column={1} size="small">
                                            <Descriptions.Item label="Người hủy">
                                                <span style={{ fontWeight: 600 }}>
                                                    {detail.cancelledBy === 'user' ? '👤 Khách hàng'
                                                        : detail.cancelledBy === 'provider' ? '🚗 Chủ xe'
                                                        : '🛡️ Admin'}
                                                </span>
                                            </Descriptions.Item>
                                            {detail.cancelledAt && (
                                                <Descriptions.Item label="Thời gian hủy">
                                                    {dayjs(detail.cancelledAt).format('DD/MM/YYYY HH:mm')}
                                                </Descriptions.Item>
                                            )}
                                            {detail.cancelReason && (
                                                <Descriptions.Item label="Lý do">
                                                    {detail.cancelReason}
                                                </Descriptions.Item>
                                            )}
                                            <Descriptions.Item label="Phí phạt">
                                                <span style={{ color: '#DC2626', fontWeight: 600 }}>
                                                    {detail.penaltyPercent > 0
                                                        ? `${detail.penaltyPercent}% — ${formatVND(detail.penaltyAmount)}`
                                                        : 'Miễn phí'}
                                                </span>
                                            </Descriptions.Item>
                                            <Descriptions.Item label="Hoàn tiền vào ví">
                                                {detail.refundAmount > 0 ? (
                                                    <span style={{
                                                        fontWeight: 700,
                                                        color: '#16A34A',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 4,
                                                    }}>
                                                        ✅ {formatVND(detail.refundAmount)}
                                                        <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 400 }}>
                                                            (đã vào ví khách, dùng cho lần đặt sau)
                                                        </span>
                                                    </span>
                                                ) : (
                                                    <span style={{ color: '#6B7280' }}>Không hoàn tiền</span>
                                                )}
                                            </Descriptions.Item>
                                        </Descriptions>
                                    </div>
                                </div>
                            )}

                            {detail.note && (
                                <div>
                                    <div style={{ fontWeight: 700, color: '#374151', marginBottom: 6 }}>Ghi chú</div>
                                    <div
                                        style={{
                                            background: '#FEF9C3',
                                            borderRadius: 8,
                                            padding: 10,
                                            fontSize: 13,
                                            color: '#713F12',
                                        }}
                                    >
                                        {detail.note}
                                    </div>
                                </div>
                            )}

                            {/* Update Status */}
                            <div style={{ borderTop: '1px solid #F3F4F6', paddingTop: 16 }}>
                                <div style={{ fontWeight: 700, color: '#374151', marginBottom: 10 }}>
                                    Cập nhật trạng thái
                                </div>
                                <Select
                                    value={detail.status}
                                    style={{ width: '100%' }}
                                    options={STATUS_OPTIONS.filter((o) => o.value !== 'all')}
                                    onChange={(v) => {
                                        Modal.confirm({
                                            title: 'Xác nhận thay đổi?',
                                            content: `Chuyển trạng thái → "${STATUS_CONFIG[v]?.label}"?`,
                                            onOk: async () => {
                                                await handleStatusChange(detail._id, v);
                                                setDetail((prev) => ({ ...prev, status: v }));
                                            },
                                            okText: 'Xác nhận',
                                            cancelText: 'Hủy',
                                        });
                                    }}
                                />
                            </div>
                        </Space>
                    )}
                </Drawer>
            </div>
        </AdminLayout>
    );
}
