import { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { Input, Spin, Badge } from 'antd';
import { Send, MessageCircle, ChevronLeft, Car, Search } from 'lucide-react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/vi';
import { useStore } from '../../hooks/useStore';
import { requestGetConversations, requestGetMessages } from '../../config/ChatRequest';

dayjs.extend(relativeTime);
dayjs.locale('vi');

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/* ─── Avatar ─── */
function AvatarInitials({ name = '', size = 36 }) {
    const colors = [
        'linear-gradient(135deg,#16A34A,#4ADE80)',
        'linear-gradient(135deg,#3B82F6,#60A5FA)',
        'linear-gradient(135deg,#F59E0B,#FCD34D)',
        'linear-gradient(135deg,#EF4444,#F87171)',
        'linear-gradient(135deg,#8B5CF6,#A78BFA)',
    ];
    const idx = (name.charCodeAt(0) || 0) % colors.length;
    return (
        <div
            style={{
                width: size,
                height: size,
                borderRadius: '50%',
                background: colors[idx],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontWeight: 800,
                fontSize: size * 0.42,
                flexShrink: 0,
                boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
            }}
        >
            {(name || '?')[0].toUpperCase()}
        </div>
    );
}

/* ─── Message bubble ─── */
function Bubble({ msg, isOwn }) {
    return (
        <div style={{ display: 'flex', justifyContent: isOwn ? 'flex-end' : 'flex-start', marginBottom: 10 }}>
            <div
                style={{
                    maxWidth: '72%',
                    padding: '10px 16px',
                    borderRadius: isOwn ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                    background: isOwn
                        ? 'linear-gradient(135deg,#16A34A,#15803D)'
                        : '#F3F4F6',
                    color: isOwn ? '#fff' : '#111827',
                    fontSize: 14,
                    lineHeight: 1.6,
                    boxShadow: isOwn
                        ? '0 2px 8px rgba(22,163,74,0.3)'
                        : '0 1px 4px rgba(0,0,0,0.06)',
                }}
            >
                <div>{msg.text}</div>
                <div
                    style={{
                        fontSize: 10,
                        marginTop: 4,
                        color: isOwn ? 'rgba(255,255,255,0.65)' : '#9CA3AF',
                        textAlign: 'right',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: 4,
                    }}
                >
                    {dayjs(msg.createdAt).format('HH:mm')}
                    {isOwn && msg.readAt && (
                        <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.8)' }}>✓✓</span>
                    )}
                    {isOwn && !msg.readAt && (
                        <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.5)' }}>✓</span>
                    )}
                </div>
            </div>
        </div>
    );
}

