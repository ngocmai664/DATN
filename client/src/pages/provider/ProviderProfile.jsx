import { useState, useRef, useEffect } from 'react';
import { Button, Form, Input, Select, message, Spin } from 'antd';
import {
    User,
    Mail,
    Phone,
    MapPin,
    Building2,
    FileText,
    Camera,
    Lock,
    CheckCircle2,
    Shield,
    Globe,
} from 'lucide-react';
import ProviderLayout from '../../components/ProviderLayout';
import { useStore } from '../../hooks/useStore';
import { requestGetProviderProfile, requestUpdateProviderProfile } from '../../config/ProviderRequest.jsx';
import { requestUploadAvatar } from '../../config/UserRequest.jsx';
import { apiClient } from '../../config/axiosClient';

const REGIONS = [
    'Hà Nội',
    'Hồ Chí Minh',
    'Đà Nẵng',
    'Hải Phòng',
    'Cần Thơ',
    'Bình Dương',
    'Đồng Nai',
    'Long An',
    'Quảng Ninh',
    'Nha Trang',
    'Huế',
    'Vũng Tàu',
    'Buôn Ma Thuột',
    'Đà Lạt',
    'Khác',
];

const STATUS_BADGE = {
    approved: { bg: '#DCFCE7', color: '#16A34A', label: 'Đã duyệt' },
    pending: { bg: '#FEF9C3', color: '#CA8A04', label: 'Chờ duyệt' },
    rejected: { bg: '#FEE2E2', color: '#DC2626', label: 'Bị từ chối' },
};

function AvatarUpload({ user, onSuccess }) {
    const [uploading, setUploading] = useState(false);
    const inputRef = useRef();

    const handleFile = async (file) => {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            message.error('Chỉ chấp nhận file ảnh');
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            message.error('Ảnh tối đa 5MB');
            return;
        }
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

    const initials = (user?.fullName || user?.name || 'P')[0]?.toUpperCase();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <div style={{ position: 'relative', width: 100, height: 100 }}>
                {user?.avatar ? (
                    <img
                        src={user.avatar}
                        alt="avatar"
                        style={{
                            width: 100,
                            height: 100,
                            borderRadius: '50%',
                            objectFit: 'cover',
                            border: '3px solid #E5E7EB',
                        }}
                    />
                ) : (
                    <div
                        style={{
                            width: 100,
                            height: 100,
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #16A34A, #4ADE80)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#fff',
                            fontWeight: 900,
                            fontSize: 38,
                        }}
                    >
                        {initials}
                    </div>
                )}
                {uploading && (
                    <div
                        style={{
                            position: 'absolute',
                            inset: 0,
                            borderRadius: '50%',
                            background: 'rgba(0,0,0,0.45)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <Spin size="small" />
                    </div>
                )}
                <button
                    onClick={() => inputRef.current?.click()}
                    style={{
                        position: 'absolute',
                        bottom: 2,
                        right: 2,
                        width: 30,
                        height: 30,
                        borderRadius: '50%',
                        background: '#16A34A',
                        border: '2px solid #fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        padding: 0,
                    }}
                >
                    <Camera size={14} color="#fff" />
                </button>
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => handleFile(e.target.files[0])}
                />
            </div>
            <div style={{ fontSize: 11, color: '#9CA3AF' }}>PNG, JPG tối đa 5MB</div>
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
            <Button
                icon={<Lock size={14} />}
                onClick={() => setShow(true)}
                style={{ borderRadius: 10, fontWeight: 600, borderColor: '#E5E7EB' }}
            >
                Đổi mật khẩu
            </Button>
        );
    }

    return (
        <div
            style={{ background: '#F9FAFB', borderRadius: 16, border: '1px solid #E5E7EB', padding: 24, marginTop: 8 }}
        >
            <div
                style={{
                    fontWeight: 700,
                    fontSize: 15,
                    color: '#111827',
                    marginBottom: 16,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                }}
            >
                <Lock size={16} color="#16A34A" /> Đổi mật khẩu
            </div>
            <Form form={form} layout="vertical" onFinish={handleSubmit}>
                <Form.Item name="currentPassword" label="Mật khẩu hiện tại" rules={[{ required: true }]}>
                    <Input.Password placeholder="Nhập mật khẩu hiện tại" style={{ borderRadius: 10 }} />
                </Form.Item>
                <Form.Item
                    name="newPassword"
                    label="Mật khẩu mới"
                    rules={[{ required: true, min: 6, message: 'Tối thiểu 6 ký tự' }]}
                >
                    <Input.Password placeholder="Mật khẩu mới (tối thiểu 6 ký tự)" style={{ borderRadius: 10 }} />
                </Form.Item>
                <Form.Item name="confirmPassword" label="Xác nhận mật khẩu mới" rules={[{ required: true }]}>
                    <Input.Password placeholder="Nhập lại mật khẩu mới" style={{ borderRadius: 10 }} />
                </Form.Item>
                <div style={{ display: 'flex', gap: 10 }}>
                    <Button
                        type="primary"
                        htmlType="submit"
                        loading={loading}
                        style={{ background: '#16A34A', border: 'none', borderRadius: 10, fontWeight: 700 }}
                    >
                        Cập nhật mật khẩu
                    </Button>
                    <Button
                        onClick={() => {
                            setShow(false);
                            form.resetFields();
                        }}
                        style={{ borderRadius: 10 }}
                    >
                        Hủy
                    </Button>
                </div>
            </Form>
        </div>
    );
}

