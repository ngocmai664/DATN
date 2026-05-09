import { useState, useEffect, useRef } from 'react';
import { Badge, Dropdown, Button, Tooltip } from 'antd';
import { Bell, CheckCheck, Trash2, BellOff } from 'lucide-react';
import { apiClient } from '../config/axiosClient';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/vi';

dayjs.extend(relativeTime);
dayjs.locale('vi');

const TYPE_COLOR = {
    booking_confirmed: '#10B981',
    booking_cancelled: '#EF4444',
    booking_completed: '#6366F1',
    kyc_approved: '#10B981',
    kyc_rejected: '#EF4444',
    provider_approved: '#10B981',
    provider_rejected: '#EF4444',
    withdrawal_approved: '#10B981',
    withdrawal_rejected: '#EF4444',
    review_received: '#F59E0B',
    general: '#6B7280',
};

export default function NotificationBell() {
    const [notifications, setNotifications] = useState([]);
    const [unread, setUnread] = useState(0);
    const [open, setOpen] = useState(false);
    const intervalRef = useRef(null);
    const navigate = useNavigate();

    const loadNotifications = async () => {
        try {
            const res = await apiClient.get('/api/notifications?limit=30');
            setNotifications(res.data.metadata.notifications || []);
            setUnread(res.data.metadata.unread || 0);
        } catch { /* silently fail */ }
    };

    useEffect(() => {
        loadNotifications();
        intervalRef.current = setInterval(loadNotifications, 30000); // poll every 30s
        return () => clearInterval(intervalRef.current);
    }, []);

    const handleClick = async (notif) => {
        setOpen(false);
        if (!notif.isRead) {
            await apiClient.patch(`/api/notifications/${notif._id}/read`);
            loadNotifications();
        }
        if (notif.link) navigate(notif.link);
    };

    const markAllRead = async (e) => {
        e.stopPropagation();
        await apiClient.patch('/api/notifications/read-all');
        loadNotifications();
    };

    const deleteOne = async (e, id) => {
        e.stopPropagation();
        await apiClient.delete(`/api/notifications/${id}`);
        setNotifications(prev => prev.filter(n => n._id !== id));
        setUnread(prev => Math.max(0, prev - 1));
    };

    const DropdownContent = (
        <div style={{
            width: 360, background: '#fff', borderRadius: 16,
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)', overflow: 'hidden',
        }}>
            {/* Header */}
            <div style={{ padding: '14px 16px', borderBottom: '1px solid #F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 800, fontSize: 15, color: '#111827' }}>
                    Thông báo {unread > 0 && <span style={{ color: '#6366F1', fontSize: 13 }}>({unread} mới)</span>}
                </span>
                {unread > 0 && (
                    <Tooltip title="Đánh dấu tất cả đã đọc">
                        <Button type="text" size="small" icon={<CheckCheck size={14} />} onClick={markAllRead}
                            style={{ color: '#6366F1', fontSize: 12 }}>Đọc tất cả</Button>
                    </Tooltip>
                )}
            </div>

            {/* List */}
            <div style={{ maxHeight: 400, overflowY: 'auto' }}>
                {notifications.length === 0 ? (
                    <div style={{ padding: '40px 24px', textAlign: 'center', color: '#9CA3AF' }}>
                        <BellOff size={36} style={{ marginBottom: 8, opacity: 0.4 }} />
                        <div style={{ fontSize: 14 }}>Không có thông báo nào</div>
                    </div>
                ) : notifications.map(n => (
                    <div key={n._id}
                        onClick={() => handleClick(n)}
                        style={{
                            padding: '12px 16px',
                            display: 'flex', gap: 12, alignItems: 'flex-start',
                            cursor: 'pointer', borderBottom: '1px solid #F9FAFB',
                            background: n.isRead ? '#fff' : '#EEF2FF',
                            transition: 'background 0.15s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = n.isRead ? '#F9FAFB' : '#E0E7FF'}
                        onMouseLeave={e => e.currentTarget.style.background = n.isRead ? '#fff' : '#EEF2FF'}
                    >
                        <div style={{
                            width: 36, height: 36, borderRadius: '50%', flexShrink: 0, marginTop: 2,
                            background: TYPE_COLOR[n.type] || '#E5E7EB',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <Bell size={16} color="#fff" />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: n.isRead ? 500 : 700, fontSize: 13, color: '#111827', marginBottom: 2 }}>
                                {n.title}
                            </div>
                            <div style={{ fontSize: 12, color: '#6B7280', lineHeight: 1.5, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                                {n.body}
                            </div>
                            <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4 }}>
                                {dayjs(n.createdAt).fromNow()}
                            </div>
                        </div>
                        <Button type="text" size="small" icon={<Trash2 size={13} />}
                            style={{ color: '#D1D5DB', flexShrink: 0 }}
                            onClick={e => deleteOne(e, n._id)} />
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <Dropdown
            open={open}
            onOpenChange={setOpen}
            dropdownRender={() => DropdownContent}
            trigger={['click']}
            placement="bottomRight"
        >
            <Badge count={unread} overflowCount={99} offset={[-2, 2]}
                styles={{ indicator: { background: '#EF4444', fontSize: 10 } }}>
                <button
                    style={{
                        width: 38, height: 38, border: 'none', borderRadius: '50%',
                        background: open ? '#EEF2FF' : '#F9FAFB',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#EEF2FF'}
                    onMouseLeave={e => e.currentTarget.style.background = open ? '#EEF2FF' : '#F9FAFB'}
                >
                    <Bell size={18} color="#374151" />
                </button>
            </Badge>
        </Dropdown>
    );
}
