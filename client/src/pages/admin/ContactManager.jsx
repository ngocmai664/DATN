import { useState, useEffect } from 'react';
import { Table, Tag, Button, Input, Select, Modal, Space, Badge, Drawer, Descriptions, message } from 'antd';
import { MessageSquare, Search, Eye, Trash2, RefreshCw, Mail, Phone, CheckCircle2, Clock, Reply } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { apiClient } from '../../config/axiosClient';
import dayjs from 'dayjs';

const STATUS_CONFIG = {
    new:     { label: 'Mới',        color: '#EF4444', bg: '#FEF2F2', border: '#FCA5A5', antTag: 'error' },
    seen:    { label: 'Đã xem',     color: '#F59E0B', bg: '#FFFBEB', border: '#FCD34D', antTag: 'warning' },
    replied: { label: 'Đã phản hồi',color: '#10B981', bg: '#ECFDF5', border: '#6EE7B7', antTag: 'success' },
};

const STATUS_OPTIONS = [
    { value: 'all',     label: 'Tất cả' },
    { value: 'new',     label: 'Mới' },
    { value: 'seen',    label: 'Đã xem' },
    { value: 'replied', label: 'Đã phản hồi' },
];

export default function ContactManager() {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [detail, setDetail] = useState(null);
    const [noteText, setNoteText] = useState('');
    const [updating, setUpdating] = useState(false);

    useEffect(() => { loadContacts(); }, [statusFilter]);

    const loadContacts = async () => {
        try {
            setLoading(true);
            const params = {};
            if (statusFilter !== 'all') params.status = statusFilter;
            if (search) params.search = search;
            const res = await apiClient.get('/api/contacts/admin/all', { params });
            setContacts(res.data.metadata || []);
        } catch {
            message.error('Lỗi tải danh sách liên hệ');
        } finally {
            setLoading(false);
        }
    };

    const openDetail = async (record) => {
        setDetail(record);
        setNoteText(record.adminNote || '');
        // Auto-mark as seen
        if (record.status === 'new') {
            await apiClient.patch(`/api/contacts/admin/${record._id}/status`, { status: 'seen' });
            loadContacts();
        }
    };

    const updateStatus = async (id, status) => {
        try {
            setUpdating(true);
            await apiClient.patch(`/api/contacts/admin/${id}/status`, { status, adminNote: noteText });
            message.success('Đã cập nhật');
            setDetail(prev => prev ? { ...prev, status, adminNote: noteText } : null);
            loadContacts();
        } catch {
            message.error('Thao tác thất bại');
        } finally {
            setUpdating(false);
        }
    };

    const handleDelete = (record) => {
        Modal.confirm({
            title: 'Xóa tin nhắn này?',
            content: 'Hành động này không thể hoàn tác.',
            okText: 'Xóa', cancelText: 'Hủy',
            okButtonProps: { danger: true },
            centered: true,
            onOk: async () => {
                await apiClient.delete(`/api/contacts/admin/${record._id}`);
                message.success('Đã xóa');
                setDetail(null);
                loadContacts();
            },
        });
    };

    const total = contacts.length;
    const newCount = contacts.filter(c => c.status === 'new').length;
    const repliedCount = contacts.filter(c => c.status === 'replied').length;

    const columns = [
        {
            title: 'Người gửi',
            key: 'sender',
            render: (_, r) => (
                <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: '#111827' }}>{r.name}</div>
                    <div style={{ fontSize: 12, color: '#6B7280', display: 'flex', gap: 4, alignItems: 'center' }}>
                        <Mail size={11} />{r.email}
                    </div>
                    {r.phone && (
                        <div style={{ fontSize: 12, color: '#6B7280', display: 'flex', gap: 4, alignItems: 'center' }}>
                            <Phone size={11} />{r.phone}
                        </div>
                    )}
                </div>
            ),
        },
        {
            title: 'Chủ đề',
            dataIndex: 'subject',
            key: 'subject',
            render: v => <Tag color="geekblue" style={{ borderRadius: 20 }}>{v}</Tag>,
        },
        {
            title: 'Nội dung',
            dataIndex: 'message',
            key: 'message',
            ellipsis: true,
            render: v => <span style={{ color: '#4B5563', fontSize: 13 }}>{v}</span>,
        },
        {
            title: 'Ngày gửi',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: v => <span style={{ color: '#6B7280', fontSize: 13 }}>{dayjs(v).format('DD/MM/YYYY HH:mm')}</span>,
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: status => {
                const cfg = STATUS_CONFIG[status] || {};
                return (
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: 5,
                        padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                        background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color,
                    }}>
                        {status === 'new' && <Clock size={11} />}
                        {status === 'seen' && <Eye size={11} />}
                        {status === 'replied' && <CheckCircle2 size={11} />}
                        {cfg.label}
                    </div>
                );
            },
        },
        {
            title: '',
            key: 'actions',
            width: 80,
            render: (_, r) => (
                <Space size={4}>
                    <Button type="text" size="small" icon={<Eye size={15} />} onClick={() => openDetail(r)} />
                    <Button type="text" danger size="small" icon={<Trash2 size={15} />} onClick={() => handleDelete(r)} />
                </Space>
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
                        background: 'linear-gradient(135deg, #8B5CF6, #6D28D9)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 4px 12px rgba(139,92,246,0.35)',
                    }}>
                        <MessageSquare size={22} color="#fff" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: 0 }}>Tin nhắn Liên hệ</h1>
                        <p style={{ color: '#6B7280', margin: 0, fontSize: 13 }}>Quản lý và phản hồi các tin nhắn từ khách hàng</p>
                    </div>
                    {newCount > 0 && (
                        <Badge count={newCount} style={{ background: '#EF4444', marginLeft: 8 }} />
                    )}
                </div>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
                    {[
                        { label: 'Tổng tin nhắn', value: total, color: '#6366F1', bg: '#EEF2FF', icon: <MessageSquare size={20} /> },
                        { label: 'Chưa xử lý', value: newCount, color: '#EF4444', bg: '#FEF2F2', icon: <Clock size={20} /> },
                        { label: 'Đã phản hồi', value: repliedCount, color: '#10B981', bg: '#ECFDF5', icon: <CheckCircle2 size={20} /> },
                    ].map(s => (
                        <div key={s.label} style={{ background: s.bg, borderRadius: 16, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
                            <div style={{ color: s.color }}>{s.icon}</div>
                            <div>
                                <div style={{ fontSize: 26, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
                                <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>{s.label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Filters */}
                <div style={{ background: '#fff', borderRadius: 16, padding: '14px 20px', marginBottom: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.05)', display: 'flex', gap: 12, alignItems: 'center' }}>
                    <Input prefix={<Search size={14} color="#9CA3AF" />}
                        placeholder="Tìm tên, email, chủ đề..."
                        value={search} onChange={e => setSearch(e.target.value)}
                        onPressEnter={loadContacts} allowClear style={{ width: 260, borderRadius: 10 }} />
                    <Select value={statusFilter} onChange={setStatusFilter} style={{ width: 180 }} options={STATUS_OPTIONS} />
                    <Button icon={<RefreshCw size={14} />} onClick={loadContacts} style={{ borderRadius: 10 }}>Làm mới</Button>
                </div>

                {/* Table */}
                <div style={{ background: '#fff', borderRadius: 16, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                    <Table columns={columns} dataSource={contacts} rowKey="_id" loading={loading} size="middle"
                        pagination={{ pageSize: 15, showSizeChanger: false, showTotal: t => `${t} tin nhắn` }}
                        rowClassName={r => r.status === 'new' ? 'contact-row-new' : ''}
                    />
                </div>

                {/* Detail Drawer */}
                <Drawer
                    title={<><MessageSquare size={16} style={{ marginRight: 8 }} />Chi tiết tin nhắn</>}
                    open={!!detail} onClose={() => setDetail(null)} width={480}
                >
                    {detail && (
                        <Space direction="vertical" size="large" style={{ width: '100%' }}>
                            <div style={{
                                display: 'inline-flex', alignItems: 'center', gap: 5,
                                padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                                background: STATUS_CONFIG[detail.status]?.bg,
                                border: `1px solid ${STATUS_CONFIG[detail.status]?.border}`,
                                color: STATUS_CONFIG[detail.status]?.color,
                            }}>
                                {STATUS_CONFIG[detail.status]?.label}
                            </div>

                            <Descriptions column={1} size="small" bordered>
                                <Descriptions.Item label="Họ tên">{detail.name}</Descriptions.Item>
                                <Descriptions.Item label="Email">{detail.email}</Descriptions.Item>
                                <Descriptions.Item label="SĐT">{detail.phone || '—'}</Descriptions.Item>
                                <Descriptions.Item label="Chủ đề"><Tag color="geekblue">{detail.subject}</Tag></Descriptions.Item>
                                <Descriptions.Item label="Ngày gửi">{dayjs(detail.createdAt).format('DD/MM/YYYY HH:mm')}</Descriptions.Item>
                            </Descriptions>

                            <div>
                                <div style={{ fontWeight: 700, marginBottom: 8 }}>Nội dung tin nhắn</div>
                                <div style={{ background: '#F9FAFB', borderRadius: 10, padding: 16, fontSize: 14, lineHeight: 1.7, color: '#374151' }}>
                                    {detail.message}
                                </div>
                            </div>

                            <div>
                                <div style={{ fontWeight: 700, marginBottom: 8 }}>Ghi chú nội bộ</div>
                                <Input.TextArea value={noteText} onChange={e => setNoteText(e.target.value)}
                                    placeholder="Ghi chú về cách xử lý..." rows={3} style={{ borderRadius: 10 }} />
                            </div>

                            <div style={{ display: 'flex', gap: 10 }}>
                                <Button block icon={<Reply size={15} />} loading={updating}
                                    style={{ borderRadius: 10, borderColor: '#10B981', color: '#10B981' }}
                                    onClick={() => updateStatus(detail._id, 'replied')}>
                                    Đánh dấu đã phản hồi
                                </Button>
                                <Button danger block icon={<Trash2 size={15} />}
                                    onClick={() => handleDelete(detail)} style={{ borderRadius: 10 }}>
                                    Xóa
                                </Button>
                            </div>
                        </Space>
                    )}
                </Drawer>
            </div>
        </AdminLayout>
    );
}
