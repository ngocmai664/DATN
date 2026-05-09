import { useState, useRef, useEffect } from 'react';
import { Spin } from 'antd';
import { Bot, X, Send, MessageCircle, Sparkles, Car } from 'lucide-react';
import { apiClient } from '../config/axiosClient';

const QUICK_PROMPTS = [
    'Tôi cần xe cho gia đình 6 người',
    'Xe tiết kiệm xăng dưới 500k/ngày',
    'Xe sang cho chuyến công tác',
    'SUV phù hợp đi phượt núi',
];

function MessageItem({ msg }) {
    const isUser = msg.role === 'user';
    return (
        <div style={{
            display: 'flex', gap: 8, marginBottom: 16,
            flexDirection: isUser ? 'row-reverse' : 'row',
            alignItems: 'flex-start',
        }}>
            {/* Avatar */}
            {!isUser && (
                <div style={{
                    width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                    background: 'linear-gradient(135deg, #16A34A, #4ADE80)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                    <Bot size={17} color="#fff" />
                </div>
            )}

            {/* Bubble */}
            <div style={{
                maxWidth: '80%',
                background: isUser
                    ? 'linear-gradient(135deg, #16A34A, #15803D)'
                    : '#F3F4F6',
                color: isUser ? '#fff' : '#111827',
                borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                padding: '10px 14px',
                fontSize: 14,
                lineHeight: 1.6,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                boxShadow: isUser
                    ? '0 4px 12px rgba(22,163,74,0.3)'
                    : '0 1px 4px rgba(0,0,0,0.06)',
            }}>
                {msg.content}
            </div>
        </div>
    );
}

function TypingIndicator() {
    return (
        <div style={{ display: 'flex', gap: 8, marginBottom: 12, alignItems: 'flex-start' }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #16A34A, #4ADE80)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Bot size={17} color="#fff" />
            </div>
            <div style={{ background: '#F3F4F6', borderRadius: '18px 18px 18px 4px', padding: '12px 16px', display: 'flex', gap: 5, alignItems: 'center' }}>
                {[0, 1, 2].map(i => (
                    <div key={i} style={{
                        width: 8, height: 8, borderRadius: '50%', background: '#9CA3AF',
                        animation: `typingDot 1.2s ease-in-out ${i * 0.2}s infinite`,
                    }} />
                ))}
            </div>
        </div>
    );
}

export default function AIChatWidget() {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: 'Xin chào! Tôi là trợ lý AI của DriveEase.\n\nTôi có thể gợi ý xe phù hợp dựa trên nhu cầu của bạn. Bạn muốn thuê xe loại gì?',
        },
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [hasNew, setHasNew] = useState(true); // show badge initially
    const bottomRef = useRef();
    const inputRef = useRef();

    useEffect(() => {
        if (open) {
            setHasNew(false);
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [open]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    const sendMessage = async (text) => {
        const msg = (text || input).trim();
        if (!msg || loading) return;
        setInput('');

        const newMessages = [...messages, { role: 'user', content: msg }];
        setMessages(newMessages);
        setLoading(true);

        try {
            const res = await apiClient.post('/api/ai/chat', {
                messages: newMessages.map(m => ({ role: m.role, content: m.content })),
            });
            const reply = res.data.metadata?.reply || 'Xin lỗi, tôi không thể trả lời lúc này.';
            setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
        } catch {
            setMessages(prev => [...prev, { role: 'assistant', content: 'Đã xảy ra lỗi. Vui lòng thử lại.' }]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <>
            <style>{`
                @keyframes typingDot {
                    0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
                    30% { transform: translateY(-6px); opacity: 1; }
                }
                @keyframes popIn {
                    from { opacity: 0; transform: scale(0.85) translateY(16px); }
                    to   { opacity: 1; transform: scale(1) translateY(0); }
                }
                @keyframes wiggle {
                    0%,100% { transform: rotate(0deg); }
                    20% { transform: rotate(-12deg); }
                    40% { transform: rotate(12deg); }
                    60% { transform: rotate(-8deg); }
                    80% { transform: rotate(6deg); }
                }
            `}</style>

            {/* Floating button */}
            <div style={{ position: 'fixed', bottom: 28, right: 28, zIndex: 1000 }}>
                {!open && (
                    <button
                        onClick={() => setOpen(true)}
                        style={{
                            width: 60, height: 60, borderRadius: '50%', border: 'none', cursor: 'pointer',
                            background: 'linear-gradient(135deg, #16A34A, #15803D)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 8px 24px rgba(22,163,74,0.5)',
                            position: 'relative',
                            transition: 'transform 0.2s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                    >
                        <Bot size={28} color="#fff" />
                        {hasNew && (
                            <div style={{
                                position: 'absolute', top: 0, right: 0,
                                width: 16, height: 16, borderRadius: '50%',
                                background: '#EF4444', border: '2px solid #fff',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 9, fontWeight: 800, color: '#fff',
                            }}>AI</div>
                        )}
                    </button>
                )}
            </div>

            {/* Chat window */}
            {open && (
                <div style={{
                    position: 'fixed', bottom: 28, right: 28, zIndex: 1001,
                    width: 380, height: 580,
                    background: '#fff', borderRadius: 24,
                    boxShadow: '0 24px 60px rgba(0,0,0,0.18)',
                    display: 'flex', flexDirection: 'column',
                    animation: 'popIn 0.25s ease',
                    overflow: 'hidden',
                }}>
                    {/* Header */}
                    <div style={{ background: 'linear-gradient(135deg, #16A34A 0%, #15803D 100%)', padding: '16px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Bot size={20} color="#fff" />
                                </div>
                                <div>
                                    <div style={{ color: '#fff', fontWeight: 800, fontSize: 15, display: 'flex', alignItems: 'center', gap: 5 }}>
                                        AI Gợi ý xe <Sparkles size={12} color="#FDE68A" />
                                    </div>
                                    <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: 12 }}>Powered by Groq · LLaMA 3.3</div>
                                </div>
                            </div>
                            <button onClick={() => setOpen(false)}
                                style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                                <X size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Messages */}
                    <div style={{ flex: 1, overflowY: 'auto', padding: '16px 16px 8px', background: '#FAFAFA' }}>
                        {messages.map((msg, i) => <MessageItem key={i} msg={msg} />)}
                        {loading && <TypingIndicator />}
                        <div ref={bottomRef} />
                    </div>

                    {/* Quick prompts — only show at start */}
                    {messages.length === 1 && !loading && (
                        <div style={{ padding: '8px 16px', display: 'flex', flexWrap: 'wrap', gap: 6, background: '#FAFAFA', borderTop: '1px solid #F3F4F6' }}>
                            {QUICK_PROMPTS.map(p => (
                                <button key={p} onClick={() => sendMessage(p)}
                                    style={{
                                        background: '#F0FDF4', border: '1px solid #BBF7D0',
                                        borderRadius: 99, padding: '5px 12px',
                                        fontSize: 12, color: '#16A34A', fontWeight: 600, cursor: 'pointer',
                                        transition: 'all 0.15s',
                                    }}
                                    onMouseEnter={e => { e.currentTarget.style.background = '#16A34A'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#16A34A'; }}
                                    onMouseLeave={e => { e.currentTarget.style.background = '#F0FDF4'; e.currentTarget.style.color = '#16A34A'; e.currentTarget.style.borderColor = '#BBF7D0'; }}
                                >
                                    <Car size={11} style={{ marginRight: 4, verticalAlign: 'middle' }} />{p}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input */}
                    <div style={{ padding: '12px 16px', borderTop: '1px solid #E5E7EB', background: '#fff', display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                        <textarea
                            ref={inputRef}
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Mô tả nhu cầu thuê xe của bạn..."
                            rows={1}
                            style={{
                                flex: 1, resize: 'none', border: '1.5px solid #E5E7EB',
                                borderRadius: 14, padding: '10px 14px',
                                fontSize: 14, outline: 'none', fontFamily: 'inherit',
                                lineHeight: 1.5, maxHeight: 100, overflowY: 'auto',
                                transition: 'border-color 0.2s',
                            }}
                            onFocus={e => e.target.style.borderColor = '#16A34A'}
                            onBlur={e => e.target.style.borderColor = '#E5E7EB'}
                        />
                        <button
                            onClick={() => sendMessage()}
                            disabled={!input.trim() || loading}
                            style={{
                                width: 40, height: 40, borderRadius: '50%', border: 'none', cursor: 'pointer',
                                background: input.trim() && !loading ? 'linear-gradient(135deg, #16A34A, #15803D)' : '#E5E7EB',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                transition: 'all 0.2s', flexShrink: 0,
                            }}
                        >
                            {loading ? <Spin size="small" /> : <Send size={17} color={input.trim() ? '#fff' : '#9CA3AF'} />}
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
