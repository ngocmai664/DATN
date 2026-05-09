import { useState, useEffect } from 'react';
import {
    Table,
    Tag,
    Button,
    Input,
    Select,
    Modal,
    Space,
    Tooltip,
    Switch,
    Drawer,
    Descriptions,
    Image,
    message,
    Pagination,
} from 'antd';
import {
    Car,
    Search,
    Eye,
    Trash2,
    Star,
    ToggleLeft,
    RefreshCw,
    MapPin,
    Zap,
    Users,
    DollarSign,
    Filter,
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { apiClient } from '../../config/axiosClient';
import dayjs from 'dayjs';

/* ─── Config ─── */
const FUEL_LABEL = { xang: 'Xăng', dien: 'Điện', hybrid: 'Hybrid' };

const STATUS_CONFIG = {
    available: { color: '#10B981', bg: '#ECFDF5', border: '#6EE7B7', label: 'Có sẵn' },
    booked: { color: '#F59E0B', bg: '#FFFBEB', border: '#FCD34D', label: 'Đang thuê' },
    maintenance: { color: '#EF4444', bg: '#FEF2F2', border: '#FCA5A5', label: 'Bảo dưỡng' },
};

const TYPE_OPTIONS = [
    { value: 'all', label: 'Tất cả loại' },
    { value: 'SUV', label: 'SUV' },
    { value: 'Sedan', label: 'Sedan' },
    { value: 'Hatchback', label: 'Hatchback' },
    { value: 'Truck', label: 'Truck' },
    { value: 'Van', label: 'Van' },
];

const STATUS_FILTER = [
    { value: 'all', label: 'Tất cả trạng thái' },
    { value: 'available', label: 'Có sẵn' },
    { value: 'booked', label: 'Đang thuê' },
    { value: 'maintenance', label: 'Bảo dưỡng' },
];

function formatVND(n) {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n || 0);
}

const PAGE_SIZE_OPTIONS = [10, 20, 50];

