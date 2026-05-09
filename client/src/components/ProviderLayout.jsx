import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Layout, Menu, Avatar, Dropdown, Tooltip } from 'antd';
import {
    Car,
    LogOut,
    UserCircle,
    ChevronDown,
    Zap,
    Home,
    LayoutDashboard,
    Calendar,
    Wallet,
    MessageSquare,
} from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { requestLogout } from '../config/UserRequest';

const { Sider, Header, Content } = Layout;

const NAV_ITEMS = [
    { key: '/provider', label: 'Tổng quan', icon: <LayoutDashboard size={18} /> },
    { key: '/provider/vehicles', label: 'Quản lý xe', icon: <Car size={18} /> },
    { key: '/provider/orders', label: 'Quản lý đơn thuê', icon: <Calendar size={18} /> },
    { key: '/provider/wallet', label: 'Ví & Doanh thu', icon: <Wallet size={18} /> },
    { key: '/provider/chat', label: 'Tin nhắn', icon: <MessageSquare size={18} /> },
    { key: '/provider/profile', label: 'Thông tin của tôi', icon: <UserCircle size={18} /> },
];

const PAGE_TITLES = {
    '/provider': 'Tổng quan',
    '/provider/vehicles': 'Quản lý xe của tôi',
    '/provider/orders': 'Đơn thuê xe',
    '/provider/wallet': 'Ví điện tử & Doanh thu',
    '/provider/chat': 'Tin nhắn',
    '/provider/profile': 'Thông tin hồ sơ đối tác',
};

