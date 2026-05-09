import { useState, useEffect } from 'react';
import {
    Table, Button, Modal, Form, Input, Select, InputNumber,
    Switch, Space, Tooltip, Tag, message, DatePicker
} from 'antd';
import { Ticket, Plus, Pencil, Trash2, RefreshCw, Copy, CheckCircle } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { apiClient } from '../../config/axiosClient';
import dayjs from 'dayjs';

function formatVND(n) {
    return new Intl.NumberFormat('vi-VN').format(n || 0);
}

export default function VoucherManager() {
    const [vouchers, setVouchers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);
    const [form] = Form.useForm();
    const [voucherType, setVoucherType] = useState('percent');
    const [copiedId, setCopiedId] = useState(null);

    useEffect(() => { loadVouchers(); }, []);

    const loadVouchers = async () => {
        try {
            setLoading(true);
            const res = await apiClient.get('/api/vouchers/admin/all');
            setVouchers(res.data.metadata || []);
        } catch {
            message.error('Lỗi tải danh sách voucher');
        } finally {
            setLoading(false);
        }
    };

    const openCreate = () => {
        setEditing(null);
        form.resetFields();
        setVoucherType('percent');
        setModalOpen(true);
    };

    const openEdit = (record) => {
        setEditing(record);
        setVoucherType(record.type);
        form.setFieldsValue({
            ...record,
            startDate: record.startDate ? dayjs(record.startDate) : null,
            expiryDate: dayjs(record.expiryDate),
        });
        setModalOpen(true);
    };

    const handleSave = async () => {
        try {
            const values = await form.validateFields();
            setSaving(true);
            const payload = {
                ...values,
                // Set expiryDate to END of the selected day (23:59:59)
                expiryDate: values.expiryDate.endOf('day').toISOString(),
                startDate: values.startDate ? values.startDate.startOf('day').toISOString() : null,
            };

            if (editing) {
                await apiClient.put(`/api/vouchers/admin/${editing._id}`, payload);
                message.success('Đã cập nhật voucher');
            } else {
                await apiClient.post('/api/vouchers/admin', payload);
                message.success('Đã tạo voucher mới');
            }
            setModalOpen(false);
            loadVouchers();
        } catch (err) {
            if (err.response) message.error(err.response.data?.message || 'Thao tác thất bại');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = (record) => {
        Modal.confirm({
            title: 'Xóa voucher này?',
            content: `Mã "${record.code}" sẽ bị xóa vĩnh viễn.`,
            okText: 'Xóa', cancelText: 'Hủy', okButtonProps: { danger: true }, centered: true,
            onOk: async () => {
                await apiClient.delete(`/api/vouchers/admin/${record._id}`);
                message.success('Đã xóa');
                loadVouchers();
            },
        });
    };

    const copyCode = (code, id) => {
        navigator.clipboard.writeText(code);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 1500);
    };

    const handleToggle = async (record) => {
        await apiClient.put(`/api/vouchers/admin/${record._id}`, { isActive: !record.isActive });
        loadVouchers();
    };

    const now = dayjs();
    const active = vouchers.filter(v => v.isActive && dayjs(v.expiryDate).isAfter(now)).length;
    const expired = vouchers.filter(v => dayjs(v.expiryDate).isBefore(now)).length;

    const columns = [
        {
            title: 'Mã voucher',
            key: 'code',
            render: (_, r) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <code style={{
                        background: '#F3F4F6', padding: '3px 10px', borderRadius: 6,
                        fontWeight: 700, fontSize: 14, letterSpacing: 1, color: '#111827',
                    }}>{r.code}</code>
                    <Tooltip title={copiedId === r._id ? 'Đã sao chép!' : 'Sao chép'}>
                        <Button type="text" size="small"
                            icon={copiedId === r._id ? <CheckCircle size={14} color="#10B981" /> : <Copy size={14} />}
                            onClick={() => copyCode(r.code, r._id)} style={{ color: '#9CA3AF' }} />
                    </Tooltip>
                </div>
            ),
        },
        {
            title: 'Giá trị',
            key: 'value',
            render: (_, r) => (
                <div>
                    <Tag color={r.type === 'percent' ? 'blue' : 'purple'} style={{ borderRadius: 20, fontWeight: 700 }}>
                        {r.type === 'percent' ? `-${r.value}%` : `-${formatVND(r.value)}đ`}
                    </Tag>
                    {r.type === 'percent' && r.maxDiscount && (
                        <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2 }}>
                            Tối đa {formatVND(r.maxDiscount)}đ
                        </div>
                    )}
                </div>
            ),
        },
        {
            title: 'Đơn tối thiểu',
            dataIndex: 'minOrderValue',
            key: 'minOrderValue',
            render: v => <span style={{ fontSize: 13, color: '#374151' }}>{v > 0 ? `${formatVND(v)}đ` : 'Không giới hạn'}</span>,
        },
        {
            title: 'Lượt dùng',
            key: 'usage',
            render: (_, r) => (
                <div style={{ fontSize: 13 }}>
                    <span style={{ fontWeight: 700 }}>{r.usedCount}</span>
                    <span style={{ color: '#9CA3AF' }}> / {r.usageLimit > 0 ? r.usageLimit : '∞'}</span>
                </div>
            ),
        },
        {
            title: 'Hết hạn',
            dataIndex: 'expiryDate',
            key: 'expiryDate',
            render: v => {
                const expired = dayjs(v).isBefore(now);
                return (
                    <span style={{ fontSize: 13, color: expired ? '#EF4444' : '#374151', fontWeight: expired ? 600 : 400 }}>
                        {dayjs(v).format('DD/MM/YYYY')}
                        {expired && <span style={{ marginLeft: 6, fontSize: 11, color: '#EF4444', fontWeight: 600 }}>Hết hạn</span>}
                    </span>
                );
            },
        },
        {
            title: 'Bật/tắt',
            key: 'isActive',
            render: (_, r) => (
                <Switch checked={r.isActive} size="small"
                    style={{ background: r.isActive ? '#10B981' : '#D1D5DB' }}
                    onChange={() => handleToggle(r)} />
            ),
        },
        {
            title: '',
            key: 'actions',
            width: 80,
            render: (_, r) => (
                <Space size={4}>
                    <Button type="text" size="small" icon={<Pencil size={15} />} onClick={() => openEdit(r)} />
                    <Button type="text" danger size="small" icon={<Trash2 size={15} />} onClick={() => handleDelete(r)} />
                </Space>
            ),
        },
    ];

    return (
        <AdminLayout>
            <div style={{ padding: '24px 32px' }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div style={{
                            width: 48, height: 48, borderRadius: '50%',
                            background: 'linear-gradient(135deg, #EC4899, #BE185D)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 4px 12px rgba(236,72,153,0.35)',
                        }}>
                            <Ticket size={22} color="#fff" />
                        </div>
                        <div>
                            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: 0 }}>Quản lý Voucher</h1>
                            <p style={{ color: '#6B7280', margin: 0, fontSize: 13 }}>Tạo và quản lý mã giảm giá cho người dùng</p>
                        </div>
                    </div>
                    <Button type="primary" icon={<Plus size={16} />} onClick={openCreate}
                        style={{ background: '#EC4899', border: 'none', borderRadius: 10, height: 40, fontWeight: 600 }}>
                        Tạo voucher mới
                    </Button>
                </div>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
                    {[
                        { label: 'Tổng voucher', value: vouchers.length, color: '#6366F1', bg: '#EEF2FF', icon: <Ticket size={20} /> },
                        { label: 'Đang hoạt động', value: active, color: '#10B981', bg: '#ECFDF5', icon: <CheckCircle size={20} /> },
                        { label: 'Đã hết hạn', value: expired, color: '#EF4444', bg: '#FEF2F2', icon: <Ticket size={20} /> },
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

                {/* Table */}
                <div style={{ background: '#fff', borderRadius: 16, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                    <div style={{ padding: '14px 20px', display: 'flex', justifyContent: 'flex-end' }}>
                        <Button icon={<RefreshCw size={14} />} onClick={loadVouchers}>Làm mới</Button>
                    </div>
                    <Table columns={columns} dataSource={vouchers} rowKey="_id" loading={loading} size="middle"
                        pagination={{ pageSize: 15, showSizeChanger: false, showTotal: t => `${t} voucher` }} />
                </div>

                {/* Create / Edit Modal */}
                <Modal
                    open={modalOpen}
                    onCancel={() => setModalOpen(false)}
                    onOk={handleSave}
                    okText={editing ? 'Lưu thay đổi' : 'Tạo voucher'}
                    cancelText="Hủy"
                    confirmLoading={saving}
                    title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Ticket size={18} color="#EC4899" />
                            {editing ? 'Chỉnh sửa Voucher' : 'Tạo Voucher mới'}
                        </div>
                    }
                    centered width={520}
                >
                    <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
                        <Form.Item name="code" label="Mã voucher"
                            rules={[{ required: true, message: 'Nhập mã voucher' }]}>
                            <Input placeholder="VD: SUMMER20" style={{ borderRadius: 10, fontFamily: 'monospace', fontWeight: 700 }}
                                onChange={e => form.setFieldValue('code', e.target.value.toUpperCase())} />
                        </Form.Item>
                        <Form.Item name="description" label="Mô tả">
                            <Input placeholder="Mô tả ngắn về voucher" style={{ borderRadius: 10 }} />
                        </Form.Item>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            <Form.Item name="type" label="Loại giảm" rules={[{ required: true }]}>
                                <Select onChange={v => setVoucherType(v)}>
                                    <Select.Option value="percent">Phần trăm (%)</Select.Option>
                                    <Select.Option value="fixed">Số tiền cố định (VNĐ)</Select.Option>
                                </Select>
                            </Form.Item>
                            <Form.Item name="value" label={voucherType === 'percent' ? 'Giá trị (%)' : 'Giá trị (VNĐ)'}
                                rules={[{ required: true, message: 'Nhập giá trị' }]}>
                                <InputNumber min={0} max={voucherType === 'percent' ? 100 : undefined}
                                    style={{ width: '100%', borderRadius: 10 }} />
                            </Form.Item>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            <Form.Item name="minOrderValue" label="Đơn tối thiểu (VNĐ)">
                                <InputNumber min={0} style={{ width: '100%', borderRadius: 10 }} placeholder="0 = không giới hạn" />
                            </Form.Item>
                            {voucherType === 'percent' && (
                                <Form.Item name="maxDiscount" label="Giảm tối đa (VNĐ)">
                                    <InputNumber min={0} style={{ width: '100%', borderRadius: 10 }} placeholder="Để trống = không giới hạn" />
                                </Form.Item>
                            )}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            <Form.Item name="usageLimit" label="Giới hạn lượt dùng">
                                <InputNumber min={0} style={{ width: '100%', borderRadius: 10 }} placeholder="0 = không giới hạn" />
                            </Form.Item>
                            <Form.Item name="isActive" label="Kích hoạt" valuePropName="checked" initialValue={true}>
                                <Switch />
                            </Form.Item>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            <Form.Item name="startDate" label="Ngày bắt đầu áp dụng">
                                <DatePicker style={{ width: '100%', borderRadius: 10 }} format="DD/MM/YYYY" placeholder="Để trống = áp dụng ngay" />
                            </Form.Item>
                            <Form.Item name="expiryDate" label="Ngày hết hạn" rules={[{ required: true, message: 'Chọn ngày hết hạn' }]}>
                                <DatePicker style={{ width: '100%', borderRadius: 10 }} format="DD/MM/YYYY" placeholder="Cuối ngày này sẽ hết" />
                            </Form.Item>
                        </div>
                    </Form>
                </Modal>
            </div>
        </AdminLayout>
    );
}
