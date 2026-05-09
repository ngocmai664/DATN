import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Form, Input, Button, Divider, message } from 'antd';
import { Mail, Lock, Car, ArrowLeft, ArrowRight } from 'lucide-react';
import { requestLogin, requestAuth, requestLoginGoogle } from '../config/UserRequest';
import { useStore } from '../hooks/useStore';
import CryptoJS from 'crypto-js';
import { useEffect } from 'react';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';

function getRoleRedirect(user) {
    if (!user) return '/';
    if (user.isAdmin) return '/admin';
    if (user.isProvider) return '/provider';
    return '/';
}

export default function Login() {
    const { fetchAuth, dataUser } = useStore();
    const navigate = useNavigate();
    const location = useLocation();

    // If already logged in → redirect immediately
    useEffect(() => {
        if (dataUser?._id) {
            navigate(getRoleRedirect(dataUser), { replace: true });
        }
    }, [dataUser]);

    const handleSuccess = async (response) => {
        const { credential } = response; // Nhận ID Token từ Google
        try {
            const data = {
                credential,
            };
            const res = await requestLoginGoogle(data);
            message.success('Đăng nhập thành công');
            setTimeout(() => {
                window.location.reload();
            }, 1000);
            navigate('/');
        } catch (error) {
            console.error('Login failed', error);
        }
    };

    const onFinish = async (values) => {
        try {
            await requestLogin(values);

            // Decode user directly from auth endpoint to get role immediately
            const res = await requestAuth();
            let user = null;
            try {
                const bytes = CryptoJS.AES.decrypt(res.metadata, import.meta.env.VITE_SECRET_CRYPTO);
                user = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
            } catch {
                /* fallback */
            }

            // Update global store
            await fetchAuth();

            message.success('Đăng nhập thành công');
            navigate(getRoleRedirect(user), { replace: true });
        } catch (error) {
            message.error(error?.response?.data?.message || 'Đăng nhập thất bại');
        }
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'white' }}>
            {/* Left Side - Banner (Hidden on small screens) */}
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
                            "url('https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?q=80&w=2070&auto=format&fit=crop')",
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                />

                {/* Gradient Overlay */}
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(135deg, rgba(22,163,74,0.95), rgba(21,128,61,0.8))',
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
                    <Link
                        to="/"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            textDecoration: 'none',
                            color: 'white',
                            width: 'fit-content',
                        }}
                    >
                        <div
                            style={{
                                width: 44,
                                height: 44,
                                borderRadius: 12,
                                backgroundColor: 'white',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#15803D',
                            }}
                        >
                            <Car size={24} strokeWidth={2.5} />
                        </div>
                        <span style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px' }}>AutoRent</span>
                    </Link>

                    <div style={{ marginTop: 'auto', marginBottom: 'auto' }}>
                        <h1
                            style={{
                                fontSize: 54,
                                fontWeight: 800,
                                lineHeight: 1.1,
                                marginBottom: 24,
                                letterSpacing: '-1px',
                            }}
                        >
                            Hành trình của bạn,
                            <br />
                            Niềm vui của chúng tôi.
                        </h1>
                        <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.85)', maxWidth: 480, lineHeight: 1.6 }}>
                            Đăng nhập để quản lý các chuyến đi, nhận ưu đãi độc quyền và trải nghiệm dịch vụ thuê xe
                            riêng biệt số 1 Việt Nam.
                        </p>
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            gap: 16,
                            alignItems: 'center',
                            fontSize: 14,
                            fontWeight: 500,
                            color: 'rgba(255,255,255,0.7)',
                        }}
                    >
                        <div style={{ display: 'flex', WebkitBoxAlign: 'center', alignItems: 'center' }}>
                            <span style={{ color: '#FACC15', marginRight: 6 }}>★</span> 4.9/5 Đánh giá
                        </div>
                        <span
                            style={{
                                width: 4,
                                height: 4,
                                borderRadius: '50%',
                                backgroundColor: 'rgba(255,255,255,0.3)',
                            }}
                        />
                        <div>10.000+ Khách hàng</div>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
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
                        Đăng nhập
                    </h2>
                    <p style={{ fontSize: 15, color: '#6B7280', marginBottom: 40 }}>
                        Chào mừng bạn quay trở lại, vui lòng điền thông tin.
                    </p>

                    <Form layout="vertical" onFinish={onFinish} size="large">
                        <Form.Item
                            label={<span style={{ fontWeight: 600, color: '#374151' }}>Email hoặc Số điện thoại</span>}
                            name="email"
                            rules={[{ required: true, message: 'Vui lòng nhập email hoặc SĐT!' }]}
                        >
                            <Input
                                prefix={<Mail size={18} style={{ color: '#9CA3AF', marginRight: 8 }} />}
                                placeholder="Nhập email hoặc số điện thoại..."
                                style={{ borderRadius: 10, padding: '10px 14px' }}
                            />
                        </Form.Item>

                        <Form.Item
                            label={<span style={{ fontWeight: 600, color: '#374151' }}>Mật khẩu</span>}
                            name="password"
                            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
                            style={{ marginBottom: 16 }}
                        >
                            <Input.Password
                                prefix={<Lock size={18} style={{ color: '#9CA3AF', marginRight: 8 }} />}
                                placeholder="Nhập mật khẩu..."
                                style={{ borderRadius: 10, padding: '10px 14px' }}
                            />
                        </Form.Item>

                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: 32,
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <input
                                    type="checkbox"
                                    id="remember"
                                    style={{ accentColor: '#16A34A', width: 16, height: 16 }}
                                />
                                <label
                                    htmlFor="remember"
                                    style={{ fontSize: 14, color: '#4B5563', userSelect: 'none', cursor: 'pointer' }}
                                >
                                    Ghi nhớ tôi
                                </label>
                            </div>
                            <a
                                href="#"
                                style={{ fontSize: 14, fontWeight: 600, color: '#16A34A', textDecoration: 'none' }}
                            >
                                Quên mật khẩu?
                            </a>
                        </div>

                        <Button
                            type="primary"
                            htmlType="submit"
                            style={{
                                width: '100%',
                                height: 48,
                                borderRadius: 12,
                                fontWeight: 700,
                                fontSize: 16,
                                background: 'linear-gradient(135deg, #16A34A, #15803D)',
                                border: 'none',
                                boxShadow: '0 8px 20px rgba(22,163,74,0.3)',
                            }}
                        >
                            Đăng nhập
                        </Button>
                    </Form>

                    <Divider style={{ color: '#9CA3AF', fontSize: 14, fontWeight: 500, margin: '32px 0' }}>
                        Hoặc đăng nhập bằng
                    </Divider>

                    <div style={{ marginTop: '20px' }}>
                        <GoogleOAuthProvider clientId={import.meta.env.VITE_CLIENT_ID}>
                            <GoogleLogin onSuccess={handleSuccess} onError={() => console.log('Login Failed')} />
                        </GoogleOAuthProvider>
                    </div>

                    <p style={{ textAlign: 'center', fontSize: 14, color: '#6B7280', margin: 0 }}>
                        Chưa có tài khoản?{' '}
                        <Link to="/register" style={{ fontWeight: 700, color: '#16A34A', textDecoration: 'none' }}>
                            Đăng ký ngay{' '}
                            <ArrowRight
                                size={14}
                                style={{ display: 'inline', verticalAlign: 'middle', marginLeft: 2 }}
                            />
                        </Link>
                    </p>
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
