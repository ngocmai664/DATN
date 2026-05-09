import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Avatar, Dropdown, Tooltip, Drawer, Descriptions, message } from 'antd';
import {
    LayoutDashboard,
    Car,
    ClipboardList,
    Users,
    BarChart3,
    LogOut,
    UserCircle,
    ChevronDown,
    Zap,
    Store,
    CreditCard,
    ShieldCheck,
    MessageSquare,
    Star,
    Ticket,
} from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { requestLogout } from '../config/UserRequest';
import cookies from 'js-cookie';

const { Sider, Header, Content } = Layout;

/* ─── Menu items ─── */
const NAV_ITEMS = [
    { key: '/admin/stats', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { key: '/admin/vehicles', label: 'Quản lý xe', icon: <Car size={18} /> },
    { key: '/admin/orders', label: 'Đơn thuê', icon: <ClipboardList size={18} /> },
    { key: '/admin/users', label: 'Người dùng', icon: <Users size={18} /> },
    { key: '/admin/providers', label: 'Nhà cung cấp', icon: <Store size={18} /> },
    { key: '/admin/withdrawals', label: 'Rút tiền', icon: <CreditCard size={18} /> },
    { key: '/admin/kyc-requests', label: 'Duyệt CCCD/GPLX', icon: <ShieldCheck size={18} /> },
    { key: '/admin/vouchers', label: 'Voucher', icon: <Ticket size={18} /> },
    { key: '/admin/reviews', label: 'Quản lý Đánh giá', icon: <Star size={18} /> },
    { key: '/admin/contacts', label: 'Tin nhắn Liên hệ', icon: <MessageSquare size={18} /> },
];

/* ─── Page title map ─── */
const PAGE_TITLES = {
    '/admin/stats': 'Thống kê',
    '/admin/vehicles': 'Quản lý xe',
    '/admin/orders': 'Đơn thuê',
    '/admin/users': 'Người dùng',
    '/admin/providers': 'Nhà cung cấp',
    '/admin/withdrawals': 'Yêu cầu Rút tiền',
    '/admin/kyc-requests': 'Duyệt Xác thực Danh tính',
    '/admin/vouchers': 'Quản lý Voucher',
    '/admin/reviews': 'Quản lý Đánh giá',
    '/admin/contacts': 'Tin nhắn Liên hệ',
};

export default function AdminLayout({ children }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [collapsed, setCollapsed] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const { dataUser, setDataUser } = useStore();

    const activeKey = location.pathname;
    const pageTitle = PAGE_TITLES[activeKey] ?? 'Admin';

    const handleLogout = async () => {
        try {
            await requestLogout();
        } catch (_) {
            /* ignore API error */
        }
        cookies.remove('logged');
        setDataUser({});
        message.success('Đăng xuất thành công');
        navigate('/login');
    };

    /* ─── Avatar dropdown menu ─── */
    const dropdownItems = {
        items: [
            {
                key: 'profile',
                label: (
                    <span className="flex items-center gap-2 py-0.5">
                        <UserCircle size={15} />
                        Thông tin cá nhân
                    </span>
                ),
            },
            { type: 'divider' },
            {
                key: 'logout',
                danger: true,
                label: (
                    <span className="flex items-center gap-2 py-0.5">
                        <LogOut size={15} />
                        Đăng xuất
                    </span>
                ),
            },
        ],
        onClick: ({ key }) => {
            if (key === 'logout') {
                handleLogout();
            } else if (key === 'profile') {
                setProfileOpen(true);
            }
        },
    };

    return (
        <Layout style={{ minHeight: '100vh', background: 'var(--color-gray-50)' }}>
            {/* ════════════════ SIDEBAR ════════════════ */}
            <Sider
                trigger={null}
                collapsible
                collapsed={collapsed}
                onCollapse={setCollapsed}
                width={240}
                collapsedWidth={72}
                style={{
                    background: 'var(--color-primary-dark)' /* #166534 */,
                    position: 'fixed',
                    insetBlockStart: 0,
                    insetInlineStart: 0,
                    height: '100vh',
                    overflow: 'auto',
                    zIndex: 100,
                    boxShadow: '4px 0 24px rgba(21,128,61,0.18)',
                    padding: '16px',
                }}
            >
                {/* Logo */}
                <div
                    className="flex items-center gap-3 px-5 py-5 border-b p-4"
                    style={{ borderColor: 'rgba(255,255,255,0.1)' }}
                >
                    <div
                        className="flex items-center justify-center rounded-xl shrink-0"
                        style={{
                            width: 36,
                            height: 36,
                            background: 'var(--color-accent)' /* yellow */,
                        }}
                    >
                        <Zap size={20} color="#166534" fill="#166534" />
                    </div>
                    {!collapsed && (
                        <div className="min-w-0">
                            <p className="font-bold text-white text-sm leading-tight truncate">AutoRent</p>
                            <p style={{ color: 'var(--color-primary-light)', fontSize: 11 }}>Admin Panel</p>
                        </div>
                    )}
                </div>

                {/* Navigation */}
                <Menu
                    mode="inline"
                    selectedKeys={[activeKey]}
                    onClick={({ key }) => navigate(key)}
                    items={NAV_ITEMS.map(({ key, label, icon }) => ({
                        key,
                        icon,
                        label: collapsed ? (
                            <Tooltip title={label} placement="right">
                                <span>{label}</span>
                            </Tooltip>
                        ) : (
                            label
                        ),
                    }))}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        marginTop: 8,
                        color: 'rgba(255,255,255,0.75)',
                    }}
                    theme="dark"
                />

                {/* Bottom badge */}
                {!collapsed && (
                    <div
                        className="absolute bottom-14 left-3 right-3 rounded-xl p-3 text-center"
                        style={{ background: 'rgba(255,255,255,0.06)' }}
                    >
                        <p className="text-xs font-semibold" style={{ color: 'var(--color-accent)' }}>
                            AutoRent v1.0
                        </p>
                        <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>
                            Hệ thống quản lý đặt xe
                        </p>
                    </div>
                )}
            </Sider>

            {/* ════════════════ MAIN AREA ════════════════ */}
            <Layout
                style={{
                    marginInlineStart: collapsed ? 72 : 240,
                    transition: 'margin-inline-start 0.2s',
                    background: 'var(--color-gray-50)',
                }}
            >
                {/* ──────────── HEADER ──────────── */}
                <Header
                    style={{
                        background: 'var(--color-white)',
                        padding: '0 24px',
                        height: 64,
                        lineHeight: '64px',
                        position: 'sticky',
                        top: 0,
                        zIndex: 99,
                        boxShadow: 'var(--shadow-sm)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 16,
                    }}
                >
                    {/* Left: page title */}
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-1 h-6 rounded-full shrink-0" style={{ background: 'var(--color-primary)' }} />
                        <h1 className="font-semibold text-base truncate" style={{ color: 'var(--color-gray-900)' }}>
                            {pageTitle}
                        </h1>
                    </div>

                    {/* Right: avatar dropdown */}
                    <div className="flex items-center gap-3 shrink-0">
                        <Dropdown menu={dropdownItems} trigger={['click']} placement="bottomRight">
                            <button className="flex items-center gap-2 rounded-full px-2 py-1 transition-colors hover:bg-gray-100 cursor-pointer">
                                <Avatar
                                    size={34}
                                    src={dataUser?.avatar || undefined}
                                    style={{
                                        background: 'var(--color-primary)',
                                        fontWeight: 700,
                                        fontSize: 14,
                                        flexShrink: 0,
                                    }}
                                >
                                    {(dataUser?.fullName || dataUser?.name || 'A')[0]?.toUpperCase()}
                                </Avatar>
                                <span
                                    className="text-sm font-medium hidden md:block"
                                    style={{ color: 'var(--color-gray-700)' }}
                                >
                                    {dataUser?.fullName || dataUser?.name || 'Admin'}
                                </span>
                                <ChevronDown
                                    size={14}
                                    className="hidden md:block"
                                    style={{ color: 'var(--color-text-muted)' }}
                                />
                            </button>
                        </Dropdown>
                    </div>
                </Header>

                {/* ──────────── CONTENT ──────────── */}
                <Content
                    style={{
                        padding: 24,
                        minHeight: 'calc(100vh - 64px)',
                        background: 'var(--color-gray-50)',
                        overflowY: 'auto',
                    }}
                >
                    {children}
                </Content>
            </Layout>

            {/* ════════════ PROFILE DRAWER ════════════ */}
            <Drawer
                title={
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <UserCircle size={18} color="var(--color-primary)" />
                        <span style={{ fontWeight: 700 }}>Thông tin cá nhân</span>
                    </div>
                }
                open={profileOpen}
                onClose={() => setProfileOpen(false)}
                width={380}
                bodyStyle={{ padding: 24 }}
            >
                {/* Avatar block */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 28 }}>
                    <Avatar
                        size={80}
                        src={dataUser?.avatar || undefined}
                        style={{
                            background: 'var(--color-primary)',
                            fontWeight: 800,
                            fontSize: 32,
                            border: '3px solid #DCFCE7',
                        }}
                    >
                        {(dataUser?.fullName || dataUser?.name || 'A')[0]?.toUpperCase()}
                    </Avatar>
                    <div style={{ marginTop: 12, fontWeight: 800, fontSize: 17, color: '#111827' }}>
                        {dataUser?.fullName || dataUser?.name || '—'}
                    </div>
                    <div
                        style={{
                            marginTop: 4,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            background: '#DCFCE7',
                            color: '#16A34A',
                            fontSize: 12,
                            fontWeight: 700,
                            padding: '3px 12px',
                            borderRadius: 99,
                        }}
                    >
                        ✓ Quản trị viên
                    </div>
                </div>

                {/* Info */}
                <Descriptions column={1} bordered size="small" labelStyle={{ fontWeight: 600, width: 120 }}>
                    <Descriptions.Item label="Email">{dataUser?.email || '—'}</Descriptions.Item>
                    <Descriptions.Item label="Số điện thoại">{dataUser?.phone || '—'}</Descriptions.Item>
                    <Descriptions.Item label="Địa chỉ">{dataUser?.address || '—'}</Descriptions.Item>
                    <Descriptions.Item label="Ngày sinh">
                        {dataUser?.birthDay ? new Date(dataUser.birthDay).toLocaleDateString('vi-VN') : '—'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Vai trò">Quản trị viên</Descriptions.Item>
                    <Descriptions.Item label="Trạng thái">
                        <span style={{ color: '#16A34A', fontWeight: 600 }}>● Đang hoạt động</span>
                    </Descriptions.Item>
                </Descriptions>
            </Drawer>
        </Layout>
    );
}
