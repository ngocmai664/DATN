import { useState, useRef } from 'react';
import { Button, Form, Input, DatePicker, message, Upload, Spin } from 'antd';
import { User, Mail, Phone, MapPin, Shield, Camera, Lock, Eye, EyeOff, CalendarDays, CheckCircle2, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../../hooks/useStore';
import { requestUpdateUser, requestUploadAvatar } from '../../config/UserRequest.jsx';
import { apiClient } from '../../config/axiosClient';
import dayjs from 'dayjs';

const ROLE_MAP = { admin: 'Quản trị viên', provider: 'Đối tác', user: 'Khách hàng' };

function getRole(user) {
    if (user?.isAdmin) return 'Quản trị viên';
    if (user?.isProvider) return 'Đối tác';
    return 'Khách hàng';
}

function AvatarUpload({ user, onSuccess }) {
    const [uploading, setUploading] = useState(false);
    const inputRef = useRef();

    const handleFile = async (file) => {
        if (!file) return;
        if (!file.type.startsWith('image/')) { message.error('Chỉ chấp nhận file ảnh'); return; }
        if (file.size > 5 * 1024 * 1024) { message.error('Ảnh tối đa 5MB'); return; }
        try {
            setUploading(true);
            const formData = new FormData();
            formData.append('avatar', file);
            const res = await requestUploadAvatar(formData);
            onSuccess(res.metadata?.avatar || res.metadata);
            message.success('Đã cập nhật ảnh đại diện');
        } catch {
            message.error('Lỗi upload ảnh');
        } finally {
            setUploading(false);
        }
    };

    const initials = (user?.fullName || user?.name || 'U')[0]?.toUpperCase();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <div style={{ position: 'relative', width: 100, height: 100 }}>
                {user?.avatar ? (
                    <img src={user.avatar} alt="avatar"
                        style={{ width: 100, height: 100, borderRadius: '50%', objectFit: 'cover', border: '3px solid #E5E7EB' }}
                    />
                ) : (
                    <div style={{
                        width: 100, height: 100, borderRadius: '50%',
                        background: 'linear-gradient(135deg, #16A34A, #4ADE80)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', fontWeight: 900, fontSize: 38,
                    }}>
                        {initials}
                    </div>
                )}
                {uploading && (
                    <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Spin size="small" />
                    </div>
                )}
                <button
                    onClick={() => inputRef.current?.click()}
                    style={{
                        position: 'absolute', bottom: 2, right: 2,
                        width: 30, height: 30, borderRadius: '50%',
                        background: '#16A34A', border: '2px solid #fff',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', padding: 0,
                    }}
                >
                    <Camera size={14} color="#fff" />
                </button>
                <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }}
                    onChange={e => handleFile(e.target.files[0])} />
            </div>
            <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: '#9CA3AF' }}>PNG, JPG tối đa 5MB</div>
            </div>
        </div>
    );
}

