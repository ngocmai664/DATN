import { useState, useEffect } from 'react';
import { Table, Button, Input, Select, Modal, Space, Tooltip, Avatar, Switch, message } from 'antd';
import { Star, Search, Trash2, RefreshCw, EyeOff, Eye } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { apiClient } from '../../config/axiosClient';
import dayjs from 'dayjs';

const RATING_OPTIONS = [
    { value: 'all', label: 'Tất cả sao' },
    { value: '5', label: '5 sao' },
    { value: '4', label: '4 sao' },
    { value: '3', label: '3 sao' },
    { value: '2', label: '2 sao' },
    { value: '1', label: '1 sao' },
];

const VIS_OPTIONS = [
    { value: 'all', label: 'Tất cả' },
    { value: 'false', label: 'Đang hiển thị' },
    { value: 'true', label: 'Đã ẩn' },
];

function StarRating({ value }) {
    return (
        <div style={{ display: 'flex', gap: 2 }}>
            {[1,2,3,4,5].map(i => (
                <Star key={i} size={14} fill={i <= value ? '#F59E0B' : 'none'} color={i <= value ? '#F59E0B' : '#D1D5DB'} />
            ))}
        </div>
    );
}

export default function AdminReviews() {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [ratingFilter, setRatingFilter] = useState('all');
    const [visFilter, setVisFilter] = useState('all');

    useEffect(() => { loadReviews(); }, [ratingFilter, visFilter]);

    const loadReviews = async () => {
        try {
            setLoading(true);
            const params = {};
            if (ratingFilter !== 'all') params.rating = ratingFilter;
            if (visFilter !== 'all') params.hidden = visFilter;
            if (search) params.search = search;
            const res = await apiClient.get('/api/reviews/admin/all', { params });
            setReviews(res.data.metadata || []);
        } catch {
            message.error('Lỗi tải đánh giá');
        } finally {
            setLoading(false);
        }
    };

    const handleToggle = async (id, isHidden) => {
        try {
            await apiClient.patch(`/api/reviews/admin/${id}/toggle`);
            message.success(isHidden ? 'Đã hiển thị đánh giá' : 'Đã ẩn đánh giá');
            loadReviews();
        } catch { message.error('Thao tác thất bại'); }
    };

    const handleDelete = (record) => {
        Modal.confirm({
            title: 'Xóa đánh giá này?',
            content: 'Điểm rating của xe sẽ được tính lại.',
            okText: 'Xóa', cancelText: 'Hủy', okButtonProps: { danger: true }, centered: true,
            onOk: async () => {
                await apiClient.delete(`/api/reviews/admin/${record._id}`);
                message.success('Đã xóa đánh giá');
                loadReviews();
            },
        });
    };

    const total = reviews.length;
    const hidden = reviews.filter(r => r.isDeleted).length;
    const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : 0;

    const columns = [
        {
            title: 'Người đánh giá',
            key: 'user',
            render: (_, r) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar size={34} src={r.user?.avatar} style={{ background: '#6366F1', flexShrink: 0 }}>
                        {r.user?.fullName?.[0] || 'U'}
                    </Avatar>
                    <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{r.user?.fullName}</div>
                        <div style={{ fontSize: 11, color: '#9CA3AF' }}>{r.user?.email}</div>
                    </div>
                </div>
            ),
        },
        {
            title: 'Xe',
            key: 'vehicle',
            render: (_, r) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <img src={r.vehicle?.thumbnail} alt="" style={{ width: 44, height: 30, objectFit: 'cover', borderRadius: 6 }} onError={e => e.target.style.display='none'} />
                    <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{r.vehicle?.name}</div>
                        <div style={{ fontSize: 11, color: '#9CA3AF' }}>{r.vehicle?.brand}</div>
                    </div>
                </div>
            ),
        },
        {
            title: 'Đánh giá',
            key: 'rating',
            render: (_, r) => (
                <div>
                    <StarRating value={r.rating} />
                    <div style={{ marginTop: 4, fontSize: 13, color: '#374151', maxWidth: 240 }}>{r.comment || <i style={{ color: '#9CA3AF' }}>Không có nội dung</i>}</div>
                </div>
            ),
        },
        {
            title: 'Ngày',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: v => <span style={{ fontSize: 13, color: '#6B7280' }}>{dayjs(v).format('DD/MM/YYYY')}</span>,
        },
        {
            title: 'Hiển thị',
            key: 'visible',
            render: (_, r) => (
                <Tooltip title={r.isDeleted ? 'Đang ẩn — click để hiện' : 'Đang hiện — click để ẩn'}>
                    <Switch checked={!r.isDeleted} size="small"
                        style={{ background: !r.isDeleted ? '#10B981' : '#D1D5DB' }}
                        onChange={() => handleToggle(r._id, r.isDeleted)} />
                </Tooltip>
            ),
        },
        {
            title: '',
            key: 'actions',
            width: 60,
            render: (_, r) => (
                <Button type="text" danger size="small" icon={<Trash2 size={15} />} onClick={() => handleDelete(r)} />
            ),
        },
    ];

    return (
        <AdminLayout>
            <div style={{ padding: '24px 32px' }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
                    <div style={{
                        width: 48, height: 48, borderRadius: '50%',
                        background: 'linear-gradient(135deg, #F59E0B, #D97706)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 4px 12px rgba(245,158,11,0.35)',
                    }}>
                        <Star size={22} color="#fff" fill="#fff" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: 0 }}>Quản lý Đánh giá</h1>
                        <p style={{ color: '#6B7280', margin: 0, fontSize: 13 }}>Duyệt và ẩn các đánh giá không phù hợp</p>
                    </div>
                </div>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
                    {[
                        { label: 'Tổng đánh giá', value: total, color: '#6366F1', bg: '#EEF2FF', icon: <Star size={20} /> },
                        { label: 'Đang ẩn', value: hidden, color: '#EF4444', bg: '#FEF2F2', icon: <EyeOff size={20} /> },
                        { label: 'Rating trung bình', value: `${avgRating}/5`, color: '#F59E0B', bg: '#FFFBEB', icon: <Star size={20} fill="#F59E0B" />, small: true },
                    ].map(s => (
                        <div key={s.label} style={{ background: s.bg, borderRadius: 16, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
                            <div style={{ color: s.color }}>{s.icon}</div>
                            <div>
                                <div style={{ fontSize: s.small ? 18 : 26, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
                                <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>{s.label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Filters */}
                <div style={{ background: '#fff', borderRadius: 16, padding: '14px 20px', marginBottom: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.05)', display: 'flex', gap: 12, alignItems: 'center' }}>
                    <Input prefix={<Search size={14} color="#9CA3AF" />}
                        placeholder="Tìm tên khách hàng, tên xe, nội dung..."
                        value={search} onChange={e => setSearch(e.target.value)}
                        onPressEnter={loadReviews} allowClear style={{ width: 280, borderRadius: 10 }} />
                    <Select value={ratingFilter} onChange={setRatingFilter} style={{ width: 140 }} options={RATING_OPTIONS} />
                    <Select value={visFilter} onChange={setVisFilter} style={{ width: 160 }} options={VIS_OPTIONS} />
                    <Button icon={<RefreshCw size={14} />} onClick={loadReviews} style={{ borderRadius: 10 }}>Làm mới</Button>
                </div>

                {/* Table */}
                <div style={{ background: '#fff', borderRadius: 16, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                    <Table columns={columns} dataSource={reviews} rowKey="_id" loading={loading} size="middle"
                        pagination={{ pageSize: 15, showSizeChanger: false, showTotal: t => `${t} đánh giá` }}
                        rowClassName={r => r.isDeleted ? 'review-hidden-row' : ''}
                    />
                </div>
            </div>
        </AdminLayout>
    );
}
