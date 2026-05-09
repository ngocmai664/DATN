import { useEffect, useState } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { Avatar, Badge, message } from 'antd';
import { User, History, LogOut, Heart, ShieldCheck, MessageCircle } from 'lucide-react';
import { io } from 'socket.io-client';
import { useStore } from '../hooks/useStore.jsx';
import { requestGetConversations } from '../config/ChatRequest';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
import Header from '../components/Header';

function SidebarItem({ icon, label, active, onClick, badge }) {
    return (
        <button
            onClick={onClick}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                width: '100%',
                padding: '12px 16px',
                borderRadius: 12,
                border: 'none',
                background: active ? '#DCFCE7' : 'transparent',
                color: active ? '#15803D' : '#374151',
                fontWeight: active ? 700 : 500,
                fontSize: 14,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.18s',
            }}
            onMouseEnter={(e) => {
                if (!active) e.currentTarget.style.background = '#F9FAFB';
            }}
            onMouseLeave={(e) => {
                if (!active) e.currentTarget.style.background = 'transparent';
            }}
        >
            <span style={{ color: active ? '#16A34A' : '#9CA3AF', display: 'flex', position: 'relative' }}>
                {icon}
                {badge > 0 && (
                    <span style={{
                        position: 'absolute',
                        top: -4,
                        right: -4,
                        minWidth: 14,
                        height: 14,
                        borderRadius: 99,
                        background: '#EF4444',
                        color: '#fff',
                        fontSize: 9,
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0 3px',
                        lineHeight: 1,
                    }}>
                        {badge > 9 ? '9+' : badge}
                    </span>
                )}
            </span>
            <span style={{ flex: 1 }}>{label}</span>
            {badge > 0 && (
                <Badge
                    count={badge}
                    size="small"
                    style={{ backgroundColor: '#EF4444', fontSize: 10 }}
                />
            )}
        </button>
    );
}

