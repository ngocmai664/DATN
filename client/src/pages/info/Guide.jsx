import { Link } from 'react-router-dom';
import { Search, CreditCard, Car, CheckCircle2, ArrowRight, HelpCircle } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

const STEPS = [
    {
        icon: <Search size={28} />,
        step: '01',
        title: 'Tìm xe phù hợp',
        desc: 'Truy cập trang "Tìm xe", lọc theo ngày, địa điểm, loại xe, giá thuê và các tiện ích mong muốn. Xem đánh giá thực tế từ khách hàng trước.',
        color: '#6366F1',
        bg: '#EEF2FF',
    },
    {
        icon: <CreditCard size={28} />,
        step: '02',
        title: 'Đặt cọc & Xác nhận',
        desc: 'Chọn ngày nhận — trả xe, nhập thông tin cá nhân và thanh toán cọc 30% qua VNPay hoặc chuyển khoản. Đơn đặt xe sẽ được duyệt trong vòng 15 phút.',
        color: '#F59E0B',
        bg: '#FFFBEB',
    },
    {
        icon: <Car size={28} />,
        step: '03',
        title: 'Nhận xe & Tận hưởng',
        desc: 'Đến địa điểm giao xe theo hẹn, ký biên bản bàn giao, nhận chìa khóa và bắt đầu hành trình của bạn. Hỗ trợ 24/7 nếu có sự cố.',
        color: '#10B981',
        bg: '#ECFDF5',
    },
    {
        icon: <CheckCircle2 size={28} />,
        step: '04',
        title: 'Trả xe & Hoàn tất',
        desc: 'Trả xe đúng giờ và địa điểm đã hẹn. Thanh toán phần còn lại 70% và để lại đánh giá cho nhà cung cấp. Phí phát sinh (nếu có) sẽ được thông báo trước.',
        color: '#EF4444',
        bg: '#FEF2F2',
    },
];

const FAQS = [
    {
        q: 'Tôi có cần bằng lái xe không?',
        a: 'Có, bạn cần xuất trình bằng lái xe hợp lệ (Hạng B1 trở lên cho xe dưới 9 chỗ) khi nhận xe.',
    },
    {
        q: 'Có thể hủy đặt xe không? Chính sách hoàn tiền như thế nào?',
        a: 'Bạn có thể hủy đặt xe trước 24 giờ so với giờ nhận xe và được hoàn lại 100% tiền cọc. Hủy muộn hơn sẽ không được hoàn tiền cọc.',
    },
    {
        q: 'Xe có bảo hiểm không?',
        a: 'Tất cả xe trên AutoRent đều có bảo hiểm dân sự bắt buộc. Một số xe có thêm bảo hiểm vật chất toàn diện — xem mô tả từng xe để biết chi tiết.',
    },
    {
        q: 'Nếu xe bị hỏng trong quá trình thuê thì sao?',
        a: 'Liên hệ ngay hotline hỗ trợ 1900 6868. Chúng tôi sẽ xử lý trong vòng 30 phút. Trường hợp hư hỏng do lỗi xe, mọi chi phí sửa chữa sẽ do nhà cung cấp chịu.',
    },
];

export default function Guide() {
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
                        Hướng dẫn đặt xe
                    </h1>
                    <p style={{ fontSize: 17, color: '#94A3B8', maxWidth: 580, margin: '0 auto' }}>
                        Chỉ 4 bước đơn giản để có ngay chuyến đi ưng ý cùng AutoRent.
                    </p>
                </div>

                {/* Steps */}
                <div style={{ maxWidth: 900, margin: '-40px auto 60px', padding: '0 24px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        {STEPS.map((s, i) => (
                            <div
                                key={i}
                                style={{
                                    background: '#fff',
                                    borderRadius: 20,
                                    padding: '28px 28px',
                                    display: 'flex',
                                    gap: 24,
                                    alignItems: 'flex-start',
                                    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                                }}
                            >
                                <div
                                    style={{
                                        width: 60,
                                        height: 60,
                                        borderRadius: 18,
                                        background: s.bg,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: s.color,
                                        flexShrink: 0,
                                    }}
                                >
                                    {s.icon}
                                </div>
                                <div>
                                    <div
                                        style={{
                                            fontSize: 11,
                                            fontWeight: 800,
                                            color: s.color,
                                            letterSpacing: 1,
                                            marginBottom: 4,
                                            textTransform: 'uppercase',
                                        }}
                                    >
                                        Bước {s.step}
                                    </div>
                                    <div style={{ fontSize: 18, fontWeight: 800, color: '#111827', marginBottom: 8 }}>
                                        {s.title}
                                    </div>
                                    <div style={{ fontSize: 14, color: '#6B7280', lineHeight: 1.7 }}>{s.desc}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* FAQ */}
                <div style={{ background: '#fff', padding: '60px 24px' }}>
                    <div style={{ maxWidth: 800, margin: '0 auto' }}>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 10,
                                marginBottom: 36,
                                justifyContent: 'center',
                            }}
                        >
                            <HelpCircle size={24} color="#16A34A" />
                            <h2 style={{ fontSize: 28, fontWeight: 800, color: '#111827', margin: 0 }}>
                                Câu hỏi thường gặp
                            </h2>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {FAQS.map((f, i) => (
                                <div
                                    key={i}
                                    style={{ border: '1px solid #E5E7EB', borderRadius: 14, padding: '20px 24px' }}
                                >
                                    <div style={{ fontWeight: 700, color: '#111827', marginBottom: 8, fontSize: 15 }}>
                                        {f.q}
                                    </div>
                                    <div style={{ color: '#6B7280', fontSize: 14, lineHeight: 1.7 }}>{f.a}</div>
                                </div>
                            ))}
                        </div>
                        <div style={{ textAlign: 'center', marginTop: 40 }}>
                            <Link
                                to="/vehicles"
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
                                Bắt đầu đặt xe <ArrowRight size={16} />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
}