export default function ProviderLayout({ children }) {
    const navigate = useNavigate();
    const location = useLocation();
    const { dataUser } = useStore();
    const [collapsed, setCollapsed] = useState(false);

    const activeKey = location.pathname;
    const pageTitle = PAGE_TITLES[activeKey] ?? 'Nhà cung cấp';

    const handleLogout = async () => {
        try {
            await requestLogout();
            setTimeout(() => {
                window.location.reload();
            }, 50);
            navigate('/login');
        } catch (error) {
            console.log(error);
        }
    };

    const dropdownItems = {
        items: [
            {
                key: 'home',
                label: (
                    <span className="flex items-center gap-2 py-0.5">
                        <Home size={14} /> Về trang chủ
                    </span>
                ),
            },
            { type: 'divider' },
            {
                key: 'logout',
                danger: true,
                label: (
                    <span className="flex items-center gap-2 py-0.5">
                        <LogOut size={14} /> Đăng xuất
                    </span>
                ),
            },
        ],
        onClick: ({ key }) => {
            if (key === 'home') navigate('/');
            if (key === 'logout') handleLogout();
        },
    };

    return (
        <Layout style={{ minHeight: '100vh', background: 'var(--color-gray-50)' }}>
            {/* ═══ SIDEBAR ═══ */}
            <Sider
                trigger={null}
                collapsible
                collapsed={collapsed}
                onCollapse={setCollapsed}
                width={232}
                collapsedWidth={68}
                style={{
                    background: 'var(--color-primary-dark)',
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    height: '100vh',
                    overflow: 'auto',
                    zIndex: 100,
                    boxShadow: '4px 0 24px rgba(21,128,61,0.18)',
                }}
            >
                {/* Logo */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: collapsed ? '20px 16px' : '20px 20px',
                        borderBottom: '1px solid rgba(255,255,255,0.1)',
                    }}
                >
                    <div
                        style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            background: 'var(--color-accent)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                        }}
                    >
                        <Zap size={20} color="#166534" fill="#166534" />
                    </div>
                    {!collapsed && (
                        <div style={{ minWidth: 0 }}>
                            <p style={{ margin: 0, fontWeight: 700, color: '#fff', fontSize: 14, lineHeight: 1.3 }}>
                                AutoRent
                            </p>
                            <p style={{ margin: 0, color: 'var(--color-primary-light)', fontSize: 11 }}>Nhà cung cấp</p>
                        </div>
                    )}
                </div>

                {/* Profile chip */}
                {!collapsed && (
                    <div
                        style={{
                            margin: '16px 12px 8px',
                            padding: '10px 12px',
                            borderRadius: 12,
                            background: 'rgba(255,255,255,0.08)',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <Avatar
                                size={32}
                                src={dataUser?.avatar || undefined}
                                style={{
                                    background: 'var(--color-accent)',
                                    color: 'var(--color-primary-dark)',
                                    fontWeight: 700,
                                    fontSize: 13,
                                    flexShrink: 0,
                                }}
                            >
                                {!dataUser?.avatar && (dataUser?.fullName?.[0]?.toUpperCase() ?? 'P')}
                            </Avatar>
                            <div style={{ minWidth: 0 }}>
                                <p
                                    style={{
                                        margin: 0,
                                        fontSize: 13,
                                        fontWeight: 600,
                                        color: '#fff',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {dataUser?.fullName ?? 'Nhà cung cấp'}
                                </p>
                                <p
                                    style={{
                                        margin: 0,
                                        fontSize: 11,
                                        color: 'rgba(255,255,255,0.55)',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {dataUser?.email ?? ''}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Menu */}
                <Menu
                    mode="inline"
                    selectedKeys={[activeKey]}
                    onClick={({ key }) => navigate(key)}
                    theme="dark"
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
                    style={{ background: 'transparent', border: 'none', marginTop: 8 }}
                />

                {/* Bottom sep */}
                {!collapsed && (
                    <div
                        style={{
                            position: 'absolute',
                            bottom: 12,
                            left: 12,
                            right: 12,
                            borderRadius: 12,
                            background: 'rgba(255,255,255,0.05)',
                            padding: '10px 14px',
                        }}
                    >
                        <p style={{ margin: 0, fontSize: 11, fontWeight: 600, color: 'var(--color-accent)' }}>
                            AutoRent Partner
                        </p>
                        <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>Cổng quản lý đối tác</p>
                    </div>
                )}
            </Sider>

            {/* ═══ MAIN ═══ */}
            <Layout
                style={{
                    marginLeft: collapsed ? 68 : 232,
                    transition: 'margin-left 0.2s',
                    background: 'var(--color-gray-50)',
                }}
            >
                {/* Header */}
                <Header
                    style={{
                        background: 'var(--color-white)',
                        padding: '0 24px',
                        height: 60,
                        lineHeight: '60px',
                        position: 'sticky',
                        top: 0,
                        zIndex: 99,
                        boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div
                            style={{
                                width: 3,
                                height: 20,
                                borderRadius: 99,
                                background: 'var(--color-primary)',
                                flexShrink: 0,
                            }}
                        />
                        <h1 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#111827' }}>{pageTitle}</h1>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <Link
                            to="/"
                            style={{
                                fontSize: 13,
                                color: 'var(--color-text-muted)',
                                textDecoration: 'none',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 4,
                            }}
                        >
                            <Home size={15} /> Trang chủ
                        </Link>
                        <Dropdown menu={dropdownItems} trigger={['click']} placement="bottomRight">
                            <button
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    borderRadius: 99,
                                    padding: '4px 10px 4px 4px',
                                    background: 'var(--color-gray-100)',
                                    border: 'none',
                                    cursor: 'pointer',
                                }}
                            >
                                <Avatar
                                    size={30}
                                    src={dataUser?.avatar || undefined}
                                    style={{
                                        background: 'var(--color-primary)',
                                        fontWeight: 700,
                                        fontSize: 13,
                                        flexShrink: 0,
                                    }}
                                >
                                    {!dataUser?.avatar && (dataUser?.fullName?.[0]?.toUpperCase() ?? 'P')}
                                </Avatar>
                                <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>
                                    {dataUser?.fullName ?? 'Đối tác'}
                                </span>
                                <ChevronDown size={13} style={{ color: 'var(--color-text-muted)' }} />
                            </button>
                        </Dropdown>
                    </div>
                </Header>

                {/* Content */}
                <Content
                    style={{
                        padding: activeKey === '/provider/chat' ? 0 : 24,
                        minHeight: 'calc(100vh - 60px)',
                        overflowY: activeKey === '/provider/chat' ? 'hidden' : 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >
                    {children}
                </Content>
            </Layout>
        </Layout>
    );
}
