import { useState, useEffect, useCallback } from 'react';
import { Table, Tag, Avatar, Button, Input, Modal, Tooltip, Space, Image, Badge, Drawer, Descriptions } from 'antd';
import {
    CheckCircle, XCircle, Search, Store, Clock,
    UserCheck, UserX, Users, FileText, Eye, RefreshCw,
    Phone, MapPin, Calendar, Mail
} from 'lucide-react';
import { requestGetAllProvidersAdmin, requestUpdateProviderStatusAdmin } from '../../config/ProviderRequest';
import AdminLayout from '../../components/AdminLayout';
import dayjs from 'dayjs';

/* ─── Config ─── */
const STATUS_CONFIG = {
    pending:  { label: 'Chờ duyệt', color: '#F59E0B', bg: '#FFFBEB', border: '#FCD34D', tagColor: 'warning' },
    approved: { label: 'Đã duyệt',  color: '#10B981', bg: '#ECFDF5', border: '#6EE7B7', tagColor: 'success' },
    rejected: { label: 'Từ chối',   color: '#EF4444', bg: '#FEF2F2', border: '#FCA5A5', tagColor: 'error' },
};

const STAT_CARDS = (total, pending, approved, rejected) => [
    { label: 'Tổng đăng ký', value: total,    icon: <Users size={20} />,    color: '#6366F1', bg: '#EEF2FF' },
    { label: 'Chờ duyệt',    value: pending,  icon: <Clock size={20} />,    color: '#F59E0B', bg: '#FFFBEB' },
    { label: 'Đã duyệt',     value: approved, icon: <UserCheck size={20} />,color: '#10B981', bg: '#ECFDF5' },
    { label: 'Từ chối',      value: rejected, icon: <UserX size={20} />,    color: '#EF4444', bg: '#FEF2F2' },
];

const FILTER_TABS = [
    { key: 'all',      label: 'Tất cả' },
    { key: 'pending',  label: 'Chờ duyệt' },
    { key: 'approved', label: 'Đã duyệt' },
    { key: 'rejected', label: 'Từ chối' },
];

