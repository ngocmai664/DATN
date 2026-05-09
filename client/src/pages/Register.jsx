import { Link, useNavigate } from 'react-router-dom';
import { Form, Input, Button, Divider, message } from 'antd';
import { Mail, Lock, Car, ArrowLeft, User, Phone, ArrowRight } from 'lucide-react';
import { requestRegister } from '../config/UserRequest';
import { useStore } from '../hooks/useStore';

export default function Register() {
    const { fetchAuth } = useStore();

    const navigate = useNavigate();

    const onFinish = async (values) => {
        try {
            await requestRegister(values);
            message.success('Đăng ký thành công');
            await fetchAuth();
            navigate('/');
        } catch (error) {
            message.error(error.response.data.message);
        }
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'white' }}>
            {/* Left Side - Form */}
            <div
                style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    padding: '40px 24px',
                    position: 'relative',
                }}
            >
                {/* Back button */}
                <Link
                    to="/"
                    style={{
                        position: 'absolute',
                        top: 40,
                        left: 40,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        color: '#6B7280',
                        textDecoration: 'none',
                        fontWeight: 600,
                        fontSize: 14,
                    }}
                >
                    <ArrowLeft size={16} /> Trang chủ
                </Link>

                <div style={{ width: '100%', maxWidth: 420, margin: '0 auto' }}>
                    {/* Mobile Logo */}
                    <div
                        style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 40 }}
                        className="lg-hide"
                    >
                        <div
                            style={{
                                width: 36,
                                height: 36,
                                borderRadius: 10,
                                background: 'linear-gradient(135deg, #16A34A, #15803D)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                            }}
                        >
                            <Car size={20} strokeWidth={2.5} />
                        </div>
                        <span style={{ fontSize: 22, fontWeight: 800, color: '#15803D', letterSpacing: '-0.5px' }}>
                            AutoRent
                        </span>
                    </div>

                    <h2
                        style={{
                            fontSize: 32,
                            fontWeight: 800,
                            color: '#111827',
                            marginBottom: 8,
                            letterSpacing: '-0.5px',
                        }}
                    >
                        Tạo tài khoản
                    </h2>
                    <p style={{ fontSize: 15, color: '#6B7280', marginBottom: 32 }}>
                        Bắt đầu trải nghiệm thuê xe dễ dàng cùng AutoRent chỉ với vài phút đăng ký.
                    </p>

                    <Form layout="vertical" onFinish={onFinish} size="large">
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                            <Form.Item
                                label={<span style={{ fontWeight: 600, color: '#374151' }}>Họ và Tên</span>}
                                name="fullName"
                                rules={[{ required: true, message: 'Nhập họ tên!' }]}
                            >
                                <Input
                                    prefix={<User size={18} style={{ color: '#9CA3AF', marginRight: 8 }} />}
                                    placeholder="Ví dụ: Nguyễn Văn A..."
                                    style={{ borderRadius: 10, padding: '10px 14px' }}
                                />
                            </Form.Item>

                            <Form.Item
                                label={<span style={{ fontWeight: 600, color: '#374151' }}>Số điện thoại</span>}
                                name="phone"
                                rules={[{ required: true, message: 'Nhập SĐT!' }]}
                            >
                                <Input
                                    prefix={<Phone size={18} style={{ color: '#9CA3AF', marginRight: 8 }} />}
                                    placeholder="09xx..."
                                    style={{ borderRadius: 10, padding: '10px 14px' }}
                                />
                            </Form.Item>
                        </div>

                        <Form.Item
                            label={<span style={{ fontWeight: 600, color: '#374151' }}>Địa chỉ Email</span>}
                            name="email"
                            rules={[{ required: true, message: 'Vui lòng nhập email!' }]}
                        >
                            <Input
                                prefix={<Mail size={18} style={{ color: '#9CA3AF', marginRight: 8 }} />}
                                placeholder="Nhập địa chỉ email..."
                                style={{ borderRadius: 10, padding: '10px 14px' }}
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span style={{ fontWeight: 600, color: '#374151' }}>Mật khẩu</span>}
                            name="password"
                            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
                        >
                            <Input.Password
                                prefix={<Lock size={18} style={{ color: '#9CA3AF', marginRight: 8 }} />}
                                placeholder="Tạo mật khẩu an toàn..."
                                style={{ borderRadius: 10, padding: '10px 14px' }}
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span style={{ fontWeight: 600, color: '#374151' }}>Xác nhận mật khẩu</span>}
                            name="confirmPassword"
                            dependencies={['password']}
                            rules={[
                                { required: true, message: 'Vui lòng xác nhận mật khẩu!' },
                                ({ getFieldValue }) => ({
                                    validator(_, value) {
                                        if (!value || getFieldValue('password') === value) {
                                            return Promise.resolve();
                                        }
                                        return Promise.reject(new Error('Mật khẩu xác nhận không khớp!'));
                                    },
                                }),
                            ]}
                        >
                            <Input.Password
                                prefix={<Lock size={18} style={{ color: '#9CA3AF', marginRight: 8 }} />}
                                placeholder="Nhập lại mật khẩu..."
                                style={{ borderRadius: 10, padding: '10px 14px' }}
                            />
                        </Form.Item>

                        <Button
                            type="primary"
                            htmlType="submit"
                            style={{
                                width: '100%',
                                height: 48,
                                marginTop: 16,
                                borderRadius: 12,
                                fontWeight: 700,
                                fontSize: 16,
                                background: 'linear-gradient(135deg, #16A34A, #15803D)',
                                border: 'none',
                                boxShadow: '0 8px 20px rgba(22,163,74,0.3)',
                            }}
                        >
                            Đăng ký miễn phí
                        </Button>
                    </Form>

                    <p style={{ textAlign: 'center', fontSize: 14, color: '#6B7280', marginTop: 32, marginBottom: 0 }}>
                        Đã có tài khoản?{' '}
                        <Link to="/login" style={{ fontWeight: 700, color: '#16A34A', textDecoration: 'none' }}>
                            Đăng nhập ngay{' '}
                            <ArrowRight
                                size={14}
                                style={{ display: 'inline', verticalAlign: 'middle', marginLeft: 2 }}
                            />
                        </Link>
                    </p>
                </div>
            </div>

            {/* Right Side - Banner (Hidden on small screens) */}
            <div
                style={{
                    flex: 1.2,
                    position: 'relative',
                    display: 'none',
                    '@media (min-width: 1024px)': { display: 'block' },
                }}
                className="lg-flex-block"
            >
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundImage:
                            "url('https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=2070&auto=format&fit=crop')",
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                />

                {/* Darker Overlay to contrast Login's green */}
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(135deg, rgba(17,24,39,0.9), rgba(17,24,39,0.7))',
                    }}
                />

                {/* Content over image */}
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        padding: 60,
                        color: 'white',
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Link
                            to="/"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 12,
                                textDecoration: 'none',
                                color: 'white',
                            }}
                        >
                            <span style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px' }}>AutoRent</span>
                            <div
                                style={{
                                    width: 44,
                                    height: 44,
                                    borderRadius: 12,
                                    backgroundColor: '#16A34A',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'white',
                                    border: '2px solid rgba(255,255,255,0.2)',
                                }}
                            >
                                <Car size={24} strokeWidth={2.5} />
                            </div>
                        </Link>
                    </div>

                    <div style={{ marginTop: 'auto', marginBottom: 'auto' }}>
                        <div
                            style={{
                                display: 'inline-block',
                                padding: '6px 14px',
                                borderRadius: 99,
                                border: '1px solid rgba(250,204,21,0.5)',
                                backgroundColor: 'rgba(250,204,21,0.1)',
                                color: '#FACC15',
                                fontSize: 13,
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '1px',
                                marginBottom: 20,
                            }}
                        >
                            Tham gia cộng đồng AutoRent
                        </div>
                        <h1
                            style={{
                                fontSize: 54,
                                fontWeight: 800,
                                lineHeight: 1.1,
                                marginBottom: 24,
                                letterSpacing: '-1px',
                            }}
                        >
                            Hơn 10k+ dòng xe <br />
                            đang chờ đón bạn.
                        </h1>
                        <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.7)', maxWidth: 480, lineHeight: 1.6 }}>
                            Đăng ký ngay hôm nay để nhận voucher giảm 20% cho chuyến đi đầu tiên, thủ tục cực kỳ nhanh
                            gọn.
                        </p>
                    </div>
                </div>
            </div>

            <style>{`
                @media (min-width: 1024px) {
                    .lg-flex-block { display: block !important; }
                    .lg-hide { display: none !important; }
                }
            `}</style>
        </div>
    );
}
