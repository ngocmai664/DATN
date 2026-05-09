import { useEffect, useState } from 'react';
import { Table, Tag, Button, Popconfirm, message, Spin } from 'antd';
import { requestGetProviderBookings, requestUpdateBookingStatus } from '../../config/BookingRequest';
import ProviderLayout from '../../components/ProviderLayout';
import dayjs from 'dayjs';

const STATUS_COLORS = {
    pending: 'var(--color-warning)', // orange
    confirmed: 'var(--color-info)', // blue
    preparing: 'geekblue', // preparing
    in_progress: 'var(--color-primary)', // green
    completed: 'var(--color-text-muted)', // gray
    cancelled: 'var(--color-error)', // red
};

const STATUS_TEXT = {
    pending: 'thanh toán',
    confirmed: 'Đã cọc ',
    preparing: 'Chuẩn bị giao xe',
    in_progress: 'Đang thuê',
    completed: 'Hoàn thành',
    cancelled: 'Đã hủy',
};

const PAYMENT_STATUS_COLORS = {
    pending: 'orange',
    deposited: 'blue',
    paid: 'green',
    failed: 'red',
};

const PAYMENT_STATUS_TEXT = {
    pending: 'Chưa T.Toán',
    deposited: 'Đã Cọc',
    paid: 'Đã T.Toán Hết',
    failed: 'Thất Bại',
};

export default function ProviderOrders() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchBookings = () => {
        setLoading(true);
        requestGetProviderBookings()
            .then((res) => setBookings(res.metadata))
            .catch((err) => message.error('Không thể tải danh sách đơn thuê'))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const handleUpdateStatus = (id, newStatus) => {
        requestUpdateBookingStatus(id, { status: newStatus })
            .then(() => {
                message.success('Cập nhật trạng thái thành công');
                fetchBookings();
            })
            .catch((err) => message.error(err.response?.data?.message || 'Cập nhật thất bại'));
    };

    const columns = [
        {
            title: 'Khách hàng',
            dataIndex: 'user',
            render: (user) => (
                <div>
                    <div style={{ fontWeight: 600, color: '#111827' }}>{user?.fullName || user?.name || 'Khách'}</div>
                    <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{user?.phone}</div>
                </div>
            ),
        },
        {
            title: 'Xe thuê',
            dataIndex: 'vehicle',
            render: (vehicle) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <img
                        src={
                            vehicle?.thumbnail && vehicle?.thumbnail !== 'placeholder'
                                ? vehicle?.thumbnail
                                : 'https://placehold.co/100'
                        }
                        alt="car"
                        style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 6 }}
                    />
                    <div style={{ fontWeight: 600 }}>{vehicle?.name}</div>
                </div>
            ),
        },
        {
            title: 'Thời gian',
            render: (_, record) => (
                <div>
                    <div style={{ fontSize: 13 }}>Từ: {dayjs(record.startDate).format('HH:mm DD/MM')}</div>
                    <div style={{ fontSize: 13 }}>Đến: {dayjs(record.endDate).format('HH:mm DD/MM')}</div>
                </div>
            ),
        },
        {
            title: 'Thanh toán',
            render: (_, record) => (
                <div>
                    <div style={{ fontWeight: 600, color: 'var(--color-primary-dark)' }}>
                        {record.totalPrice?.toLocaleString()}đ
                    </div>
                    <Tag
                        color={PAYMENT_STATUS_COLORS[record.paymentStatus] || 'default'}
                        style={{ marginTop: 4, borderRadius: 99 }}
                    >
                        {PAYMENT_STATUS_TEXT[record.paymentStatus] || record.paymentStatus}
                    </Tag>
                </div>
            ),
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            render: (status) => (
                <Tag color={STATUS_COLORS[status] || 'default'} style={{ borderRadius: 99, fontWeight: 600 }}>
                    {STATUS_TEXT[status] || status}
                </Tag>
            ),
        },
        {
            title: 'Hành động',
            render: (_, record) => {
                const isPaid = record.paymentStatus === 'paid';
                return (
                    <div style={{ display: 'flex', gap: 8, flexDirection: 'column' }}>
                        {record.status === 'confirmed' && (
                            <Popconfirm
                                title="Xác nhận chuẩn bị giao xe?"
                                onConfirm={() => handleUpdateStatus(record._id, 'preparing')}
                            >
                                <Button
                                    type="default"
                                    size="small"
                                    style={{ borderRadius: 6, borderColor: '#4F46E5', color: '#4F46E5' }}
                                >
                                    Chuẩn bị giao
                                </Button>
                            </Popconfirm>
                        )}
                        {record.status === 'preparing' && !isPaid && (
                            <div style={{ fontSize: 11, color: '#EA580C', fontWeight: 500 }}>
                                Chờ khách thanh toán nốt
                            </div>
                        )}
                        {record.status === 'preparing' && isPaid && (
                            <Popconfirm
                                title="Khách đã thanh toán đủ. Xác nhận đã giao xe?"
                                onConfirm={() => handleUpdateStatus(record._id, 'in_progress')}
                            >
                                <Button type="primary" size="small" style={{ borderRadius: 6, background: '#16A34A' }}>
                                    Giao xe
                                </Button>
                            </Popconfirm>
                        )}
                        {record.status === 'in_progress' && (
                            <Popconfirm
                                title="Khách đã trả xe và hoàn thành chuyến?"
                                onConfirm={() => handleUpdateStatus(record._id, 'completed')}
                            >
                                <Button type="default" size="small" style={{ borderRadius: 6 }}>
                                    Hoàn thành
                                </Button>
                            </Popconfirm>
                        )}
                    </div>
                );
            },
        },
    ];

    return (
        <ProviderLayout>
            <div
                style={{ background: '#fff', padding: 24, borderRadius: 16, border: '1px solid var(--color-gray-200)' }}
            >
                {loading ? (
                    <div style={{ textAlign: 'center', padding: 40 }}>
                        <Spin />
                    </div>
                ) : (
                    <Table columns={columns} dataSource={bookings} rowKey="_id" pagination={{ pageSize: 10 }} />
                )}
            </div>
        </ProviderLayout>
    );
}