export default function ProviderManager() {
    const [providers, setProviders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [modal, setModal] = useState({ open: false, type: null, record: null });
    const [actionLoading, setActionLoading] = useState(false);
    const [note, setNote] = useState('');
    const [docModal, setDocModal] = useState({ open: false, url: '', title: '' });
    const [drawerRecord, setDrawerRecord] = useState(null);

    const fetchProviders = useCallback(async () => {
        setLoading(true);
        try {
            const params = {};
            if (filterStatus !== 'all') params.status = filterStatus;
            if (search.trim()) params.search = search.trim();
            const res = await requestGetAllProvidersAdmin(params);
            setProviders(res.metadata ?? []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [filterStatus, search]);

    useEffect(() => {
        const t = setTimeout(fetchProviders, 300);
        return () => clearTimeout(t);
    }, [fetchProviders]);

    const total    = providers.length;
    const pending  = providers.filter(p => p.status === 'pending').length;
    const approved = providers.filter(p => p.status === 'approved').length;
    const rejected = providers.filter(p => p.status === 'rejected').length;

    const handleAction = async () => {
        if (!modal.record) return;
        setActionLoading(true);
        try {
            const endpoint =
                modal.type === 'approve'
                    ? `/api/providers/admin/approve/${modal.record._id}`
                    : `/api/providers/admin/reject/${modal.record._id}`;
            await requestUpdateProviderStatusAdmin(endpoint, modal.type === 'reject' ? { note } : {});
            setModal({ open: false, type: null, record: null });
            setNote('');
            fetchProviders();
        } catch (err) {
            console.error(err);
        } finally {
            setActionLoading(false);
        }
    };

    const columns = [
        {
            title: 'Nhà cung cấp',
            key: 'provider',
            render: (_, r) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Avatar
                        size={40}
                        src={r.userId?.avatar || null}
                        style={{ background: 'linear-gradient(135deg, #10B981, #059669)', fontWeight: 700, flexShrink: 0 }}
                    >
                        {r.name?.[0]?.toUpperCase() ?? 'P'}
                    </Avatar>
                    <div>
                        <div style={{ fontWeight: 700, fontSize: 14, color: '#111827' }}>{r.name}</div>
                        <div style={{ fontSize: 12, color: '#6B7280', display: 'flex', gap: 4, alignItems: 'center' }}>
                            <Mail size={10} />{r.email}
                        </div>
                    </div>
                </div>
            ),
        },
        {
            title: 'SĐT',
            dataIndex: 'phone',
            key: 'phone',
            render: v => (
                <div style={{ display: 'flex', gap: 4, alignItems: 'center', color: '#374151', fontSize: 13 }}>
                    <Phone size={13} color="#9CA3AF" />{v || '—'}
                </div>
            ),
        },
        {
            title: 'Khu vực',
            dataIndex: 'region',
            key: 'region',
            render: v => v ? (
                <Tag color="geekblue" style={{ borderRadius: 20, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={10} />{v}
                </Tag>
            ) : <span style={{ color: '#9CA3AF' }}>—</span>,
        },
        {
            title: 'Ngày đăng ký',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: v => (
                <div style={{ display: 'flex', gap: 4, alignItems: 'center', color: '#6B7280', fontSize: 13 }}>
                    <Calendar size={13} />{v ? dayjs(v).format('DD/MM/YYYY') : '—'}
                </div>
            ),
        },
        {
            title: 'Giấy tờ',
            key: 'docs',
            render: (_, r) => (
                <Space size={6}>
                    {r.idCardUrl
                        ? <Button size="small" icon={<FileText size={12} />}
                            onClick={() => setDocModal({ open: true, url: r.idCardUrl, title: 'CCCD / CMND' })}
                            style={{ borderRadius: 20, fontSize: 11, borderColor: '#D1D5DB' }}>
                                CCCD
                          </Button>
                        : <span style={{ color: '#9CA3AF', fontSize: 12 }}>—</span>
                    }
                    {r.businessLicenseUrl &&
                        <Button size="small" icon={<FileText size={12} />}
                            onClick={() => setDocModal({ open: true, url: r.businessLicenseUrl, title: 'Giấy phép KD' })}
                            style={{ borderRadius: 20, fontSize: 11, borderColor: '#D1D5DB' }}>
                                GP KD
                        </Button>
                    }
                </Space>
            ),
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: status => {
                const cfg = STATUS_CONFIG[status] ?? {};
                return (
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: 6,
                        padding: '4px 12px', borderRadius: 20,
                        background: cfg.bg, border: `1px solid ${cfg.border}`,
                        fontSize: 12, fontWeight: 600, color: cfg.color,
                    }}>
                        {status === 'pending'  && <Clock size={12}/>}
                        {status === 'approved' && <CheckCircle size={12}/>}
                        {status === 'rejected' && <XCircle size={12}/>}
                        {cfg.label}
                    </div>
                );
            },
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, r) => (
                <Space size={6}>
                    <Tooltip title="Xem chi tiết">
                        <Button type="text" size="small" icon={<Eye size={15} />}
                            style={{ color: '#6B7280' }}
                            onClick={() => setDrawerRecord(r)} />
                    </Tooltip>
                    {r.status === 'pending' && (
                        <>
                            <Button size="small" type="primary"
                                onClick={() => setModal({ open: true, type: 'approve', record: r })}
                                style={{ borderRadius: 8, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                                icon={<CheckCircle size={13} />}>
                                Duyệt
                            </Button>
                            <Button size="small" danger
                                onClick={() => setModal({ open: true, type: 'reject', record: r })}
                                style={{ borderRadius: 8, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                                icon={<XCircle size={13} />}>
                                Từ chối
                            </Button>
                        </>
                    )}
                    {r.status === 'approved' && (
                        <Button size="small" danger
                            onClick={() => setModal({ open: true, type: 'reject', record: r })}
                            style={{ borderRadius: 8, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                            icon={<XCircle size={13} />}>
                            Thu hồi
                        </Button>
                    )}
                    {r.status === 'rejected' && (
                        <Button size="small" type="primary"
                            onClick={() => setModal({ open: true, type: 'approve', record: r })}
                            style={{ borderRadius: 8, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                            icon={<CheckCircle size={13} />}>
                            Duyệt lại
                        </Button>
                    )}
                </Space>
            ),
        },
    ];

    return (
        <AdminLayout>
            <div style={{ padding: '24px 32px' }}>
                {/* ── Header ── */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
                    <div style={{
                        width: 48, height: 48, borderRadius: '50%',
                        background: 'linear-gradient(135deg, #10B981, #059669)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 4px 12px rgba(16,185,129,0.35)',
                    }}>
                        <Store size={22} color="#fff" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: 0 }}>Quản lý Nhà cung cấp</h1>
                        <p style={{ color: '#6B7280', margin: 0, fontSize: 13 }}>
                            Xem xét và duyệt yêu cầu đăng ký làm nhà cung cấp xe
                        </p>
                    </div>
                </div>

                {/* ── Stats ── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
                    {STAT_CARDS(total, pending, approved, rejected).map(s => (
                        <div key={s.label} style={{
                            background: s.bg, borderRadius: 16, padding: '16px 20px',
                            display: 'flex', alignItems: 'center', gap: 14,
                            transition: 'transform 0.15s',
                        }}>
                            <div style={{ color: s.color }}>{s.icon}</div>
                            <div>
                                <div style={{ fontSize: 26, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
                                <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>{s.label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── Filter bar ── */}
                <div style={{
                    background: '#fff', borderRadius: 16, padding: '14px 20px',
                    marginBottom: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                    display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap',
                }}>
                    {/* Tab pill buttons */}
                    <div style={{ display: 'flex', gap: 6, background: '#F3F4F6', borderRadius: 10, padding: 4 }}>
                        {FILTER_TABS.map(t => (
                            <button key={t.key} onClick={() => setFilterStatus(t.key)}
                                style={{
                                    padding: '5px 14px', borderRadius: 8, border: 'none', cursor: 'pointer',
                                    fontSize: 13, fontWeight: 600, transition: 'all 0.2s',
                                    background: filterStatus === t.key ? '#fff' : 'transparent',
                                    color: filterStatus === t.key ? '#111827' : '#6B7280',
                                    boxShadow: filterStatus === t.key ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                                }}>
                                {t.label}
                                {t.key !== 'all' && (
                                    <Badge
                                        count={t.key === 'pending' ? pending : t.key === 'approved' ? approved : rejected}
                                        style={{ marginLeft: 6, background: STATUS_CONFIG[t.key]?.color }}
                                        size="small"
                                    />
                                )}
                            </button>
                        ))}
                    </div>

                    <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                        <Input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            prefix={<Search size={14} color="#9CA3AF" />}
                            placeholder="Tìm theo tên, email, SĐT…"
                            allowClear
                            style={{ width: 260, borderRadius: 10 }}
                        />
                        <Button icon={<RefreshCw size={14}/>} onClick={fetchProviders} style={{ borderRadius: 10 }}>
                            Làm mới
                        </Button>
                    </div>
                </div>

                {/* ── Table ── */}
                <div style={{
                    background: '#fff', borderRadius: 16, overflow: 'hidden',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                }}>
                    <Table
                        columns={columns}
                        dataSource={providers}
                        rowKey="_id"
                        loading={loading}
                        size="middle"
                        pagination={{ pageSize: 10, showSizeChanger: false, showTotal: t => `${t} nhà cung cấp` }}
                        scroll={{ x: 900 }}
                        locale={{ emptyText: 'Không có dữ liệu' }}
                        rowClassName="provider-row"
                    />
                </div>

                {/* ── Detail Drawer ── */}
                <Drawer
                    title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Store size={18} /> Chi tiết Nhà cung cấp
                        </div>
                    }
                    open={!!drawerRecord}
                    onClose={() => setDrawerRecord(null)}
                    width={440}
                >
                    {drawerRecord && (
                        <Space direction="vertical" size="large" style={{ width: '100%' }}>
                            {/* Avatar + Name */}
                            <div style={{ textAlign: 'center' }}>
                                <Avatar size={72} src={drawerRecord.userId?.avatar}
                                    style={{ background: 'linear-gradient(135deg, #10B981, #059669)', fontSize: 28, fontWeight: 800 }}>
                                    {drawerRecord.name?.[0]?.toUpperCase()}
                                </Avatar>
                                <div style={{ fontWeight: 800, fontSize: 18, marginTop: 10 }}>{drawerRecord.name}</div>
                                <div style={{
                                    display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 6,
                                    padding: '4px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                                    background: STATUS_CONFIG[drawerRecord.status]?.bg,
                                    color: STATUS_CONFIG[drawerRecord.status]?.color,
                                    border: `1px solid ${STATUS_CONFIG[drawerRecord.status]?.border}`,
                                }}>
                                    {STATUS_CONFIG[drawerRecord.status]?.label}
                                </div>
                            </div>

                            <Descriptions column={1} size="small" bordered>
                                <Descriptions.Item label="Email">{drawerRecord.email}</Descriptions.Item>
                                <Descriptions.Item label="SĐT">{drawerRecord.phone || '—'}</Descriptions.Item>
                                <Descriptions.Item label="Khu vực">{drawerRecord.region || '—'}</Descriptions.Item>
                                <Descriptions.Item label="Địa chỉ">{drawerRecord.address || '—'}</Descriptions.Item>
                                <Descriptions.Item label="Ngày đăng ký">{dayjs(drawerRecord.createdAt).format('DD/MM/YYYY')}</Descriptions.Item>
                            </Descriptions>

                            {/* Actions */}
                            {drawerRecord.status === 'pending' && (
                                <div style={{ display: 'flex', gap: 10 }}>
                                    <Button type="primary" block icon={<CheckCircle size={15} />}
                                        onClick={() => { setDrawerRecord(null); setModal({ open: true, type: 'approve', record: drawerRecord }); }}>
                                        Duyệt đơn
                                    </Button>
                                    <Button danger block icon={<XCircle size={15} />}
                                        onClick={() => { setDrawerRecord(null); setModal({ open: true, type: 'reject', record: drawerRecord }); }}>
                                        Từ chối
                                    </Button>
                                </div>
                            )}
                        </Space>
                    )}
                </Drawer>

                {/* ── Confirm Modal ── */}
                <Modal
                    open={modal.open}
                    onCancel={() => { setModal({ open: false, type: null, record: null }); setNote(''); }}
                    onOk={handleAction}
                    okText={modal.type === 'approve' ? 'Xác nhận duyệt' : 'Xác nhận từ chối'}
                    cancelText="Hủy"
                    okButtonProps={{ loading: actionLoading, danger: modal.type !== 'approve', style: { borderRadius: 8 } }}
                    cancelButtonProps={{ style: { borderRadius: 8 } }}
                    title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            {modal.type === 'approve'
                                ? <CheckCircle size={20} color="#10B981" />
                                : <XCircle size={20} color="#EF4444" />}
                            <span style={{ fontWeight: 700, fontSize: 16 }}>
                                {modal.type === 'approve' ? 'Duyệt đơn đăng ký' : 'Từ chối đơn đăng ký'}
                            </span>
                        </div>
                    }
                    centered
                >
                    <div style={{ padding: '8px 0' }}>
                        <div style={{ fontSize: 14, color: '#374151', marginBottom: 8 }}>
                            {modal.type === 'approve' ? (
                                <><CheckCircle size={14} color="#10B981" style={{ marginRight: 6 }} />
                                Duyệt đơn của <b>{modal.record?.name}</b>? Tài khoản sẽ được cấp quyền Nhà cung cấp.</>
                            ) : (
                                <><XCircle size={14} color="#EF4444" style={{ marginRight: 6 }} />
                                Từ chối đơn của <b>{modal.record?.name}</b>?</>
                            )}
                        </div>
                        {modal.type === 'reject' && (
                            <div style={{ marginTop: 12 }}>
                                <label style={{ display: 'block', fontWeight: 600, fontSize: 13, marginBottom: 6, color: '#374151' }}>
                                    Lý do từ chối (tùy chọn)
                                </label>
                                <Input.TextArea
                                    value={note}
                                    onChange={e => setNote(e.target.value)}
                                    placeholder="Nhập lý do để người dùng biết tại sao bị từ chối..."
                                    rows={3}
                                    style={{ borderRadius: 8 }}
                                />
                            </div>
                        )}
                    </div>
                </Modal>

                {/* ── Doc viewer Modal ── */}
                <Modal
                    open={docModal.open}
                    onCancel={() => setDocModal({ open: false, url: '', title: '' })}
                    footer={null}
                    title={<><FileText size={16} style={{ marginRight: 8 }} />{docModal.title}</>}
                    centered
                    width={620}
                >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px 0' }}>
                        {docModal.url?.match(/\.(pdf)$/i)
                            ? <iframe src={docModal.url} title={docModal.title} width="100%" height="480" style={{ borderRadius: 8 }} />
                            : <Image src={docModal.url} alt={docModal.title} style={{ maxHeight: 480, borderRadius: 12 }} />
                        }
                    </div>
                </Modal>
            </div>
        </AdminLayout>
    );
}
