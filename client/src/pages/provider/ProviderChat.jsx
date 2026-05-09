import { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { Input, Spin, Badge } from 'antd';
import { Send, MessageCircle, User } from 'lucide-react';
import dayjs from 'dayjs';
import { useStore } from '../../hooks/useStore';
import { requestGetConversations, requestGetMessages } from '../../config/ChatRequest';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function AvatarInitials({ name = '', size = 36 }) {
    return (
        <div
            style={{
                width: size,
                height: size,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #6366F1, #4F46E5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontWeight: 800,
                fontSize: size * 0.4,
                flexShrink: 0,
            }}
        >
            {(name || '?')[0].toUpperCase()}
        </div>
    );
}

function Bubble({ msg, isOwn }) {
    return (
        <div style={{ display: 'flex', justifyContent: isOwn ? 'flex-end' : 'flex-start', marginBottom: 8 }}>
            <div
                style={{
                    maxWidth: '70%',
                    padding: '10px 14px',
                    borderRadius: isOwn ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                    background: isOwn ? 'linear-gradient(135deg, #6366F1, #4F46E5)' : '#F3F4F6',
                    color: isOwn ? '#fff' : '#111827',
                    fontSize: 14,
                    lineHeight: 1.5,
                    boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
                }}
            >
                <div>{msg.text}</div>
                <div
                    style={{
                        fontSize: 10,
                        marginTop: 4,
                        color: isOwn ? 'rgba(255,255,255,0.7)' : '#9CA3AF',
                        textAlign: 'right',
                    }}
                >
                    {dayjs(msg.createdAt).format('HH:mm')}
                </div>
            </div>
        </div>
    );
}

export default function ProviderChat() {
    const { dataUser } = useStore();
    const [conversations, setConversations] = useState([]);
    const [activeConv, setActiveConv] = useState(null);
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(false);
    const [msgLoading, setMsgLoading] = useState(false);
    const socketRef = useRef(null);
    const bottomRef = useRef(null);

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
                                  provider:
                                      msg.senderRole === 'customer'
                                          ? (c.unread?.provider || 0) + 1
                                          : c.unread?.provider || 0,
                              },
                          }
                        : c,
                ),
            );
        });
        return () => s.disconnect();
    }, []);

    useEffect(() => {
        if (!dataUser?._id) return;
        setLoading(true);
        requestGetConversations('provider')
            .then((r) => setConversations(r.data.metadata || []))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [dataUser?._id]);

    const handleSelectConv = useCallback(
        async (conv) => {
            if (activeConv?._id === conv._id) return;
            if (activeConv?._id) socketRef.current?.emit('leave_conversation', { conversationId: activeConv._id });
            setActiveConv(conv);
            setMessages([]);
            setMsgLoading(true);
            try {
                const r = await requestGetMessages(conv._id);
                setMessages(r.data.metadata || []);
            } finally {
                setMsgLoading(false);
            }
            socketRef.current?.emit('join_conversation', { conversationId: conv._id });
            socketRef.current?.emit('mark_read', { conversationId: conv._id, role: 'provider' });
            setConversations((prev) =>
                prev.map((c) => (c._id === conv._id ? { ...c, unread: { ...c.unread, provider: 0 } } : c)),
            );
        },
        [activeConv],
    );

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = () => {
        if (!text.trim() || !activeConv) return;
        socketRef.current?.emit('send_message', {
            conversationId: activeConv._id,
            senderId: dataUser._id,
            senderRole: 'provider',
            senderName: dataUser.name || dataUser.fullName || 'Nhà cung cấp',
            text: text.trim(),
        });
        setText('');
    };

    const customerName = activeConv?.customer?.fullName || activeConv?.customer?.name || 'Khách hàng';

    return (
        <div style={{ display: 'flex', height: 'calc(100vh - 60px)', background: '#F9FAFB', overflow: 'hidden' }}>
            {/* Sidebar */}
            <div
                style={{
                    width: 280,
                    flexShrink: 0,
                    borderRight: '1px solid #E5E7EB',
                    background: '#fff',
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    overflow: 'hidden',
                }}
            >
                <div style={{ padding: '20px 16px 14px', borderBottom: '1px solid #F3F4F6' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <MessageCircle size={18} color="#6366F1" />
                        <span style={{ fontWeight: 800, fontSize: 16, color: '#111827' }}>Tin nhắn</span>
                    </div>
                </div>
                <div style={{ flex: 1, overflowY: 'auto' }}>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: 32 }}>
                            <Spin />
                        </div>
                    ) : conversations.length === 0 ? (
                        <div style={{ padding: 32, textAlign: 'center', color: '#9CA3AF', fontSize: 13 }}>
                            Chưa có tin nhắn nào
                        </div>
                    ) : (
                        conversations.map((conv) => {
                            const unread = conv.unread?.provider || 0;
                            const isActive = activeConv?._id === conv._id;
                            return (
                                <div
                                    key={conv._id}
                                    onClick={() => handleSelectConv(conv)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 10,
                                        padding: '12px 14px',
                                        cursor: 'pointer',
                                        background: isActive ? '#EEF2FF' : 'transparent',
                                        borderLeft: isActive ? '3px solid #6366F1' : '3px solid transparent',
                                        transition: 'all 0.15s',
                                    }}
                                >
                                    <AvatarInitials name={conv.customer?.fullName || conv.customer?.name} />
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <div
                                                style={{
                                                    fontWeight: 700,
                                                    fontSize: 13,
                                                    color: '#111827',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                }}
                                            >
                                                {conv.customer?.fullName || conv.customer?.name || 'Khách hàng'}
                                            </div>
                                            <div
                                                style={{ fontSize: 10, color: '#9CA3AF', flexShrink: 0, marginLeft: 6 }}
                                            >
                                                {conv.lastMessageAt ? dayjs(conv.lastMessageAt).format('HH:mm') : ''}
                                            </div>
                                        </div>
                                        <div
                                            style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                marginTop: 2,
                                            }}
                                        >
                                            <div
                                                style={{
                                                    fontSize: 12,
                                                    color: '#6B7280',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                }}
                                            >
                                                {conv.lastMessage || 'Bắt đầu cuộc trò chuyện...'}
                                            </div>
                                            {unread > 0 && (
                                                <Badge
                                                    count={unread}
                                                    size="small"
                                                    style={{ backgroundColor: '#6366F1' }}
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Chat panel */}
            {!activeConv ? (
                <div
                    style={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexDirection: 'column',
                        gap: 10,
                        color: '#9CA3AF',
                    }}
                >
                    <MessageCircle size={48} style={{ opacity: 0.2 }} />
                    <div style={{ fontSize: 15, fontWeight: 600 }}>Chọn cuộc trò chuyện</div>
                </div>
            ) : (
                <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            padding: '14px 20px',
                            borderBottom: '1px solid #E5E7EB',
                            background: '#fff',
                        }}
                    >
                        <AvatarInitials name={customerName} size={40} />
                        <div>
                            <div style={{ fontWeight: 800, fontSize: 15, color: '#111827' }}>{customerName}</div>
                            <div
                                style={{
                                    fontSize: 11,
                                    color: '#9CA3AF',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 4,
                                }}
                            >
                                <User size={10} /> Khách hàng
                            </div>
                        </div>
                    </div>

                    <div style={{ flex: 1, overflowY: 'auto', padding: '20px 20px 8px' }}>
                        {msgLoading ? (
                            <div style={{ textAlign: 'center', padding: 32 }}>
                                <Spin />
                            </div>
                        ) : messages.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: 40, color: '#9CA3AF', fontSize: 13 }}>
                                Hãy trả lời khách hàng! 👋
                            </div>
                        ) : (
                            messages.map((msg) => (
                                <Bubble key={msg._id} msg={msg} isOwn={msg.senderRole === 'provider'} />
                            ))
                        )}
                        <div ref={bottomRef} />
                    </div>

                    <div
                        style={{
                            padding: '12px 16px',
                            borderTop: '1px solid #E5E7EB',
                            background: '#fff',
                            display: 'flex',
                            gap: 10,
                            alignItems: 'center',
                        }}
                    >
                        <Input
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            onPressEnter={handleSend}
                            placeholder="Nhập tin nhắn..."
                            style={{ borderRadius: 24, flex: 1, height: 42, fontSize: 14 }}
                        />
                        <button
                            onClick={handleSend}
                            disabled={!text.trim()}
                            style={{
                                width: 42,
                                height: 42,
                                borderRadius: '50%',
                                border: 'none',
                                cursor: 'pointer',
                                background: text.trim() ? 'linear-gradient(135deg, #6366F1, #4F46E5)' : '#E5E7EB',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.2s',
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
