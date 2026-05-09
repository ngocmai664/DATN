import { Link } from 'react-router-dom';
import { Car, DollarSign, BarChart2, HeartHandshake, ArrowRight, CheckCircle2 } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

const BENEFITS = [
    {
        icon: <DollarSign size={24} />,
        title: 'Thu nhập ổn định',
        desc: 'Nhận phần lớn doanh thu từ mỗi đơn thuê được xác nhận thành công. Thanh toán tự động về ví điện tử trong 24 giờ sau khi hoàn tất chuyến.',
    },
    {
        icon: <BarChart2 size={24} />,
        title: 'Dashboard quản lý',
        desc: 'Theo dõi doanh thu, đơn thuê, đánh giá và lịch lên xe qua giao diện trực quan, mọi lúc mọi nơi trên điện thoại hoặc máy tính.',
    },
    {
        icon: <Car size={24} />,
        title: 'Đăng nhiều xe',
        desc: 'Không giới hạn số lượng xe đăng ký. Thêm thông tin, hình ảnh và thiết lập giá linh hoạt cho từng xe theo mùa, ngày lễ hoặc khu vực.',
    },
    {
        icon: <HeartHandshake size={24} />,
        title: 'Hỗ trợ toàn diện',
        desc: 'Đội ngũ AutoRent hỗ trợ xử lý tranh chấp, tư vấn định giá và hỗ trợ chụp ảnh xe chuyên nghiệp để tăng tỷ lệ đặt xe thành công.',
    },
];

const STEPS = [
    'Đăng ký tài khoản đối tác trên AutoRent',
    'Upload thông tin xe: tên, hình ảnh, giá và địa điểm',
    'Đợi Admin kiểm duyệt (thường trong 24 giờ làm việc)',
    'Bắt đầu nhận đơn hàng và quản lý qua Provider Dashboard',
];

export default function Partnership() {
    return (
        <>
            <Header isLoggedIn={false} />
            <div style={{ minHeight: '100vh', background: '#F8FAFC' }}>
                {/* Hero */}
                <div
                    style={{
                        background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
                        color: '#fff',
                        padding: '64px 24px 80px',
                        textAlign: 'center',
                    }}
                >
                    <h1 style={{ fontSize: 42, fontWeight: 900, margin: '0 0 16px', letterSpacing: '-0.5px' }}>
                        Hợp tác nhà xe
                    </h1>
                    <p style={{ fontSize: 17, color: '#94A3B8', maxWidth: 560, margin: '0 auto 32px' }}>
                        Biến xe nhàn rỗi thành nguồn thu nhập. Tham gia mạng lưới đối tác AutoRent và tiếp cận hàng
                        nghìn khách hàng mỗi tháng.
                    </p>
                    <Link
                        to="/register-provider"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 8,
                            background: '#16A34A',
                            color: '#fff',
                            textDecoration: 'none',
                            borderRadius: 12,
                            padding: '14px 32px',
                            fontWeight: 700,
                            fontSize: 16,
                        }}
                    >
                        Đăng ký đối tác ngay <ArrowRight size={16} />
                    </Link>
                </div>

                {/* Benefits */}
                <div style={{ maxWidth: 1000, margin: '-40px auto 60px', padding: '0 24px' }}>
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                            gap: 20,
                        }}
                    >
                        {BENEFITS.map((b) => (
                            <div
                                key={b.title}
                                style={{
                                    background: '#fff',
                                    borderRadius: 20,
                                    padding: '28px 24px',
                                    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                                }}
                            >
                                <div
                                    style={{
                                        width: 52,
                                        height: 52,
                                        borderRadius: 14,
                                        background: '#DCFCE7',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#16A34A',
                                        marginBottom: 18,
                                    }}
                                >
                                    {b.icon}
                                </div>
                                <div style={{ fontSize: 16, fontWeight: 800, color: '#111827', marginBottom: 10 }}>
                                    {b.title}
                                </div>
                                <div style={{ color: '#6B7280', fontSize: 14, lineHeight: 1.7 }}>{b.desc}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Steps */}
                <div style={{ background: '#fff', padding: '60px 24px' }}>
                    <div style={{ maxWidth: 700, margin: '0 auto' }}>
                        <h2
                            style={{
                                textAlign: 'center',
                                fontSize: 28,
                                fontWeight: 800,
                                color: '#111827',
                                marginBottom: 36,
                            }}
                        >
                            Cách thức tham gia
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {STEPS.map((s, i) => (
                                <div
                                    key={i}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 16,
                                        background: '#F9FAFB',
                                        borderRadius: 14,
                                        padding: '16px 20px',
                                    }}
                                >
                                    <div
                                        style={{
                                            width: 36,
                                            height: 36,
                                            borderRadius: '50%',
                                            background: '#16A34A',
                                            color: '#fff',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontWeight: 800,
                                            fontSize: 15,
                                            flexShrink: 0,
                                        }}
                                    >
                                        {i + 1}
                                    </div>
                                    <div style={{ fontSize: 15, color: '#111827', fontWeight: 500 }}>{s}</div>
                                </div>
                            ))}
                        </div>
                        <div style={{ textAlign: 'center', marginTop: 40 }}>
                            <Link
                                to="/register-provider"
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    background: '#16A34A',
                                    color: '#fff',
                                    textDecoration: 'none',
                                    borderRadius: 12,
                                    padding: '13px 28px',
                                    fontWeight: 700,
                                    fontSize: 15,
                                }}
                            >
                                Bắt đầu ngay hôm nay <ArrowRight size={16} />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
}