/* ─── Conversation Item ─── */
function ConvItem({ conv, isActive, onClick }) {
    const unread = conv.unread?.customer || 0;
    const name = conv.provider?.name || 'Nhà cung cấp';
    const hasUnread = unread > 0;

    return (
        <div
            onClick={onClick}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '14px 16px',
                cursor: 'pointer',
                background: isActive ? '#F0FDF4' : 'transparent',
                borderLeft: isActive ? '3px solid #16A34A' : '3px solid transparent',
                transition: 'all 0.15s',
                borderBottom: '1px solid #F9FAFB',
            }}
            onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = '#F9FAFB'; }}
            onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
        >
            <div style={{ position: 'relative' }}>
                <AvatarInitials name={name} size={44} />
                {hasUnread && (
                    <div style={{
                        position: 'absolute',
                        top: -2,
                        right: -2,
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: '#EF4444',
                        border: '2px solid #fff',
                    }} />
                )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div
                        style={{
                            fontWeight: hasUnread ? 800 : 600,
                            fontSize: 14,
                            color: '#111827',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            maxWidth: 140,
                        }}
                    >
                        {name}
                    </div>
                    <div style={{ fontSize: 11, color: '#9CA3AF', flexShrink: 0, marginLeft: 6 }}>
                        {conv.lastMessageAt
                            ? dayjs().diff(dayjs(conv.lastMessageAt), 'hour') < 24
                                ? dayjs(conv.lastMessageAt).format('HH:mm')
                                : dayjs(conv.lastMessageAt).format('DD/MM')
                            : ''}
                    </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 3 }}>
                    <div
                        style={{
                            fontSize: 12,
                            color: hasUnread ? '#111827' : '#9CA3AF',
                            fontWeight: hasUnread ? 600 : 400,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            maxWidth: 170,
                        }}
                    >
                        {conv.lastMessage || 'Bắt đầu cuộc trò chuyện...'}
                    </div>
                    {hasUnread && (
                        <Badge
                            count={unread}
                            size="small"
                            style={{ backgroundColor: '#16A34A', flexShrink: 0, marginLeft: 4 }}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}

/* ─── MAIN COMPONENT ─── */
export default function ProfileMessages() {
    const { dataUser } = useStore();
    const [conversations, setConversations] = useState([]);
    const [activeConv, setActiveConv] = useState(null);
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(false);
    const [msgLoading, setMsgLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [isMobileChat, setIsMobileChat] = useState(false);
    const socketRef = useRef(null);
    const bottomRef = useRef(null);
    const inputRef = useRef(null);

    // Tổng unread để hiển thị bên ngoài (export qua window)
    const totalUnread = conversations.reduce((s, c) => s + (c.unread?.customer || 0), 0);
    useEffect(() => {
        window.__profileMessagesUnread = totalUnread;
    }, [totalUnread]);

    /* ─── Socket ─── */
    useEffect(() => {
        const s = io(SOCKET_URL, { withCredentials: true, transports: ['websocket', 'polling'] });
        socketRef.current = s;

        s.on('new_message', (msg) => {
            setMessages((prev) => {
                if (prev.find((m) => m._id === msg._id)) return prev;
                return [...prev, msg];
            });
            setConversations((prev) =>
                prev.map((c) =>
                    c._id === msg.conversation
                        ? {
                              ...c,
                              lastMessage: msg.text,
                              lastMessageAt: msg.createdAt,
                              unread: {
                                  ...c.unread,
                                  customer:
                                      msg.senderRole === 'provider'
                                          ? (c.unread?.customer || 0) + 1
                                          : c.unread?.customer || 0,
                              },
                          }
                        : c,
                ),
            );
        });

        s.on('messages_read', ({ conversationId, role }) => {
            if (role === 'provider') {
                // Provider đã đọc tin nhắn của ta → cập nhật readAt cho các tin của customer
                setMessages((prev) =>
                    prev.map((m) =>
                        m.senderRole === 'customer' && !m.readAt ? { ...m, readAt: new Date().toISOString() } : m,
                    ),
                );
            }
        });

        return () => s.disconnect();
    }, []);

    /* ─── Load conversations ─── */
    useEffect(() => {
        if (!dataUser?._id) return;
        setLoading(true);
        requestGetConversations('customer')
            .then((r) => setConversations(r.data.metadata || []))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [dataUser?._id]);

    /* ─── Select conversation ─── */
    const handleSelectConv = useCallback(
        async (conv) => {
            if (activeConv?._id === conv._id) return;
            if (activeConv?._id) socketRef.current?.emit('leave_conversation', { conversationId: activeConv._id });

            setActiveConv(conv);
            setMessages([]);
            setMsgLoading(true);
            setIsMobileChat(true);

            try {
                const r = await requestGetMessages(conv._id);
                setMessages(r.data.metadata || []);
            } finally {
                setMsgLoading(false);
            }

            socketRef.current?.emit('join_conversation', { conversationId: conv._id });
            socketRef.current?.emit('mark_read', { conversationId: conv._id, role: 'customer' });

            setConversations((prev) =>
                prev.map((c) => (c._id === conv._id ? { ...c, unread: { ...c.unread, customer: 0 } } : c)),
            );

            setTimeout(() => inputRef.current?.focus(), 100);
        },
        [activeConv],
    );

    /* ─── Auto-scroll ─── */
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    /* ─── Send ─── */
    const handleSend = () => {
        if (!text.trim() || !activeConv) return;
        socketRef.current?.emit('send_message', {
            conversationId: activeConv._id,
            senderId: dataUser._id,
            senderRole: 'customer',
            senderName: dataUser.fullName || dataUser.name || 'Khách hàng',
            text: text.trim(),
        });
        setText('');
    };

    const filteredConvs = conversations.filter((c) =>
        (c.provider?.name || '').toLowerCase().includes(search.toLowerCase()),
    );

    const providerName = activeConv?.provider?.name || 'Nhà cung cấp';

    return (
        <div
            style={{
                background: '#fff',
                borderRadius: 20,
                border: '1px solid #F3F4F6',
                boxShadow: '0 2px 16px rgba(0,0,0,0.06)',
                overflow: 'hidden',
                display: 'flex',
                height: 'calc(100vh - 200px)',
                minHeight: 520,
            }}
        >
            {/* ── SIDEBAR: danh sách cuộc trò chuyện ── */}
            <div
                style={{
                    width: isMobileChat && window.innerWidth < 768 ? 0 : 280,
                    flexShrink: 0,
                    borderRight: '1px solid #F0F0F0',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    transition: 'width 0.2s',
                    background: '#FAFAFA',
                }}
            >
                {/* Header */}
                <div style={{ padding: '18px 16px 12px', borderBottom: '1px solid #F0F0F0', background: '#fff' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                        <div
                            style={{
                                width: 34,
                                height: 34,
                                borderRadius: 10,
                                background: 'linear-gradient(135deg,#16A34A,#15803D)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <MessageCircle size={16} color="#fff" />
                        </div>
                        <div>
                            <div style={{ fontWeight: 800, fontSize: 15, color: '#111827' }}>Tin nhắn</div>
                            {totalUnread > 0 && (
                                <div style={{ fontSize: 11, color: '#EF4444', fontWeight: 600 }}>
                                    {totalUnread} tin chưa đọc
                                </div>
                            )}
                        </div>
                    </div>
                    {/* Search */}
                    <div style={{ position: 'relative' }}>
                        <Search
                            size={13}
                            color="#9CA3AF"
                            style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }}
                        />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Tìm nhà cung cấp..."
                            style={{
                                width: '100%',
                                padding: '8px 10px 8px 30px',
                                borderRadius: 10,
                                border: '1px solid #E5E7EB',
                                fontSize: 13,
                                outline: 'none',
                                background: '#F9FAFB',
                                boxSizing: 'border-box',
                                color: '#374151',
                            }}
                        />
                    </div>
                </div>

                {/* Conversation list */}
                <div style={{ flex: 1, overflowY: 'auto' }}>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: 40 }}>
                            <Spin />
                        </div>
                    ) : filteredConvs.length === 0 ? (
                        <div style={{ padding: '48px 20px', textAlign: 'center', color: '#9CA3AF' }}>
                            <MessageCircle size={40} style={{ marginBottom: 10, opacity: 0.2 }} />
                            <div style={{ fontSize: 13, fontWeight: 600 }}>
                                {search ? 'Không tìm thấy' : 'Chưa có cuộc trò chuyện nào'}
                            </div>
                            {!search && (
                                <div style={{ fontSize: 12, marginTop: 6, color: '#D1D5DB' }}>
                                    Nhắn tin với chủ xe từ trang chi tiết xe
                                </div>
                            )}
                        </div>
                    ) : (
                        filteredConvs.map((conv) => (
                            <ConvItem
                                key={conv._id}
                                conv={conv}
                                isActive={activeConv?._id === conv._id}
                                onClick={() => handleSelectConv(conv)}
                            />
                        ))
                    )}
                </div>
            </div>

            {/* ── CHAT PANEL ── */}
            {!activeConv ? (
                <div
                    style={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexDirection: 'column',
                        gap: 12,
                        color: '#9CA3AF',
                        background: '#FAFAFA',
                    }}
                >
                    <div
                        style={{
                            width: 80,
                            height: 80,
                            borderRadius: 24,
                            background: 'linear-gradient(135deg,#F0FDF4,#DCFCE7)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: 4,
                        }}
                    >
                        <MessageCircle size={36} color="#16A34A" style={{ opacity: 0.7 }} />
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: '#374151' }}>Chọn một cuộc trò chuyện</div>
                    <div style={{ fontSize: 13, color: '#9CA3AF', textAlign: 'center', maxWidth: 260 }}>
                        Xem lại tin nhắn với các nhà cung cấp xe và nhận thông báo khi có phản hồi
                    </div>
                </div>
            ) : (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    {/* Chat Header */}
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            padding: '12px 20px',
                            borderBottom: '1px solid #F0F0F0',
                            background: '#fff',
                            boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                        }}
                    >
                        {window.innerWidth < 768 && (
                            <button
                                onClick={() => { setActiveConv(null); setIsMobileChat(false); }}
                                style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}
                            >
                                <ChevronLeft size={20} color="#374151" />
                            </button>
                        )}
                        <AvatarInitials name={providerName} size={42} />
                        <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 800, fontSize: 15, color: '#111827' }}>{providerName}</div>
                            <div
                                style={{
                                    fontSize: 11,
                                    color: '#9CA3AF',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    marginTop: 1,
                                }}
                            >
                                <Car size={10} />
                                Nhà cung cấp xe
                            </div>
                        </div>
                        {/* Unread badge of this conv from provider */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div
                                style={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: '50%',
                                    background: '#22C55E',
                                    boxShadow: '0 0 0 3px rgba(34,197,94,0.2)',
                                }}
                            />
                            <span style={{ fontSize: 11, color: '#6B7280' }}>Trực tuyến</span>
                        </div>
                    </div>

                    {/* Messages area */}
                    <div
                        style={{
                            flex: 1,
                            overflowY: 'auto',
                            padding: '20px 20px 8px',
                            background: '#FAFAFA',
                        }}
                    >
                        {msgLoading ? (
                            <div style={{ textAlign: 'center', padding: 40 }}>
                                <Spin />
                            </div>
                        ) : messages.length === 0 ? (
                            <div
                                style={{
                                    textAlign: 'center',
                                    padding: '60px 20px',
                                    color: '#9CA3AF',
                                }}
                            >
                                <div style={{ fontSize: 32, marginBottom: 8 }}>👋</div>
                                <div style={{ fontSize: 14, fontWeight: 600, color: '#374151' }}>
                                    Bắt đầu trò chuyện với {providerName}
                                </div>
                                <div style={{ fontSize: 12, marginTop: 4 }}>
                                    Hỏi về xe, giá cả hoặc các điều kiện thuê xe
                                </div>
                            </div>
                        ) : (
                            <>
                                {messages.map((msg, idx) => {
                                    const prevMsg = messages[idx - 1];
                                    const showDate =
                                        !prevMsg ||
                                        !dayjs(msg.createdAt).isSame(dayjs(prevMsg.createdAt), 'day');
                                    return (
                                        <div key={msg._id}>
                                            {showDate && (
                                                <div
                                                    style={{
                                                        textAlign: 'center',
                                                        fontSize: 11,
                                                        color: '#9CA3AF',
                                                        margin: '12px 0 8px',
                                                        fontWeight: 600,
                                                    }}
                                                >
                                                    {dayjs(msg.createdAt).format('DD/MM/YYYY')}
                                                </div>
                                            )}
                                            <Bubble msg={msg} isOwn={msg.senderRole === 'customer'} />
                                        </div>
                                    );
                                })}
                            </>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* Input area */}
                    <div
                        style={{
                            padding: '12px 16px',
                            borderTop: '1px solid #F0F0F0',
                            background: '#fff',
                            display: 'flex',
                            gap: 10,
                            alignItems: 'center',
                        }}
                    >
                        <Input
                            ref={inputRef}
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            onPressEnter={handleSend}
                            placeholder={`Nhắn tin cho ${providerName}...`}
                            style={{
                                borderRadius: 24,
                                flex: 1,
                                height: 44,
                                fontSize: 14,
                                border: '1.5px solid #E5E7EB',
                            }}
                        />
                        <button
                            onClick={handleSend}
                            disabled={!text.trim()}
                            style={{
                                width: 44,
                                height: 44,
                                borderRadius: '50%',
                                border: 'none',
                                cursor: text.trim() ? 'pointer' : 'default',
                                background: text.trim()
                                    ? 'linear-gradient(135deg,#16A34A,#15803D)'
                                    : '#F3F4F6',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.2s',
                                flexShrink: 0,
                                boxShadow: text.trim() ? '0 2px 8px rgba(22,163,74,0.4)' : 'none',
                            }}
                        >
                            <Send size={16} color={text.trim() ? '#fff' : '#9CA3AF'} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
