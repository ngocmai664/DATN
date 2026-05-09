import { useState, useEffect } from 'react';
import { Table, Button, Input, Space, Popconfirm, Modal, Form, Select, message, Tag, Avatar } from 'antd';
import { Search, Edit, Trash2, User } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { requestGetUsers, requestUpdateUserAdmin, requestDeleteUser } from '../../config/UserRequest';

export default function Users() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchText, setSearchText] = useState('');

    // Edit Modal state
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [form] = Form.useForm();

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            setLoading(true);
            const res = await requestGetUsers();
            setUsers(res.metadata || res || []);
        } catch (error) {
            message.error('Lỗi khi tải danh sách người dùng!');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await requestDeleteUser(id);
            message.success('Xóa người dùng thành công');
            loadUsers();
        } catch (error) {
            message.error(error.response?.data?.message || 'Có lỗi xảy ra khi xóa người dùng');
        }
    };

    const openEditModal = (user) => {
        setEditingUser(user);
        let role = 'customer';
        if (user.isAdmin) role = 'admin';
        else if (user.isProvider) role = 'provider';

        form.setFieldsValue({
            fullName: user.fullName,
            email: user.email,
            phone: user.phone,
            address: user.address,
            role: role,
        });
        setEditModalVisible(true);
    };

    const handleUpdate = async () => {
        try {
            const values = await form.validateFields();
            const isAdmin = values.role === 'admin';
            const isProvider = values.role === 'provider';

            const updateData = {
                fullName: values.fullName,
                email: values.email,
                phone: values.phone,
                address: values.address,
                isAdmin: isAdmin,
                isProvider: isProvider,
                typeLogin: editingUser.typeLogin,
            };

            await requestUpdateUserAdmin(editingUser._id, updateData);
            message.success('Cập nhật người dùng thành công');
            setEditModalVisible(false);
            loadUsers();
        } catch (error) {
            if (error.name === 'ValidationError') return;
            message.error(error.response?.data?.message || 'Có lỗi xảy ra khi cập nhật');
        }
    };

    const filteredUsers = users.filter((user) => {
        const text = searchText.toLowerCase();
        return (user.fullName || '').toLowerCase().includes(text) || (user.email || '').toLowerCase().includes(text);
    });

    const columns = [
        {
            title: 'Người dùng',
            key: 'user',
            render: (_, record) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Avatar src={record.avatar} size={40} style={{ backgroundColor: '#16A34A' }}>
                        {record.fullName ? record.fullName.charAt(0).toUpperCase() : <User size={20} />}
                    </Avatar>
                    <div>
                        <div style={{ fontWeight: 600, color: '#111827' }}>{record.fullName || 'Chưa cập nhật'}</div>
                        <div style={{ fontSize: 13, color: '#6B7280' }}>{record.email}</div>
                    </div>
                </div>
            ),
        },
        {
            title: 'Số điện thoại',
            dataIndex: 'phone',
            key: 'phone',
            render: (phone) => phone || <span style={{ color: '#9CA3AF' }}>—</span>,
        },
        {
            title: 'Vai trò',
            key: 'role',
            render: (_, record) => {
                if (record.isAdmin) return <Tag color="red">Quản trị viên</Tag>;
                if (record.isProvider) return <Tag color="blue">Nhà cung cấp</Tag>;
                return <Tag color="default">Khách hàng</Tag>;
            },
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button
                        type="text"
                        icon={<Edit size={18} />}
                        onClick={() => openEditModal(record)}
                        style={{ color: '#F59E0B' }}
                    />
                    <Popconfirm
                        title="Xóa người dùng"
                        description="Bạn có chắc chắn muốn xóa người dùng này không?"
                        onConfirm={() => handleDelete(record._id)}
                        okText="Xóa"
                        cancelText="Hủy"
                        okButtonProps={{ danger: true }}
                    >
                        <Button type="text" danger icon={<Trash2 size={18} />} />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <AdminLayout>
            <div style={{ padding: '24px 32px' }}>
                <div
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}
                >
                    <h1 style={{ fontSize: 24, fontWeight: 800, color: '#111827', margin: 0 }}>Quản lý người dùng</h1>
                    <Input
                        placeholder="Tìm kiếm theo tên, email..."
                        prefix={<Search size={16} color="#9CA3AF" />}
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        style={{ width: 300, borderRadius: 8 }}
                        allowClear
                    />
                </div>

                <div
                    style={{
                        background: '#fff',
                        padding: 20,
                        borderRadius: 16,
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                    }}
                >
                    <Table
                        columns={columns}
                        dataSource={filteredUsers}
                        rowKey="_id"
                        loading={loading}
                        pagination={{ pageSize: 10, showSizeChanger: false }}
                    />
                </div>

                <Modal
                    title={<span style={{ fontSize: 18, fontWeight: 700 }}>Chỉnh sửa Người Dùng</span>}
                    open={editModalVisible}
                    onOk={handleUpdate}
                    onCancel={() => setEditModalVisible(false)}
                    okText="Lưu thay đổi"
                    cancelText="Hủy"
                    okButtonProps={{ style: { background: '#16A34A', borderColor: '#16A34A' } }}
                >
                    <Form form={form} layout="vertical" style={{ marginTop: 20 }}>
                        <Form.Item
                            name="fullName"
                            label="Họ và tên"
                            rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}
                        >
                            <Input placeholder="Nhập họ và tên" />
                        </Form.Item>
                        <Form.Item
                            name="email"
                            label="Email"
                            rules={[{ required: true, type: 'email', message: 'Vui lòng nhập email hợp lệ!' }]}
                        >
                            <Input placeholder="Nhập địa chỉ email" />
                        </Form.Item>
                        <Form.Item name="phone" label="Số điện thoại">
                            <Input placeholder="Nhập số điện thoại" />
                        </Form.Item>
                        <Form.Item name="address" label="Địa chỉ">
                            <Input.TextArea placeholder="Nhập địa chỉ" rows={2} />
                        </Form.Item>
                        <Form.Item
                            name="role"
                            label="Vai trò"
                            rules={[{ required: true, message: 'Vui lòng chọn vai trò!' }]}
                        >
                            <Select>
                                <Select.Option value="customer">Khách hàng (Mặc định)</Select.Option>
                                <Select.Option value="provider">Nhà cung cấp (Đối tác)</Select.Option>
                                <Select.Option value="admin">Quản trị viên (Admin)</Select.Option>
                            </Select>
                        </Form.Item>
                    </Form>
                </Modal>
            </div>
        </AdminLayout>
    );
}
