import { useState, useEffect } from 'react';
import { apiClient } from '../config/axiosClient';
import { Tag, message } from 'antd';
import { Ticket, CheckCircle, Clock, Zap } from 'lucide-react';

function useCountdown(expiryDate) {
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
        const calc = () => {
            const now = Date.now();
            const expiry = new Date(expiryDate);
            expiry.setHours(23, 59, 59, 999);
            const diff = expiry.getTime() - now;
            if (diff <= 0) { setTimeLeft('Hết hạn'); return; }

            const d = Math.floor(diff / 86400000);
            const h = Math.floor((diff % 86400000) / 3600000);
            const m = Math.floor((diff % 3600000) / 60000);
            const s = Math.floor((diff % 60000) / 1000);

            if (d > 0) setTimeLeft(`${d} ngày ${h}h còn lại`);
            else if (h > 0) setTimeLeft(`${h}h ${m}m còn lại`);
            else setTimeLeft(`${m}m ${s}s còn lại`);
        };
        calc();
        const timer = setInterval(calc, 1000);
        return () => clearInterval(timer);
    }, [expiryDate]);

    return timeLeft;
}

function VoucherCard({ v, onApply }) {
    const [applied, setApplied] = useState(false);
    const countdown = useCountdown(v.expiryDate);
    const remaining = v.usageLimit > 0 ? v.usageLimit - v.usedCount : null;
    const isUrgent = (() => {
        const diff = new Date(v.expiryDate).getTime() - Date.now();
        return diff < 24 * 3600000; // < 24h
    })();

    const handleCopy = () => {
        navigator.clipboard.writeText(v.code);
        setCopied(true);
        message.success(`Đã sao chép mã: ${v.code}`);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div style={{
            background: 'linear-gradient(135deg, #fff 0%, #F0FDF4 100%)',
            border: `2px dashed ${isUrgent ? '#FCA5A5' : '#BBF7D0'}`,
            borderRadius: 16,
            padding: '16px 20px',
            display: 'flex',
            gap: 16,
            alignItems: 'center',
            position: 'relative',
            overflow: 'hidden',
        }}>
            {/* Left accent */}
            <div style={{
                width: 6, height: '100%', position: 'absolute', left: 0, top: 0,
                background: isUrgent ? 'linear-gradient(180deg,#EF4444,#F97316)' : 'linear-gradient(180deg,#16A34A,#4ADE80)',
                borderRadius: '4px 0 0 4px',
            }} />

            {/* Icon */}
            <div style={{
                width: 48, height: 48, borderRadius: 12, flexShrink: 0,
                background: isUrgent ? '#FEF2F2' : '#DCFCE7',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
                <Ticket size={22} color={isUrgent ? '#EF4444' : '#16A34A'} />
            </div>

            {/* Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                    <code style={{
                        fontSize: 16, fontWeight: 900, color: '#111827',
                        background: '#F3F4F6', padding: '2px 10px', borderRadius: 6, letterSpacing: 1,
                    }}>{v.code}</code>
                    <Tag color={v.type === 'percent' ? 'blue' : 'purple'} style={{ borderRadius: 99, fontWeight: 700, margin: 0 }}>
                        {v.type === 'percent' ? `Giảm ${v.value}%` : `Giảm ${v.value.toLocaleString('vi-VN')}đ`}
                        {v.type === 'percent' && v.maxDiscount ? ` (tối đa ${v.maxDiscount.toLocaleString('vi-VN')}đ)` : ''}
                    </Tag>
                </div>

                {v.description && (
                    <div style={{ fontSize: 12, color: '#6B7280', marginBottom: 4 }}>{v.description}</div>
                )}

                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                    {v.minOrderValue > 0 && (
                        <span style={{ fontSize: 11, color: '#9CA3AF' }}>
                            Đơn tối thiểu {v.minOrderValue.toLocaleString('vi-VN')}đ
                        </span>
                    )}
                    {remaining !== null && (
                        <span style={{ fontSize: 11, fontWeight: 600, color: remaining <= 5 ? '#EF4444' : '#6B7280' }}>
                            Còn {remaining} lượt
                        </span>
                    )}
                    <span style={{
                        fontSize: 11, fontWeight: 600,
                        color: isUrgent ? '#EF4444' : '#16A34A',
                        display: 'flex', alignItems: 'center', gap: 3,
                    }}>
                        <Clock size={11} /> {countdown}
                    </span>
                </div>
            </div>

            {/* Apply button */}
            <button
                type="button"
                onClick={() => {
                    if (onApply) {
                        onApply(v.code);
                        setApplied(true);
                        setTimeout(() => setApplied(false), 2500);
                    }
                }}
                style={{
                    flexShrink: 0, border: `1.5px solid ${applied ? '#16A34A' : '#6366F1'}`,
                    background: applied ? '#DCFCE7' : '#EEF2FF',
                    borderRadius: 10, padding: '7px 14px',
                    cursor: 'pointer', fontWeight: 700, fontSize: 13,
                    color: applied ? '#16A34A' : '#4F46E5',
                    display: 'flex', alignItems: 'center', gap: 5,
                    transition: 'all 0.2s',
                }}
            >
                {applied ? <CheckCircle size={14} /> : <Zap size={14} />}
                {applied ? 'Đã áp dụng' : 'Áp dụng'}
            </button>
        </div>
    );
}

export default function ActiveVouchersWidget({ onApply }) {
    const [vouchers, setVouchers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        apiClient.get('/api/vouchers/active')
            .then(res => { setVouchers(res.data.metadata || []); })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    if (!loading && vouchers.length === 0) return null;

    return (
        <div style={{ marginBottom: 24 }}>
            <button
                type="button"
                onClick={() => setOpen(v => !v)}
                style={{
                    width: '100%', background: 'linear-gradient(135deg, #16A34A, #15803D)',
                    border: 'none', borderRadius: 12, padding: '12px 20px',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Ticket size={18} color="#fff" />
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>
                        🎁 Có {vouchers.length} mã giảm giá đang áp dụng cho xe này!
                    </span>
                </div>
                <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', fontWeight: 600 }}>
                    {open ? 'Thu gọn ▲' : 'Xem ngay ▼'}
                </span>
            </button>

            {open && (
                <div style={{
                    background: '#fff', border: '1px solid #E5E7EB', borderTop: 'none',
                    borderRadius: '0 0 12px 12px', padding: 16,
                    display: 'flex', flexDirection: 'column', gap: 12,
                }}>
                    {vouchers.map(v => <VoucherCard key={v._id} v={v} onApply={onApply} />)}
                </div>
            )}
        </div>
    );
}