export default function ProviderProfile() {
    const { dataUser, setDataUser } = useStore();
    const [providerInfo, setProviderInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form] = Form.useForm();

    useEffect(() => {
        requestGetProviderProfile()
            .then((res) => setProviderInfo(res.metadata))
            .catch(() => message.error('Không thể tải thông tin hồ sơ'))
            .finally(() => setLoading(false));
    }, []);

    const handleEdit = () => {
        if (!providerInfo) return;
        form.setFieldsValue({
            name: providerInfo.name,
            phone: providerInfo.phone,
            email: providerInfo.email,
            address: providerInfo.address,
            region: providerInfo.region,
            description: providerInfo.description || '',
        });
        setEditing(true);
    };

    const handleSave = async () => {
        try {
            const values = await form.validateFields();
            setSaving(true);
            const res = await requestUpdateProviderProfile(values);
            setProviderInfo(res.metadata);
            message.success('Đã cập nhật thông tin hồ sơ!');
            setEditing(false);
        } catch (err) {
            if (err.errorFields) return;
            message.error(err.response?.data?.message || 'Lỗi cập nhật');
        } finally {
            setSaving(false);
        }
    };

    const handleAvatarSuccess = (url) => {
        if (setDataUser) setDataUser((prev) => ({ ...prev, avatar: url }));
    };

    const badgeInfo = STATUS_BADGE[providerInfo?.status] || STATUS_BADGE.pending;
    const infoRows = providerInfo
        ? [
              { icon: <Building2 size={15} />, label: 'Tên hồ sơ / doanh nghiệp', value: providerInfo.name },
              { icon: <Mail size={15} />, label: 'Email liên hệ', value: providerInfo.email },
              { icon: <Phone size={15} />, label: 'Số điện thoại', value: providerInfo.phone },
              { icon: <MapPin size={15} />, label: 'Địa chỉ', value: providerInfo.address },
              { icon: <Globe size={15} />, label: 'Khu vực hoạt động', value: providerInfo.region },
              { icon: <FileText size={15} />, label: 'Mô tả', value: providerInfo.description || '—' },
          ]
        : [];

    return (
        <ProviderLayout>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#111827' }}>Thông tin hồ sơ đối tác</h2>

                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
                        <Spin size="large" />
                    </div>
                ) : (
                    <>
                        {/* Main profile card */}
                        <div
                            style={{
                                background: '#fff',
                                borderRadius: 20,
                                border: '1px solid #F3F4F6',
                                padding: 32,
                                boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                            }}
                        >
                            <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
                                {/* Avatar + status */}
                                <div
                                    style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        gap: 12,
                                        minWidth: 140,
                                    }}
                                >
                                    <AvatarUpload user={dataUser} onSuccess={handleAvatarSuccess} />
                                    <div
                                        style={{ fontSize: 14, fontWeight: 700, color: '#111827', textAlign: 'center' }}
                                    >
                                        {dataUser?.fullName || dataUser?.name}
                                    </div>
                                    <div
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: 5,
                                            background: '#DCFCE7',
                                            color: '#16A34A',
                                            fontSize: 12,
                                            fontWeight: 700,
                                            padding: '3px 12px',
                                            borderRadius: 99,
                                        }}
                                    >
                                        <CheckCircle2 size={11} /> Đối tác
                                    </div>
                                    {providerInfo && (
                                        <div
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: 5,
                                                background: badgeInfo.bg,
                                                color: badgeInfo.color,
                                                fontSize: 12,
                                                fontWeight: 700,
                                                padding: '3px 12px',
                                                borderRadius: 99,
                                            }}
                                        >
                                            {badgeInfo.label}
                                        </div>
                                    )}
                                </div>

                                {/* Info column */}
                                <div style={{ flex: 1, minWidth: 280 }}>
                                    {!editing ? (
                                        <>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                                                {infoRows.map((r) => (
                                                    <div key={r.label}>
                                                        <div
                                                            style={{
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: 5,
                                                                fontSize: 11,
                                                                fontWeight: 700,
                                                                color: '#9CA3AF',
                                                                textTransform: 'uppercase',
                                                                letterSpacing: '0.5px',
                                                                marginBottom: 6,
                                                            }}
                                                        >
                                                            <span style={{ color: '#16A34A' }}>{r.icon}</span> {r.label}
                                                        </div>
                                                        <div
                                                            style={{ fontSize: 15, fontWeight: 600, color: '#111827' }}
                                                        >
                                                            {r.value}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                            <Button
                                                type="primary"
                                                onClick={handleEdit}
                                                style={{
                                                    marginTop: 24,
                                                    background: '#16A34A',
                                                    border: 'none',
                                                    borderRadius: 10,
                                                    fontWeight: 700,
                                                }}
                                            >
                                                Chỉnh sửa thông tin
                                            </Button>
                                        </>
                                    ) : (
                                        <Form form={form} layout="vertical">
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                                <Form.Item
                                                    name="name"
                                                    label={
                                                        <span style={{ fontWeight: 600, fontSize: 13 }}>
                                                            Tên hồ sơ / doanh nghiệp
                                                        </span>
                                                    }
                                                    rules={[{ required: true, message: 'Nhập tên' }]}
                                                >
                                                    <Input
                                                        prefix={<Building2 size={14} color="#9CA3AF" />}
                                                        placeholder="Tên doanh nghiệp / cá nhân"
                                                        style={{ borderRadius: 10, height: 40 }}
                                                    />
                                                </Form.Item>
                                                <Form.Item
                                                    name="phone"
                                                    label={
                                                        <span style={{ fontWeight: 600, fontSize: 13 }}>
                                                            Số điện thoại
                                                        </span>
                                                    }
                                                    rules={[{ required: true, message: 'Nhập số điện thoại' }]}
                                                >
                                                    <Input
                                                        prefix={<Phone size={14} color="#9CA3AF" />}
                                                        placeholder="0912345678"
                                                        style={{ borderRadius: 10, height: 40 }}
                                                    />
                                                </Form.Item>
                                                <Form.Item
                                                    name="email"
                                                    label={
                                                        <span style={{ fontWeight: 600, fontSize: 13 }}>
                                                            Email liên hệ
                                                        </span>
                                                    }
                                                    rules={[
                                                        {
                                                            required: true,
                                                            type: 'email',
                                                            message: 'Email không hợp lệ',
                                                        },
                                                    ]}
                                                >
                                                    <Input
                                                        prefix={<Mail size={14} color="#9CA3AF" />}
                                                        placeholder="email@example.com"
                                                        style={{ borderRadius: 10, height: 40 }}
                                                    />
                                                </Form.Item>
                                                <Form.Item
                                                    name="region"
                                                    label={
                                                        <span style={{ fontWeight: 600, fontSize: 13 }}>
                                                            Khu vực hoạt động
                                                        </span>
                                                    }
                                                    rules={[{ required: true }]}
                                                >
                                                    <Select
                                                        placeholder="Chọn khu vực"
                                                        style={{ height: 40 }}
                                                        options={REGIONS.map((r) => ({ value: r, label: r }))}
                                                    />
                                                </Form.Item>
                                                <Form.Item
                                                    name="address"
                                                    label={
                                                        <span style={{ fontWeight: 600, fontSize: 13 }}>Địa chỉ</span>
                                                    }
                                                    rules={[{ required: true, message: 'Nhập địa chỉ' }]}
                                                    style={{ gridColumn: '1 / -1' }}
                                                >
                                                    <Input
                                                        prefix={<MapPin size={14} color="#9CA3AF" />}
                                                        placeholder="Địa chỉ cụ thể"
                                                        style={{ borderRadius: 10, height: 40 }}
                                                    />
                                                </Form.Item>
                                                <Form.Item
                                                    name="description"
                                                    label={
                                                        <span style={{ fontWeight: 600, fontSize: 13 }}>
                                                            Mô tả (tùy chọn)
                                                        </span>
                                                    }
                                                    style={{ gridColumn: '1 / -1' }}
                                                >
                                                    <Input.TextArea
                                                        rows={3}
                                                        placeholder="Giới thiệu về dịch vụ của bạn..."
                                                        style={{ borderRadius: 10 }}
                                                    />
                                                </Form.Item>
                                            </div>
                                            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                                                <Button
                                                    type="primary"
                                                    onClick={handleSave}
                                                    loading={saving}
                                                    style={{
                                                        background: '#16A34A',
                                                        border: 'none',
                                                        borderRadius: 10,
                                                        fontWeight: 700,
                                                    }}
                                                >
                                                    Lưu thay đổi
                                                </Button>
                                                <Button onClick={() => setEditing(false)} style={{ borderRadius: 10 }}>
                                                    Hủy
                                                </Button>
                                            </div>
                                        </Form>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Account info (from user model) */}
                        <div
                            style={{
                                background: '#fff',
                                borderRadius: 20,
                                border: '1px solid #F3F4F6',
                                padding: 32,
                                boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                            }}
                        >
                            <div
                                style={{
                                    fontWeight: 800,
                                    fontSize: 17,
                                    color: '#111827',
                                    marginBottom: 20,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                }}
                            >
                                <User size={18} color="#16A34A" /> Tài khoản hệ thống
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
                                {[
                                    {
                                        icon: <User size={15} />,
                                        label: 'Họ và tên',
                                        value: dataUser?.fullName || dataUser?.name,
                                    },
                                    { icon: <Mail size={15} />, label: 'Email tài khoản', value: dataUser?.email },
                                    {
                                        icon: <Phone size={15} />,
                                        label: 'Số điện thoại',
                                        value: dataUser?.phone || '—',
                                    },
                                    { icon: <Shield size={15} />, label: 'Vai trò', value: 'Đối tác cho thuê xe' },
                                ].map((r) => (
                                    <div key={r.label}>
                                        <div
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 5,
                                                fontSize: 11,
                                                fontWeight: 700,
                                                color: '#9CA3AF',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.5px',
                                                marginBottom: 6,
                                            }}
                                        >
                                            <span style={{ color: '#16A34A' }}>{r.icon}</span> {r.label}
                                        </div>
                                        <div style={{ fontSize: 15, fontWeight: 600, color: '#111827' }}>{r.value}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Security card */}
                        <div
                            style={{
                                background: '#fff',
                                borderRadius: 20,
                                border: '1px solid #F3F4F6',
                                padding: 32,
                                boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                            }}
                        >
                            <div style={{ fontWeight: 800, fontSize: 17, color: '#111827', marginBottom: 16 }}>
                                Bảo mật tài khoản
                            </div>
                            <ChangePasswordSection />
                        </div>

                        {/* Rejected note */}
                        {providerInfo?.status === 'rejected' && providerInfo?.note && (
                            <div
                                style={{
                                    background: '#FEF2F2',
                                    borderRadius: 16,
                                    border: '1px solid #FECACA',
                                    padding: '16px 24px',
                                }}
                            >
                                <div style={{ fontWeight: 700, color: '#DC2626', marginBottom: 6 }}>Lý do từ chối:</div>
                                <div style={{ color: '#991B1B', fontSize: 14 }}>{providerInfo.note}</div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </ProviderLayout>
    );
}