export default function AdminVehicles() {
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [detail, setDetail] = useState(null);
    const [stats, setStats] = useState({ total: 0, available: 0, renting: 0, maintenance: 0 });
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [total, setTotal] = useState(0);

    useEffect(() => {
        setCurrentPage(1);
        loadVehicles(1, pageSize);
    }, [typeFilter, statusFilter]);

    const loadVehicles = async (page = currentPage, size = pageSize) => {
        try {
            setLoading(true);
            const params = { page, limit: size };
            if (typeFilter !== 'all') params.type = typeFilter;
            if (statusFilter !== 'all') params.status = statusFilter;
            if (search) params.search = search;
            const res = await apiClient.get('/api/vehicles/admin/all', { params });
            const data = res.data.metadata || {};
            const list = data.vehicles || (Array.isArray(data) ? data : []);
            setVehicles(list);
            if (data.stats) setStats(data.stats);
            // Nếu backend trả total/pagination thì dùng, ngược lại estimate
            const serverTotal = data.total ?? data.pagination?.total ?? null;
            setTotal(
                serverTotal !== null
                    ? serverTotal
                    : list.length < size
                      ? (page - 1) * size + list.length
                      : page * size + 1,
            );
        } catch {
            message.error('Lỗi tải danh sách xe');
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (page, size) => {
        setCurrentPage(page);
        setPageSize(size);
        loadVehicles(page, size);
    };

    const handleSearch = () => {
        setCurrentPage(1);
        loadVehicles(1, pageSize);
    };

    const handleToggleActive = async (id, currentActive) => {
        try {
            await apiClient.patch(`/api/vehicles/admin/${id}/toggle-active`);
            message.success(currentActive ? 'Đã ẩn xe' : 'Đã hiển thị xe');
            loadVehicles();
        } catch {
            message.error('Thao tác thất bại');
        }
    };

    const handleToggleFeatured = async (id) => {
        try {
            await apiClient.patch(`/api/vehicles/admin/${id}/toggle-featured`);
            message.success('Đã cập nhật trạng thái nổi bật');
            loadVehicles();
        } catch {
            message.error('Thao tác thất bại');
        }
    };

    const handleDelete = (record) => {
        Modal.confirm({
            title: 'Xóa xe khỏi hệ thống?',
            content: `Bạn có chắc muốn xóa xe "${record.name}"? Hành động này không thể hoàn tác.`,
            okText: 'Xóa',
            cancelText: 'Hủy',
            okButtonProps: { danger: true },
            centered: true,
            onOk: async () => {
                try {
                    await apiClient.delete(`/api/vehicles/admin/${record._id}`);
                    message.success('Đã xóa xe thành công');
                    loadVehicles();
                } catch {
                    message.error('Xóa xe thất bại');
                }
            },
        });
    };

    const columns = [
        {
            title: 'Xe',
            key: 'vehicle',
            width: 260,
            render: (_, r) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ position: 'relative', flexShrink: 0 }}>
                        <img
                            src={r.thumbnail}
                            alt=""
                            style={{
                                width: 72,
                                height: 48,
                                objectFit: 'cover',
                                borderRadius: 10,
                                border: '1px solid #E5E7EB',
                            }}
                            onError={(e) => {
                                e.target.style.display = 'none';
                            }}
                        />
                        {r.isFeatured && (
                            <span
                                style={{
                                    position: 'absolute',
                                    top: -6,
                                    right: -6,
                                    background: '#F59E0B',
                                    borderRadius: '50%',
                                    width: 18,
                                    height: 18,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <Star size={10} color="#fff" fill="#fff" />
                            </span>
                        )}
                    </div>
                    <div>
                        <div style={{ fontWeight: 700, fontSize: 14, color: '#111827' }}>{r.name}</div>
                        <div style={{ fontSize: 12, color: '#6B7280' }}>
                            {r.brand} · {r.year || '—'}
                        </div>
                    </div>
                </div>
            ),
        },
        {
            title: 'Nhà cung cấp',
            key: 'provider',
            render: (_, r) => (
                <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{r.provider?.name || '—'}</div>
                    <div style={{ fontSize: 11, color: '#9CA3AF', display: 'flex', gap: 3, alignItems: 'center' }}>
                        <MapPin size={10} />
                        {r.location}
                    </div>
                </div>
            ),
        },
        {
            title: 'Loại / Ghế',
            key: 'type',
            render: (_, r) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'nowrap' }}>
                    <Tag
                        color="blue"
                        style={{
                            borderRadius: 20,
                            margin: 0,
                            lineHeight: '22px',
                            height: 26,
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '0 10px',
                        }}
                    >
                        {r.type}
                    </Tag>
                    <Tag
                        style={{
                            borderRadius: 20,
                            margin: 0,
                            color: '#6B7280',
                            borderColor: '#E5E7EB',
                            lineHeight: '22px',
                            height: 26,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: '0 10px',
                        }}
                    >
                        <Users size={10} />
                        {r.seat} chỗ
                    </Tag>
                </div>
            ),
        },
        {
            title: 'Giá / ngày',
            key: 'price',
            render: (_, r) => (
                <div>
                    <div style={{ fontWeight: 700, color: '#10B981', fontSize: 14 }}>
                        {formatVND(r.pricePerDay * (1 - (r.discount || 0) / 100))}
                    </div>
                    {r.discount > 0 && <div style={{ fontSize: 11, color: '#EF4444' }}>-{r.discount}% KM</div>}
                </div>
            ),
        },
        {
            title: 'Trạng thái',
            key: 'status',
            render: (_, r) => {
                const cfg = STATUS_CONFIG[r.status] || {};
                return (
                    <div
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            padding: '3px 10px',
                            borderRadius: 20,
                            fontSize: 12,
                            fontWeight: 600,
                            background: cfg.bg,
                            border: `1px solid ${cfg.border}`,
                            color: cfg.color,
                        }}
                    >
                        {cfg.label}
                    </div>
                );
            },
        },
        {
            title: 'Hiển thị',
            key: 'isActive',
            render: (_, r) => (
                <Tooltip title={r.isActive ? 'Đang hiển thị — click để ẩn' : 'Đang ẩn — click để hiển thị'}>
                    <Switch
                        checked={r.isActive !== false}
                        size="small"
                        style={{ background: r.isActive !== false ? '#10B981' : '#D1D5DB' }}
                        onChange={() => handleToggleActive(r._id, r.isActive !== false)}
                    />
                </Tooltip>
            ),
        },
        {
            title: 'Hành động',
            key: 'actions',
            width: 120,
            render: (_, r) => (
                <Space size={4}>
                    <Tooltip title="Xem chi tiết">
                        <Button
                            type="text"
                            size="small"
                            icon={<Eye size={15} />}
                            style={{ color: '#6B7280' }}
                            onClick={() => setDetail(r)}
                        />
                    </Tooltip>
                    <Tooltip title={r.isFeatured ? 'Bỏ nổi bật' : 'Đánh dấu nổi bật'}>
                        <Button
                            type="text"
                            size="small"
                            icon={<Star size={15} fill={r.isFeatured ? '#F59E0B' : 'none'} />}
                            style={{ color: r.isFeatured ? '#F59E0B' : '#9CA3AF' }}
                            onClick={() => handleToggleFeatured(r._id)}
                        />
                    </Tooltip>
                    <Tooltip title="Xóa xe">
                        <Button
                            type="text"
                            size="small"
                            danger
                            icon={<Trash2 size={15} />}
                            onClick={() => handleDelete(r)}
                        />
                    </Tooltip>
                </Space>
            ),
        },
    ];

    return (
        <AdminLayout>
            <div style={{ padding: '24px 32px' }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
                    <div
                        style={{
                            width: 48,
                            height: 48,
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #6366F1, #4F46E5)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 4px 12px rgba(99,102,241,0.35)',
                        }}
                    >
                        <Car size={22} color="#fff" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: 0 }}>Quản lý Xe</h1>
                        <p style={{ color: '#6B7280', margin: 0, fontSize: 13 }}>
                            Xem, ẩn/hiện và quản lý tất cả xe của các nhà cung cấp
                        </p>
                    </div>
                </div>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
                    {[
                        {
                            label: 'Tổng xe',
                            value: stats.total,
                            color: '#6366F1',
                            bg: '#EEF2FF',
                            icon: <Car size={20} />,
                        },
                        {
                            label: 'Có sẵn',
                            value: stats.available,
                            color: '#10B981',
                            bg: '#ECFDF5',
                            icon: <Zap size={20} />,
                        },
                        {
                            label: 'Đang thuê',
                            value: stats.renting,
                            color: '#F59E0B',
                            bg: '#FFFBEB',
                            icon: <Users size={20} />,
                        },
                        {
                            label: 'Bảo dưỡng',
                            value: stats.maintenance,
                            color: '#EF4444',
                            bg: '#FEF2F2',
                            icon: <RefreshCw size={20} />,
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
                                gap: 14,
                            }}
                        >
                            <div style={{ color: s.color }}>{s.icon}</div>
                            <div>
                                <div style={{ fontSize: 26, fontWeight: 800, color: s.color, lineHeight: 1 }}>
                                    {s.value}
                                </div>
                                <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>{s.label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Filter bar */}
                <div
                    style={{
                        background: '#fff',
                        borderRadius: 16,
                        padding: '14px 20px',
                        marginBottom: 16,
                        boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                        display: 'flex',
                        gap: 12,
                        alignItems: 'center',
                        overflowX: 'auto',
                        overflowY: 'hidden',
                        scrollbarWidth: 'thin',
                        scrollbarColor: '#E5E7EB transparent',
                        WebkitOverflowScrolling: 'touch',
                    }}
                >
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', minWidth: 'max-content' }}>
                        <Input
                            prefix={<Search size={14} color="#9CA3AF" />}
                            placeholder="Tìm tên xe, thương hiệu, địa điểm..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onPressEnter={handleSearch}
                            allowClear
                            onClear={() => {
                                setSearch('');
                                setTimeout(() => handleSearch(), 0);
                            }}
                            style={{ width: 260, borderRadius: 10, flexShrink: 0 }}
                        />
                        <Select
                            value={typeFilter}
                            onChange={(v) => {
                                setTypeFilter(v);
                            }}
                            style={{ width: 160, flexShrink: 0 }}
                            options={TYPE_OPTIONS}
                        />
                        <Select
                            value={statusFilter}
                            onChange={(v) => {
                                setStatusFilter(v);
                            }}
                            style={{ width: 180, flexShrink: 0 }}
                            options={STATUS_FILTER}
                        />
                        <Button
                            icon={<Search size={14} />}
                            type="primary"
                            onClick={handleSearch}
                            style={{ borderRadius: 10, flexShrink: 0, background: '#6366F1', border: 'none' }}
                        >
                            Tìm kiếm
                        </Button>
                        <Button
                            icon={<RefreshCw size={14} />}
                            onClick={() => {
                                setSearch('');
                                setTypeFilter('all');
                                setStatusFilter('all');
                                setCurrentPage(1);
                                loadVehicles(1, pageSize);
                            }}
                            style={{ borderRadius: 10, flexShrink: 0 }}
                        >
                            Đặt lại
                        </Button>
                    </div>
                </div>

                {/* Table */}
                <div
                    style={{
                        background: '#fff',
                        borderRadius: 16,
                        overflow: 'hidden',
                        boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                    }}
                >
                    <Table
                        columns={columns}
                        dataSource={vehicles}
                        rowKey="_id"
                        loading={loading}
                        size="middle"
                        pagination={false}
                        scroll={{ x: 900 }}
                        locale={{ emptyText: 'Không có xe nào' }}
                    />

                    {/* Custom Pagination */}
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '16px 20px',
                            borderTop: '1px solid #F3F4F6',
                            flexWrap: 'wrap',
                            gap: 12,
                        }}
                    >
                        <span style={{ fontSize: 13, color: '#6B7280' }}>
                            Hiển thị{' '}
                            <strong style={{ color: '#111827' }}>
                                {Math.min((currentPage - 1) * pageSize + 1, total)}–
                                {Math.min(currentPage * pageSize, total)}
                            </strong>{' '}
                            trong tổng số <strong style={{ color: '#111827' }}>{total}</strong> xe
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <span style={{ fontSize: 13, color: '#6B7280' }}>Số hàng:</span>
                            <Select
                                value={pageSize}
                                onChange={(size) => handlePageChange(1, size)}
                                style={{ width: 80 }}
                                size="small"
                                options={PAGE_SIZE_OPTIONS.map((s) => ({ value: s, label: s }))}
                            />
                            <Pagination
                                current={currentPage}
                                total={total}
                                pageSize={pageSize}
                                onChange={handlePageChange}
                                showSizeChanger={false}
                                showQuickJumper
                                style={{ margin: 0 }}
                            />
                        </div>
                    </div>
                </div>

                {/* Detail Drawer */}
                <Drawer
                    title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Car size={18} /> Chi tiết Xe
                        </div>
                    }
                    open={!!detail}
                    onClose={() => setDetail(null)}
                    width={480}
                >
                    {detail && (
                        <Space direction="vertical" size="large" style={{ width: '100%' }}>
                            {/* Images Gallery */}
                            <div style={{ borderRadius: 16, overflow: 'hidden' }}>
                                <Image.PreviewGroup>
                                    <Space direction="vertical" style={{ width: '100%' }}>
                                        {/* Main image */}
                                        <Image
                                            src={detail.thumbnail}
                                            alt={detail.name}
                                            style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 16 }}
                                        />
                                        {/* Extra images */}
                                        {detail.images &&
                                            detail.images.filter((img) => img !== detail.thumbnail).length > 0 && (
                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        gap: 8,
                                                        overflowX: 'auto',
                                                        paddingBottom: 4,
                                                    }}
                                                >
                                                    {detail.images
                                                        .filter((img) => img !== detail.thumbnail)
                                                        .map((img, i) => (
                                                            <Image
                                                                key={i}
                                                                src={img}
                                                                alt={`${detail.name} - ${i + 1}`}
                                                                style={{
                                                                    width: 80,
                                                                    height: 60,
                                                                    objectFit: 'cover',
                                                                    borderRadius: 8,
                                                                    flexShrink: 0,
                                                                }}
                                                            />
                                                        ))}
                                                </div>
                                            )}
                                    </Space>
                                </Image.PreviewGroup>
                            </div>

                            {/* Name + badges */}
                            <div>
                                <div style={{ fontSize: 20, fontWeight: 800, color: '#111827', marginBottom: 8 }}>
                                    {detail.name}
                                </div>
                                <Space>
                                    <div
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: 5,
                                            padding: '3px 10px',
                                            borderRadius: 20,
                                            fontSize: 12,
                                            fontWeight: 600,
                                            background: STATUS_CONFIG[detail.status]?.bg,
                                            border: `1px solid ${STATUS_CONFIG[detail.status]?.border}`,
                                            color: STATUS_CONFIG[detail.status]?.color,
                                        }}
                                    >
                                        {STATUS_CONFIG[detail.status]?.label}
                                    </div>
                                    {detail.isFeatured && (
                                        <Tag color="gold" icon={<Star size={10} fill="#D97706" />}>
                                            Nổi bật
                                        </Tag>
                                    )}
                                    {detail.isActive === false && <Tag color="red">Đang ẩn</Tag>}
                                </Space>
                            </div>

                            <Descriptions column={2} size="small" bordered>
                                <Descriptions.Item label="Thương hiệu">{detail.brand}</Descriptions.Item>
                                <Descriptions.Item label="Năm SX">{detail.year || '—'}</Descriptions.Item>
                                <Descriptions.Item label="Loại">{detail.type}</Descriptions.Item>
                                <Descriptions.Item label="Số ghế">{detail.seat}</Descriptions.Item>
                                <Descriptions.Item label="Hộp số">
                                    {detail.transmission === 'automatic' ? 'Tự động' : 'Số sàn'}
                                </Descriptions.Item>
                                <Descriptions.Item label="Nhiên liệu">
                                    {FUEL_LABEL[detail.fuel] || detail.fuel}
                                </Descriptions.Item>
                                <Descriptions.Item label="Màu sắc">{detail.color || '—'}</Descriptions.Item>
                                <Descriptions.Item label="Địa điểm">{detail.location}</Descriptions.Item>
                                <Descriptions.Item label="Giá / ngày" span={2}>
                                    <strong style={{ color: '#10B981' }}>{formatVND(detail.pricePerDay)}</strong>
                                    {detail.discount > 0 && (
                                        <span style={{ marginLeft: 8, color: '#EF4444' }}>-{detail.discount}% KM</span>
                                    )}
                                </Descriptions.Item>
                                <Descriptions.Item label="Nhà cung cấp" span={2}>
                                    {detail.provider?.name || '—'}
                                </Descriptions.Item>
                                <Descriptions.Item label="Đánh giá">
                                    {detail.rating?.toFixed(1)} sao ({detail.totalReviews} đánh giá)
                                </Descriptions.Item>
                                <Descriptions.Item label="Lượt thuê">{detail.totalBookings}</Descriptions.Item>
                                <Descriptions.Item label="Ngày đăng" span={2}>
                                    {dayjs(detail.createdAt).format('DD/MM/YYYY HH:mm')}
                                </Descriptions.Item>
                            </Descriptions>

                            {detail.description && (
                                <div>
                                    <div style={{ fontWeight: 700, marginBottom: 6 }}>Mô tả</div>
                                    <div
                                        style={{
                                            fontSize: 14,
                                            color: '#374151',
                                            lineHeight: 1.7,
                                            background: '#F9FAFB',
                                            borderRadius: 10,
                                            padding: 12,
                                        }}
                                    >
                                        {detail.description}
                                    </div>
                                </div>
                            )}

                            {/* Actions */}
                            <div style={{ display: 'flex', gap: 10 }}>
                                <Button
                                    type={detail.isActive !== false ? 'default' : 'primary'}
                                    block
                                    icon={<ToggleLeft size={15} />}
                                    onClick={() => {
                                        handleToggleActive(detail._id, detail.isActive !== false);
                                        setDetail(null);
                                    }}
                                >
                                    {detail.isActive !== false ? 'Ẩn xe này' : 'Hiển thị xe này'}
                                </Button>
                                <Button
                                    danger
                                    block
                                    icon={<Trash2 size={15} />}
                                    onClick={() => {
                                        setDetail(null);
                                        handleDelete(detail);
                                    }}
                                >
                                    Xóa xe
                                </Button>
                            </div>
                        </Space>
                    )}
                </Drawer>
            </div>
        </AdminLayout>
    );
}
