import { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, message, Modal, Input, Avatar } from 'antd';
import { CheckCircle, XCircle, CreditCard, User } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { requestGetAdminWithdrawals, requestApproveWithdrawal, requestRejectWithdrawal } from '../../config/WalletRequest';
import dayjs from 'dayjs';

export default function Withdrawals() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(false);
    
    // Modal cho việc Từ chối
    const [rejectModalVisible, setRejectModalVisible] = useState(false);
    const [rejectNote, setRejectNote] = useState('');
    const [selectedTx, setSelectedTx] = useState(null);

    useEffect(() => {
        loadWithdrawals();
    }, []);

    const loadWithdrawals = async () => {
        try {
            setLoading(true);
            const res = await requestGetAdminWithdrawals();
            setTransactions(res.metadata || res || []);
        } catch (error) {
            message.error('Lỗi khi tải danh sách yêu cầu rút tiền');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        try {
            await requestApproveWithdrawal(id);
            message.success('Đã duyệt yêu cầu rút tiền, trạng thái đã chuyển sang Thành công');
            loadWithdrawals();
        } catch (error) {
            message.error(error.response?.data?.message || 'Có lỗi xảy ra khi duyệt');
        }
    };

    const handleReject = async () => {
        if (!rejectNote.trim()) {
            return message.error('Vui lòng nhập lý do từ chối');
        }
        try {
            await requestRejectWithdrawal(selectedTx._id, rejectNote);
            message.success('Đã từ chối yêu cầu và hoàn tiền lại cho Đối tác');
            setRejectModalVisible(false);
            setRejectNote('');
            loadWithdrawals();
        } catch (error) {
            message.error(error.response?.data?.message || 'Có lỗi xảy ra khi từ chối');
        }
    };

    const columns = [
        {
            title: 'Đối tác',
            key: 'user',
            render: (_, record) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Avatar style={{ backgroundColor: '#10B981' }}>
                        {record.user?.fullName ? record.user.fullName.charAt(0).toUpperCase() : <User size={16}/>}
                    </Avatar>
                    <div>
                        <div style={{ fontWeight: 600 }}>{record.user?.fullName || 'N/A'}</div>
                        <div style={{ fontSize: 13, color: '#6B7280' }}>{record.user?.phone}</div>
                    </div>
                </div>
            )
        },
        {
            title: 'Số tiền rút',
            dataIndex: 'amount',
            key: 'amount',
            render: (amount) => <span style={{ fontWeight: 700, color: '#D97706', fontSize: 16 }}>{amount.toLocaleString('vi-VN')} ₫</span>
        },
        {
            title: 'Tài khoản Ngân hàng',
            dataIndex: 'bankInfo',
            key: 'bankInfo',
            render: (info) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
                    <CreditCard size={16} color="#4B5563"/> 
                    {info}
                </div>
            )
        },
        {
            title: 'Thời gian yêu cầu',
            dataIndex: 'createdAt',
            key: 'date',
            render: (date) => dayjs(date).format('DD/MM/YYYY HH:mm')
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (status) => {
                if (status === 'pending') return <Tag color="processing">Chờ duyệt</Tag>;
                if (status === 'completed') return <Tag color="success">Đã CK thành công</Tag>;
                return <Tag color="error">Bị từ chối</Tag>;
            }
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => {
                if (record.status !== 'pending') return '-';
                return (
                    <Space size="middle">
                        <Button 
                            type="primary" 
                            style={{ background: '#10B981', borderColor: '#10B981' }}
                            icon={<CheckCircle size={16}/>}
                            onClick={() => {
                                Modal.confirm({
                                    title: 'Xác nhận Đã Chuyển Khoản?',
                                    content: `Bạn xác nhận đã chuyển khoản ${record.amount.toLocaleString('vi-VN')}₫ cho tài khoản: ${record.bankInfo}? Hành động này không thể hoàn tác.`,
                                    okText: 'Đã chuyển khoản',
                                    cancelText: 'Hủy',
                                    onOk: () => handleApprove(record._id),
                                    okButtonProps: { style: { background: '#10B981' } }
                                });
                            }}
                        >
                            Duyệt
                        </Button>
                        <Button 
                            danger
                            icon={<XCircle size={16}/>}
                            onClick={() => {
                                setSelectedTx(record);
                                setRejectModalVisible(true);
                            }}
                        >
                            Từ chối
                        </Button>
                    </Space>
                )
            }
        }
    ];

    return (
        <AdminLayout>
            <div style={{ padding: '24px 32px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                    <div>
                        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#111827', margin: 0 }}>Yêu cầu Rút tiền</h1>
                        <p style={{ color: '#6B7280', marginTop: 4 }}>Duyệt lệnh rút tiền từ Đối tác cung cấp xe</p>
                    </div>
                </div>

                <div style={{ background: '#fff', padding: 24, borderRadius: 16, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
                    <Table 
                        columns={columns} 
                        dataSource={transactions} 
                        rowKey="_id"
                        loading={loading}
                        pagination={{ pageSize: 15 }}
                    />
                </div>

                <Modal
                    title="Từ chối Yêu cầu rút tiền"
                    open={rejectModalVisible}
                    onOk={handleReject}
                    onCancel={() => {
                        setRejectModalVisible(false);
                        setRejectNote('');
                    }}
                    okText="Xác nhận Từ chối"
                    cancelText="Hủy"
                    okButtonProps={{ danger: true }}
                >
                    <div style={{ marginBottom: 16 }}>
                        Bạn có chắc chắn muốn từ chối yêu cầu rút <b>{selectedTx?.amount?.toLocaleString('vi-VN')} ₫</b> của đối tác <b>{selectedTx?.user?.fullName}</b> không? Số dư này sẽ được hoàn lại vào ví của đối tác.
                    </div>
                    <Input.TextArea
                        rows={3}
                        placeholder="Nhập lý do từ chối (bắt buộc)..."
                        value={rejectNote}
                        onChange={(e) => setRejectNote(e.target.value)}
                    />
                </Modal>
            </div>
        </AdminLayout>
    );
}
