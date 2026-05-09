import { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, message, Modal, Input, Avatar, Image } from 'antd';
import { CheckCircle, XCircle, ShieldAlert, User } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { requestGetKycRequests, requestApproveKyc, requestRejectKyc } from '../../config/UserRequest.jsx';
import dayjs from 'dayjs';

export default function KycRequests() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(false);
    
    // Modal cho việc Từ chối
    const [rejectModalVisible, setRejectModalVisible] = useState(false);
    const [rejectNote, setRejectNote] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);

    useEffect(() => {
        loadKycRequests();
    }, []);

    const loadKycRequests = async () => {
        try {
            setLoading(true);
            const res = await requestGetKycRequests();
            setRequests(res.metadata || res || []);
        } catch (error) {
            message.error('Lỗi khi tải danh sách yêu cầu KYC');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        try {
            await requestApproveKyc(id);
            message.success('Đã duyệt yêu cầu xác thực danh tính thành công');
            loadKycRequests();
        } catch (error) {
            message.error(error.response?.data?.message || 'Có lỗi xảy ra khi duyệt');
        }
    };

    const handleReject = async () => {
        if (!rejectNote.trim()) {
            return message.error('Vui lòng nhập lý do từ chối');
        }
        try {
            await requestRejectKyc(selectedUser._id, rejectNote);
            message.success('Đã từ chối yêu cầu KYC');
            setRejectModalVisible(false);
            setRejectNote('');
            loadKycRequests();
        } catch (error) {
            message.error(error.response?.data?.message || 'Có lỗi xảy ra khi từ chối');
        }
    };

    const columns = [
        {
            title: 'Người dùng',
            key: 'user',
            render: (_, record) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Avatar src={record.avatar || null} style={{ backgroundColor: '#10B981' }}>
                        {record.fullName ? record.fullName.charAt(0).toUpperCase() : <User size={16}/>}
                    </Avatar>
                    <div>
                        <div style={{ fontWeight: 600 }}>{record.fullName || 'N/A'}</div>
                        <div style={{ fontSize: 13, color: '#6B7280' }}>{record.email}</div>
                        <div style={{ fontSize: 13, color: '#6B7280' }}>{record.phone}</div>
                    </div>
                </div>
            )
        },
        {
            title: 'Giấy tờ',
            key: 'documents',
            render: (_, record) => (
                <Space size="middle">
                    <div style={{ textAlign: 'center' }}>
                        <Image 
                            width={80} 
                            height={50} 
                            style={{ objectFit: 'cover', borderRadius: 4, border: '1px solid #E5E7EB' }}
                            src={record.idCardFront} 
                            alt="Mặt trước"
                        />
                        <div style={{ fontSize: 11, color: '#6B7280', marginTop: 4 }}>CCCD (Trước)</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <Image 
                            width={80} 
                            height={50} 
                            style={{ objectFit: 'cover', borderRadius: 4, border: '1px solid #E5E7EB' }}
                            src={record.idCardBack} 
                            alt="Mặt sau"
                        />
                        <div style={{ fontSize: 11, color: '#6B7280', marginTop: 4 }}>CCCD (Sau)</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <Image 
                            width={80} 
                            height={50} 
                            style={{ objectFit: 'cover', borderRadius: 4, border: '1px solid #E5E7EB' }}
                            src={record.drivingLicense} 
                            alt="GPLX"
                        />
                        <div style={{ fontSize: 11, color: '#6B7280', marginTop: 4 }}>GPLX</div>
                    </div>
                </Space>
            )
        },
        {
            title: 'Thời gian gửi',
            dataIndex: 'updatedAt',
            key: 'date',
            render: (date) => dayjs(date).format('DD/MM/YYYY HH:mm')
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button 
                        type="primary" 
                        style={{ background: '#10B981', borderColor: '#10B981' }}
                        icon={<CheckCircle size={16}/>}
                        onClick={() => {
                            Modal.confirm({
                                title: 'Xác nhận duyệt tài khoản?',
                                content: `Bạn xác nhận các giấy tờ của người dùng ${record.fullName} là hợp lệ?`,
                                okText: 'Xác nhận duyệt',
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
                            setSelectedUser(record);
                            setRejectModalVisible(true);
                        }}
                    >
                        Từ chối
                    </Button>
                </Space>
            )
        }
    ];

    return (
        <AdminLayout>
            <div style={{ padding: '24px 32px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 40, height: 40, background: '#FEF2F2', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <ShieldAlert size={20} color="#DC2626" />
                        </div>
                        <div>
                            <h1 style={{ fontSize: 24, fontWeight: 800, color: '#111827', margin: 0 }}>Duyệt Xác thực Danh tính</h1>
                            <p style={{ color: '#6B7280', marginTop: 4 }}>Thẩm định CCCD & Giấy phép lái xe của thành viên</p>
                        </div>
                    </div>
                </div>

                <div style={{ background: '#fff', padding: 24, borderRadius: 16, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
                    <Table 
                        columns={columns} 
                        dataSource={requests} 
                        rowKey="_id"
                        loading={loading}
                        pagination={{ pageSize: 15 }}
                    />
                </div>

                <Modal
                    title="Từ chối Yêu cầu KYC"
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
                        Bạn có chắc chắn muốn từ chối yêu cầu xác thực của <b>{selectedUser?.fullName}</b> không? Vui lòng ghi rõ lý do để người dùng cập nhật lại giấy tờ.
                    </div>
                    <Input.TextArea
                        rows={3}
                        placeholder="VD: Hình ảnh mờ, GPLX quá hạn, Sai thông tin..."
                        value={rejectNote}
                        onChange={(e) => setRejectNote(e.target.value)}
                    />
                </Modal>
            </div>
        </AdminLayout>
    );
}
