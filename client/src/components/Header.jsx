import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button, Avatar, Dropdown, Select, message } from 'antd';
import {
    Car,
    Search,
    Home,
    LayoutGrid,
    FileText,
    Heart,
    User,
    LogOut,
    History,
    ChevronDown,
    Menu,
    X,
    Bell,
    Briefcase,
    MapPin,
} from 'lucide-react';

import { useStore } from '../hooks/useStore';
import NotificationBell from './NotificationBell';
import { requestLogout } from '../config/UserRequest';

const NAV = [
    { label: 'Trang chủ', path: '/', icon: <Home size={16} /> },
    { label: 'Danh sách xe', path: '/vehicles', icon: <LayoutGrid size={16} /> },
    { label: 'Đơn thuê', path: '/profile/history', icon: <FileText size={16} /> },
    { label: 'Yêu thích', path: '/profile/favorites', icon: <Heart size={16} /> },
];

const REGIONS = ['Hà Nội', 'Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ', 'Bình Dương', 'Đồng Nai', 'Nha Trang', 'Huế', 'Vũng Tàu', 'Đà Lạt', 'Quảng Ninh'];

export default function Header() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [searchValue, setSearchValue] = useState('');
    const [searchLocation, setSearchLocation] = useState(undefined);
    const location = useLocation();
    const navigate = useNavigate();

    const { dataUser, setDataUser } = useStore();
    const isLogged = !!dataUser?._id;
    const displayName = dataUser?.fullName || dataUser?.name || 'User';

    useEffect(() => {
        const fn = () => setScrolled(window.scrollY > 6);
        window.addEventListener('scroll', fn, { passive: true });
        return () => window.removeEventListener('scroll', fn);
    }, []);

    useEffect(() => {
        setMobileOpen(false);
    }, [location.pathname]);

    const isActive = (p) => (p === '/' ? location.pathname === '/' : location.pathname.startsWith(p));

    const handleSearch = () => {
        const params = new URLSearchParams();
        if (searchValue.trim()) params.set('search', searchValue.trim());
        if (searchLocation) params.set('location', searchLocation);
        navigate(`/vehicles?${params.toString()}`);
        setMobileOpen(false);
    };

    const handleLogout = async () => {
        try {
            await requestLogout();
        } catch { /* ignore */ } finally {
            if (setDataUser) setDataUser({});
            navigate('/login', { replace: true });
        }
    };

    const userMenu = [
        { key: 'profile', icon: <User size={14} />, label: <Link to="/profile">Thông tin cá nhân</Link> },
        { key: 'history', icon: <History size={14} />, label: <Link to="/profile/history">Lịch sử thuê</Link> },
        { key: 'favorites', icon: <Heart size={14} />, label: <Link to="/profile/favorites">Yêu thích</Link> },
        { type: 'divider' },
        { key: 'logout', icon: <LogOut size={14} />, label: <span onClick={handleLogout}>Đăng xuất</span>, danger: true },
    ];

    /* ─── Shared inline style objects ─── */
    const S = {
        header: {
            position: 'sticky',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 50,
            width: '100%',
            backgroundColor: 'white',
            borderBottom: scrolled ? 'none' : '1px solid #f3f4f6',
            boxShadow: scrolled ? '0 2px 16px rgba(0,0,0,0.08)' : 'none',
            transition: 'box-shadow 0.3s, border-color 0.3s',
        },
        inner: {
            maxWidth: 1400,
            margin: '0 auto',
            height: 68,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            padding: '0 24px',
        },
        logoIcon: {
            width: 42,
            height: 42,
            borderRadius: 12,
            background: 'linear-gradient(135deg, #16A34A 0%, #15803D 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            flexShrink: 0,
            boxShadow: '0 4px 14px rgba(22,163,74,0.3)',
        },
        btnLogin: {
            borderColor: '#16A34A',
            color: '#16A34A',
            borderRadius: 10,
            fontWeight: 600,
            height: 40,
        },
        btnRegister: {
            background: 'linear-gradient(135deg, #16A34A, #15803D)',
            border: 'none',
            borderRadius: 10,
            fontWeight: 600,
            height: 40,
            boxShadow: '0 4px 14px rgba(22,163,74,0.3)',
            color: 'white',
        },
    };

    return (
        <>
            <header style={S.header}>
                <div style={S.inner}>
                    {/* Logo */}
                    <Link
                        to="/"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            flexShrink: 0,
                            textDecoration: 'none',
                        }}
                    >
                        <div style={S.logoIcon}>
                            <Car size={22} strokeWidth={2.5} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
                            <span style={{ fontSize: 17, fontWeight: 800, color: '#15803D', letterSpacing: '-0.3px' }}>
                                AutoRent
                            </span>
                            <span style={{ fontSize: 10.5, color: '#9ca3af', fontWeight: 500, letterSpacing: '0.3px' }}>
                                Quản lý đặt xe
                            </span>
                        </div>
                    </Link>

                    {/* Search combo: tên xe + địa điểm */}
                    <div
                        className="search-bar"
                        style={{
                            flex: 1,
                            maxWidth: 520,
                            display: 'flex',
                            alignItems: 'center',
                            background: '#F0FDF4',
                            borderRadius: 999,
                            border: '1.5px solid #DCFCE7',
                            overflow: 'hidden',
                            transition: 'box-shadow 0.2s, border-color 0.2s',
                        }}
                        onFocus={(e) => {
                            e.currentTarget.style.borderColor = '#16A34A';
                            e.currentTarget.style.boxShadow = '0 0 0 3px rgba(22,163,74,0.12)';
                        }}
                        onBlur={(e) => {
                            if (!e.currentTarget.contains(e.relatedTarget)) {
                                e.currentTarget.style.borderColor = '#DCFCE7';
                                e.currentTarget.style.boxShadow = 'none';
                            }
                        }}
                    >
                        {/* Ô tìm kiếm tên xe */}
                        <div style={{ display: 'flex', alignItems: 'center', flex: 1, padding: '0 14px', gap: 8, minWidth: 0 }}>
                            <Search size={15} color="#16A34A" strokeWidth={2.5} style={{ flexShrink: 0 }} />
                            <input
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                placeholder="Tìm tên xe..."
                                style={{
                                    border: 'none',
                                    outline: 'none',
                                    background: 'transparent',
                                    fontSize: 14,
                                    color: '#111827',
                                    width: '100%',
                                    fontWeight: 500,
                                }}
                            />
                        </div>

                        {/* Dải phân cách */}
                        <div style={{ width: 1, height: 20, background: '#BBF7D0', flexShrink: 0 }} />

                        {/* Dropdown địa điểm */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 10px 0 12px', flexShrink: 0 }}>
                            <MapPin size={14} color="#16A34A" strokeWidth={2.5} />
                            <Select
                                variant="borderless"
                                value={searchLocation}
                                onChange={setSearchLocation}
                                placeholder="Địa điểm"
                                style={{ width: 130, background: 'transparent' }}
                                allowClear
                                options={REGIONS.map((r) => ({ value: r, label: r }))}
                                popupMatchSelectWidth={false}
                                suffixIcon={<ChevronDown size={13} color="#6B7280" />}
                                styles={{ selection: { color: '#374151', fontWeight: 500, fontSize: 14 } }}
                            />
                        </div>

                        {/* Nút tìm */}
                        <button
                            onClick={handleSearch}
                            style={{
                                flexShrink: 0,
                                margin: 4,
                                height: 36,
                                padding: '0 18px',
                                background: 'linear-gradient(135deg,#16A34A,#15803D)',
                                border: 'none',
                                borderRadius: 999,
                                color: '#fff',
                                fontSize: 13,
                                fontWeight: 700,
                                cursor: 'pointer',
                                transition: 'opacity 0.15s',
                                whiteSpace: 'nowrap',
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.85')}
                            onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
                        >
                            Tìm
                        </button>
                    </div>

                    {/* Nav – desktop */}
                    <nav style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        {NAV.map((link) => {
                            const active = isActive(link.path);
                            return (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    style={{
                                        position: 'relative',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 6,
                                        padding: '8px 14px',
                                        borderRadius: 12,
                                        fontSize: 14,
                                        fontWeight: active ? 600 : 500,
                                        color: active ? '#16A34A' : '#4b5563',
                                        backgroundColor: active ? '#DCFCE7' : 'transparent',
                                        textDecoration: 'none',
                                        whiteSpace: 'nowrap',
                                        transition: 'all 0.15s',
                                    }}
                                >
                                    <span style={{ opacity: active ? 1 : 0.6, display: 'flex', alignItems: 'center' }}>
                                        {link.icon}
                                    </span>
                                    {link.label}
                                    {active && (
                                        <span
                                            style={{
                                                position: 'absolute',
                                                bottom: 3,
                                                left: '50%',
                                                transform: 'translateX(-50%)',
                                                width: 16,
                                                height: 3,
                                                background: '#16A34A',
                                                borderRadius: 99,
                                            }}
                                        />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Auth */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0 }}>
                        {isLogged && dataUser ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <NotificationBell />
                                {dataUser.providerStatus === 'pending' ? (
                                    <div
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            padding: '4px 10px',
                                            backgroundColor: '#F3F4F6',
                                            color: '#6B7280',
                                            borderRadius: 8,
                                            fontSize: 13,
                                            fontWeight: 700,
                                        }}
                                    >
                                        <History size={14} style={{ marginRight: 6 }} /> Chờ Duyệt
                                    </div>
                                ) : !dataUser.isProvider ? (
                                    <Link
                                        to="/register-provider"
                                        style={{ textDecoration: 'none', display: 'none' }}
                                        className="lg-flex"
                                    >
                                        <Button
                                            type="primary"
                                            size="middle"
                                            style={{ backgroundColor: '#16A34A', borderRadius: 8, fontWeight: 600 }}
                                        >
                                            Cùng làm Đối Tác
                                        </Button>
                                    </Link>
                                ) : (
                                    <div
                                        style={{
                                            display: 'none',
                                            alignItems: 'center',
                                            padding: '4px 10px',
                                            backgroundColor: '#FEF3C7',
                                            color: '#D97706',
                                            borderRadius: 8,
                                            fontSize: 13,
                                            fontWeight: 700,
                                        }}
                                        className="lg-flex"
                                    >
                                        <Briefcase size={14} style={{ marginRight: 6 }} /> Đối Tác
                                    </div>
                                )}

                                <Dropdown menu={{ items: userMenu }} placement="bottomRight" trigger={['click']} arrow>
                                    <div
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 10,
                                            cursor: 'pointer',
                                            padding: '6px 12px 6px 6px',
                                            borderRadius: 999,
                                            border: '1px solid #e5e7eb',
                                            transition: 'all 0.2s',
                                        }}
                                    >
                                        <Avatar
                                            size={32}
                                            src={dataUser?.avatar}
                                            style={{
                                                background: 'linear-gradient(135deg,#16A34A,#FACC15)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontWeight: 700,
                                            }}
                                        >
                                            {displayName[0]?.toUpperCase() ?? <User size={14} />}
                                        </Avatar>
                                        <span
                                            style={{
                                                fontSize: 14,
                                                fontWeight: 600,
                                                color: '#374151',
                                                maxWidth: 100,
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            {displayName}
                                        </span>
                                        <ChevronDown size={14} style={{ color: '#9ca3af' }} />
                                    </div>
                                </Dropdown>
                            </div>
                        ) : (
                            <>
                                <Link to="/login" style={{ textDecoration: 'none' }}>
                                    <Button size="large" style={S.btnLogin}>
                                        Đăng nhập
                                    </Button>
                                </Link>
                                <Link to="/register" style={{ textDecoration: 'none' }}>
                                    <Button size="large" style={S.btnRegister}>
                                        Đăng ký
                                    </Button>
                                </Link>
                            </>
                        )}

                        {/* Mobile toggle */}
                        <button
                            onClick={() => setMobileOpen(!mobileOpen)}
                            style={{ display: 'none' }}
                            className="mobile-menu-btn"
                        >
                            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
                        </button>
                    </div>
                </div>

                {/* Mobile Drawer */}
                {mobileOpen && (
                    <div style={{ backgroundColor: 'white', borderTop: '1px solid #f3f4f6', padding: 16 }}>
                        <Input
                            size="large"
                            placeholder="Tìm kiếm xe..."
                            prefix={<Search size={16} style={{ color: '#16A34A' }} />}
                            value={searchValue}
                            onChange={e => setSearchValue(e.target.value)}
                            onPressEnter={() => handleSearch()}
                            style={{ borderRadius: 12, marginBottom: 12 }}
                        />
                        {NAV.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 12,
                                    padding: '12px 16px',
                                    borderRadius: 12,
                                    color: isActive(link.path) ? '#16A34A' : '#374151',
                                    backgroundColor: isActive(link.path) ? '#DCFCE7' : 'transparent',
                                    fontWeight: 500,
                                    marginBottom: 4,
                                    textDecoration: 'none',
                                }}
                            >
                                {link.icon} {link.label}
                            </Link>
                        ))}
                        <div
                            style={{
                                display: 'flex',
                                gap: 12,
                                marginTop: 12,
                                paddingTop: 12,
                                borderTop: '1px solid #f3f4f6',
                            }}
                        >
                            {!isLogged ? (
                                <>
                                    <Link
                                        to="/login"
                                        style={{ width: '100%', textDecoration: 'none', display: 'block' }}
                                    >
                                        <Button block size="large" style={S.btnLogin}>
                                            Đăng nhập
                                        </Button>
                                    </Link>
                                    <Link
                                        to="/register"
                                        style={{ width: '100%', textDecoration: 'none', display: 'block' }}
                                    >
                                        <Button block size="large" style={S.btnRegister}>
                                            Đăng ký
                                        </Button>
                                    </Link>
                                </>
                            ) : (
                                <Button block danger size="large" onClick={handleLogout} icon={<LogOut size={16} />}>
                                    Đăng xuất
                                </Button>
                            )}
                        </div>
                    </div>
                )}
            </header>

            <style>{`
                @media (max-width: 1024px) {
                    .mobile-menu-btn { display: flex !important; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 10px; background: #F0FDF4; color: #16A34A; border: 1px solid #DCFCE7; cursor: pointer; }
                }
                @media (max-width: 1024px) {
                    nav { display: none !important; }
                }
                @media (max-width: 768px) {
                    .search-bar { display: none !important; }
                }
            `}</style>
        </>
    );
}