function ChangePasswordSection() {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [show, setShow] = useState(false);

    const handleSubmit = async (values) => {
        if (values.newPassword !== values.confirmPassword) {
            message.error('Mật khẩu xác nhận không khớp');
            return;
        }
        try {
            setLoading(true);
            await apiClient.post('/api/users/change-password', {
                currentPassword: values.currentPassword,
                newPassword: values.newPassword,
            });
            message.success('Đã đổi mật khẩu thành công');
            form.resetFields();
            setShow(false);
        } catch (err) {
            message.error(err.response?.data?.message || 'Lỗi đổi mật khẩu');
        } finally {
            setLoading(false);
        }
    };

    if (!show) {
        return (
            <Button icon={<Lock size={14} />} onClick={() => setShow(true)}
                style={{ borderRadius: 10, fontWeight: 600, borderColor: '#E5E7EB' }}>
                Đổi mật khẩu
            </Button>
        );
    }

    return (
        <div style={{ background: '#F9FAFB', borderRadius: 16, border: '1px solid #E5E7EB', padding: 24, marginTop: 8 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Lock size={16} color="#16A34A" /> Đổi mật khẩu
            </div>
            <Form form={form} layout="vertical" onFinish={handleSubmit}>
                <Form.Item name="currentPassword" label="Mật khẩu hiện tại" rules={[{ required: true }]}>
                    <Input.Password placeholder="Nhập mật khẩu hiện tại" style={{ borderRadius: 10 }} />
                </Form.Item>
                <Form.Item name="newPassword" label="Mật khẩu mới" rules={[{ required: true, min: 6, message: 'Tối thiểu 6 ký tự' }]}>
                    <Input.Password placeholder="Mật khẩu mới (tối thiểu 6 ký tự)" style={{ borderRadius: 10 }} />
                </Form.Item>
                <Form.Item name="confirmPassword" label="Xác nhận mật khẩu mới" rules={[{ required: true }]}>
                    <Input.Password placeholder="Nhập lại mật khẩu mới" style={{ borderRadius: 10 }} />
                </Form.Item>
                <div style={{ display: 'flex', gap: 10 }}>
                    <Button type="primary" htmlType="submit" loading={loading}
                        style={{ background: '#16A34A', border: 'none', borderRadius: 10, fontWeight: 700 }}>
                        Cập nhật mật khẩu
                    </Button>
                    <Button onClick={() => { setShow(false); form.resetFields(); }} style={{ borderRadius: 10 }}>
                        Hủy
                    </Button>
                </div>
            </Form>
        </div>
    );
}

export default function ProfileInfo() {
    const { dataUser, setDataUser } = useStore();
    const [editing, setEditing] = useState(false);
    const [form] = Form.useForm();
    const [saving, setSaving] = useState(false);

    if (!dataUser) return null;

    const handleEdit = () => {
        form.setFieldsValue({
            fullName: dataUser.fullName || dataUser.name || '',
            phone: dataUser.phone || '',
            address: dataUser.address || '',
            birthDay: dataUser.birthDay ? dayjs(dataUser.birthDay) : null,
        });
        setEditing(true);
    };

    const handleSave = async () => {
        try {
            const values = await form.validateFields();
            setSaving(true);
            await requestUpdateUser({
                fullName: values.fullName,
                phone: values.phone || '',
                address: values.address || '',
                birthDay: values.birthDay ? values.birthDay.toISOString() : null,
            });
            // Update local store
            if (setDataUser) {
                setDataUser(prev => ({
                    ...prev,
                    fullName: values.fullName,
                    phone: values.phone,
                    address: values.address,
                    birthDay: values.birthDay ? values.birthDay.toISOString() : null,
                }));
            }
            message.success('Đã cập nhật thông tin thành công!');
            setEditing(false);
        } catch (err) {
            if (err.errorFields) return; // form validation
            message.error(err.response?.data?.message || 'Lỗi cập nhật');
        } finally {
            setSaving(false);
        }
    };

    const handleAvatarSuccess = (avatarUrl) => {
        if (setDataUser) setDataUser(prev => ({ ...prev, avatar: avatarUrl }));
    };

    const infoRows = [
        { icon: <User size={15} />, label: 'Họ và tên', value: dataUser.fullName || dataUser.name },
        { icon: <Mail size={15} />, label: 'Email', value: dataUser.email },
        { icon: <Phone size={15} />, label: 'Số điện thoại', value: dataUser.phone || '—' },
        { icon: <MapPin size={15} />, label: 'Địa chỉ', value: dataUser.address || '—' },
        { icon: <CalendarDays size={15} />, label: 'Ngày sinh', value: dataUser.birthDay ? dayjs(dataUser.birthDay).format('DD/MM/YYYY') : '—' },
        { icon: <Shield size={15} />, label: 'Vai trò', value: getRole(dataUser) },
    ];

    if (dataUser.walletCredit > 0) {
        infoRows.push({
            icon: <Wallet size={15} />,
            label: 'Ví hoàn cọc (dùng đặt xe)',
            value: <strong style={{ color: '#16A34A' }}>{dataUser.walletCredit.toLocaleString('vi-VN')} ₫</strong>
        });
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#111827' }}>Thông tin cá nhân</h2>

            {/* Main card */}
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #F3F4F6', padding: 32, boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
                <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
                    {/* Avatar column */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                        <AvatarUpload user={dataUser} onSuccess={handleAvatarSuccess} />
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#111827', textAlign: 'center' }}>
                            {dataUser.fullName || dataUser.name}
                        </div>
                        <div style={{
                            display: 'inline-flex', alignItems: 'center', gap: 5,
                            background: '#DCFCE7', color: '#16A34A',
                            fontSize: 12, fontWeight: 700,
                            padding: '3px 12px', borderRadius: 99,
                        }}>
                            <CheckCircle2 size={11} /> {getRole(dataUser)}
                        </div>
                    </div>

                    {/* Info column */}
                    <div style={{ flex: 1, minWidth: 240 }}>
                        {!editing ? (
                            <>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                                    {infoRows.map(r => (
                                        <div key={r.label}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>
                                                <span style={{ color: '#16A34A' }}>{r.icon}</span> {r.label}
                                            </div>
                                            <div style={{ fontSize: 15, fontWeight: 600, color: '#111827' }}>{r.value}</div>
                                        </div>
                                    ))}
                                </div>
                                <Button
                                    type="primary" onClick={handleEdit}
                                    style={{ marginTop: 24, background: '#16A34A', border: 'none', borderRadius: 10, fontWeight: 700 }}
                                >
                                    Chỉnh sửa thông tin
                                </Button>
                            </>
                        ) : (
                            <Form form={form} layout="vertical">
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                    <Form.Item name="fullName" label={<span style={{ fontWeight: 600, fontSize: 13 }}>Họ và tên</span>}
                                        rules={[{ required: true, message: 'Nhập họ tên' }]}>
                                        <Input prefix={<User size={14} color="#9CA3AF" />} placeholder="Họ và tên" style={{ borderRadius: 10, height: 40 }} />
                                    </Form.Item>
                                    <Form.Item label={<span style={{ fontWeight: 600, fontSize: 13 }}>Email</span>}>
                                        <Input value={dataUser.email} disabled
                                            prefix={<Mail size={14} color="#9CA3AF" />}
                                            style={{ borderRadius: 10, height: 40, background: '#F9FAFB' }} />
                                    </Form.Item>
                                    <Form.Item name="phone" label={<span style={{ fontWeight: 600, fontSize: 13 }}>Số điện thoại</span>}>
                                        <Input prefix={<Phone size={14} color="#9CA3AF" />} placeholder="0912345678" style={{ borderRadius: 10, height: 40 }} />
                                    </Form.Item>
                                    <Form.Item name="birthDay" label={<span style={{ fontWeight: 600, fontSize: 13 }}>Ngày sinh</span>}>
                                        <DatePicker format="DD/MM/YYYY" style={{ width: '100%', borderRadius: 10, height: 40 }} placeholder="Chọn ngày sinh"
                                            disabledDate={c => c && c > dayjs()} />
                                    </Form.Item>
                                    <Form.Item name="address" label={<span style={{ fontWeight: 600, fontSize: 13 }}>Địa chỉ</span>} style={{ gridColumn: '1 / -1' }}>
                                        <Input prefix={<MapPin size={14} color="#9CA3AF" />} placeholder="Địa chỉ của bạn" style={{ borderRadius: 10, height: 40 }} />
                                    </Form.Item>
                                </div>
                                <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                                    <Button type="primary" onClick={handleSave} loading={saving}
                                        style={{ background: '#16A34A', border: 'none', borderRadius: 10, fontWeight: 700 }}>
                                        Lưu thay đổi
                                    </Button>
                                    <Button onClick={() => setEditing(false)} style={{ borderRadius: 10 }}>Hủy</Button>
                                </div>
                            </Form>
                        )}
                    </div>
                </div>
            </div>

            {/* Change Password card */}
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #F3F4F6', padding: 32, boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
                <div style={{ fontWeight: 800, fontSize: 17, color: '#111827', marginBottom: 16 }}>Bảo mật tài khoản</div>
                <ChangePasswordSection />
            </div>

            {/* Provider registration */}
            {!dataUser.isProvider && dataUser.providerStatus !== 'pending' && !dataUser.isAdmin && (
                <div style={{ background: 'linear-gradient(135deg, #F0FDF4, #ECFDF5)', borderRadius: 20, border: '1px solid #BBF7D0', padding: '20px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                    <div>
                        <div style={{ fontWeight: 800, fontSize: 15, color: '#111827', marginBottom: 4 }}>Trở thành đối tác cho thuê xe</div>
                        <div style={{ fontSize: 13, color: '#6B7280' }}>Đăng ký để đăng xe cho thuê và nhận thu nhập</div>
                    </div>
                    <Link to="/register-provider" style={{ textDecoration: 'none' }}>
                        <Button type="primary" style={{ background: '#16A34A', border: 'none', borderRadius: 10, fontWeight: 700 }}>
                            Đăng ký làm đối tác
                        </Button>
                    </Link>
                </div>
            )}

            {dataUser.providerStatus === 'pending' && (
                <div style={{ background: '#FFFBEB', borderRadius: 20, border: '1px solid #FCD34D', padding: '16px 24px', fontSize: 14, color: '#D97706', fontWeight: 600 }}>
                    Hồ sơ đối tác của bạn đang chờ xét duyệt
                </div>
            )}
        </div>
    );
}