export default function Profile() {
    const navigate = useNavigate();
    const location = useLocation();
    const { dataUser, setDataUser } = useStore();
    const [unreadMessages, setUnreadMessages] = useState(0);

    useEffect(() => {
        if (!dataUser) {
            navigate('/login');
        }
    }, [dataUser, navigate]);

    // Load unread count khi mount
    useEffect(() => {
        if (!dataUser?._id) return;
        requestGetConversations('customer')
            .then((r) => {
                const convs = r.data.metadata || [];
                const total = convs.reduce((s, c) => s + (c.unread?.customer || 0), 0);
                setUnreadMessages(total);
            })
            .catch(() => {});
    }, [dataUser?._id]);

    // Socket để cập nhật real-time khi có tin nhắn mới
    useEffect(() => {
        if (!dataUser?._id) return;
        const s = io(SOCKET_URL, { withCredentials: true, transports: ['websocket', 'polling'] });
        s.on('new_message', (msg) => {
            // Chỉ tăng badge khi không đang ở trang messages (vì ProfileMessages tự xử lý)
            const onMessagesPage = window.location.pathname.endsWith('/messages');
            if (msg.senderRole === 'provider' && !onMessagesPage) {
                setUnreadMessages((prev) => prev + 1);
            }
        });
        // Khi user đọc hết trong ProfileMessages, reset badge
        s.on('messages_read', ({ role }) => {
            if (role === 'customer') setUnreadMessages(0);
        });
        return () => s.disconnect();
    }, [dataUser?._id]);

    const handleLogout = () => {
        setDataUser(null);
        document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        message.success('Đăng xuất thành công');
        navigate('/');
    };

    if (!dataUser) return null;

    const displayName = dataUser.fullName || dataUser.name || 'Người dùng';
    const initials = displayName[0]?.toUpperCase() ?? 'U';

    const currentTab = location.pathname.split('/').pop() || 'info';

    return (
        <div style={{ minHeight: '100vh', background: '#F9FAFB' }}>
            <Header />

            <div
                style={{
                    maxWidth: 1200,
                    margin: '0 auto',
                    padding: '40px 24px',
                    display: 'flex',
                    gap: 28,
                    alignItems: 'flex-start',
                }}
            >
                {/* ── SIDEBAR ── */}
                <aside
                    style={{
                        width: 260,
                        flexShrink: 0,
                        background: '#fff',
                        borderRadius: 20,
                        border: '1px solid #F3F4F6',
                        boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                        overflow: 'hidden',
                        position: 'sticky',
                        top: 88,
                    }}
                >
                    {/* Profile chip */}
                    <div
                        style={{
                            background: 'linear-gradient(135deg, #16A34A 0%, #15803D 100%)',
                            padding: '28px 20px',
                            textAlign: 'center',
                        }}
                    >
                        <Avatar
                            size={72}
                            src={dataUser.avatar}
                            style={{
                                background: 'rgba(255,255,255,0.25)',
                                fontWeight: 800,
                                fontSize: 28,
                                border: '3px solid rgba(255,255,255,0.5)',
                            }}
                        >
                            {initials}
                        </Avatar>
                        <div style={{ marginTop: 12, fontWeight: 800, fontSize: 16, color: '#fff' }}>{displayName}</div>
                        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 4 }}>
                            {dataUser.email}
                        </div>
                        {dataUser.isProvider && (
                            <span
                                style={{
                                    marginTop: 10,
                                    display: 'inline-block',
                                    fontSize: 11,
                                    fontWeight: 700,
                                    background: 'rgba(255,255,255,0.2)',
                                    color: '#fff',
                                    padding: '3px 10px',
                                    borderRadius: 99,
                                }}
                            >
                                ✓ Đối tác
                            </span>
                        )}
                    </div>

                    {/* Nav items */}
                    <div style={{ padding: '12px 10px' }}>
                        <SidebarItem
                            icon={<User size={18} />}
                            label="Thông tin cá nhân"
                            active={currentTab === 'info'}
                            onClick={() => navigate('/profile/info')}
                        />
                        <SidebarItem
                            icon={<History size={18} />}
                            label="Lịch sử thuê xe"
                            active={currentTab === 'history'}
                            onClick={() => navigate('/profile/history')}
                        />
                        <SidebarItem
                            icon={<Heart size={18} />}
                            label="Xe yêu thích"
                            active={currentTab === 'favorites'}
                            onClick={() => navigate('/profile/favorites')}
                        />
                        <SidebarItem
                            icon={<ShieldCheck size={18} />}
                            label="Xác thực danh tính"
                            active={currentTab === 'kyc'}
                            onClick={() => navigate('/profile/kyc')}
                        />
                        <SidebarItem
                            icon={<MessageCircle size={18} />}
                            label="Tin nhắn"
                            active={currentTab === 'messages'}
                            badge={currentTab !== 'messages' ? unreadMessages : 0}
                            onClick={() => {
                                setUnreadMessages(0);
                                navigate('/profile/messages');
                            }}
                        />
                    </div>

                    {/* Logout */}
                    <div style={{ padding: '0 10px 14px' }}>
                        <div style={{ height: 1, background: '#F3F4F6', margin: '4px 6px 12px' }} />
                        <button
                            onClick={handleLogout}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 12,
                                width: '100%',
                                padding: '12px 16px',
                                borderRadius: 12,
                                border: 'none',
                                background: '#FEF2F2',
                                color: '#DC2626',
                                fontWeight: 600,
                                fontSize: 14,
                                cursor: 'pointer',
                                transition: 'background 0.18s',
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = '#FEE2E2')}
                            onMouseLeave={(e) => (e.currentTarget.style.background = '#FEF2F2')}
                        >
                            <LogOut size={18} /> Đăng xuất
                        </button>
                    </div>
                </aside>

                {/* ── CONTENT ── */}
                <div style={{ flex: 1, minWidth: 0 }}>
                    <Outlet />
                </div>
            </div>
        </div>
    );
}
