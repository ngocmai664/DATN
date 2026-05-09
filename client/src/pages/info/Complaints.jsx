import { Link } from 'react-router-dom';
import { AlertCircle, MessageSquare, Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

const PROCESS = [
    {
        icon: <MessageSquare size={22} />,
        title: 'Tiếp nhận khiếu nại',
        desc: 'Gửi khiếu nại qua hotline 1900 6868, email support@autorent.vn hoặc trang Liên hệ. Cung cấp mã đơn hàng và mô tả chi tiết sự việc.',
        color: '#6366F1',
        bg: '#EEF2FF',
        step: '01',
    },
    {
        icon: <Clock size={22} />,
        title: 'Xem xét & xác minh',
        desc: 'Đội ngũ chúng tôi sẽ xác minh thông tin với cả hai bên trong vòng 24–48 giờ làm việc và thu thập bằng chứng liên quan.',
        color: '#F59E0B',
        bg: '#FFFBEB',
        step: '02',
    },
    {
        icon: <CheckCircle2 size={22} />,
        title: 'Giải quyết & bồi thường',
        desc: 'Sau khi có kết luận, chúng tôi thông báo phương án giải quyết. Bồi hoàn (nếu có) sẽ được xử lý trong 3–5 ngày làm việc.',
        color: '#10B981',
        bg: '#ECFDF5',
        step: '03',
    },
];

const TYPES = [
    { label: 'Xe không đúng mô tả', desc: 'Thực tế khác biệt nhiều so với hình ảnh/thông tin đăng trên hệ thống.' },
    { label: 'Sự cố kỹ thuật xe', desc: 'Xe gặp sự cố trong quá trình thuê do lỗi kỹ thuật từ trước.' },
    { label: 'Hủy đơn không rõ lý do', desc: 'Nhà cung cấp hủy đặt xe đột ngột mà không thông báo trước.' },
    { label: 'Tranh chấp phí phát sinh', desc: 'Mâu thuẫn về các khoản phí ngoài hợp đồng ban đầu.' },
    { label: 'Hoàn tiền chậm', desc: 'Chưa nhận được tiền hoàn sau khi hủy hợp lệ quá 7 ngày.' },
    { label: 'Hành vi không chuyên nghiệp', desc: 'Phản ánh về thái độ của nhà cung cấp hoặc tài xế.' },
];

export default function Complaints() {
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
                    <div
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 64,
                            height: 64,
                            borderRadius: '50%',
                            background: 'rgba(239,68,68,0.15)',
                            marginBottom: 20,
                        }}
                    >
                        <AlertCircle size={28} color="#FCA5A5" />
                    </div>
                    <h1 style={{ fontSize: 40, fontWeight: 900, margin: '0 0 16px' }}>Giải quyết khiếu nại</h1>
                    <p style={{ fontSize: 16, color: '#94A3B8', maxWidth: 520, margin: '0 auto' }}>
                        AutoRent cam kết giải quyết mọi khiếu nại công bằng, minh bạch và nhanh chóng để bảo vệ quyền
                        lợi của bạn.
                    </p>
                </div>

                {/* Process */}
                <div style={{ maxWidth: 900, margin: '-40px auto 60px', padding: '0 24px' }}>
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                            gap: 20,
                        }}
                    >
                        {PROCESS.map((p) => (
                            <div
                                key={p.step}
                                style={{
                                    background: '#fff',
                                    borderRadius: 20,
                                    padding: '28px 24px',
                                    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                                }}
                            >
                                <div
                                    style={{
                                        fontSize: 11,
                                        fontWeight: 800,
                                        color: p.color,
                                        letterSpacing: 1,
                                        textTransform: 'uppercase',
                                        marginBottom: 10,
                                    }}
                                >
                                    Bước {p.step}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                                    <div
                                        style={{
                                            width: 44,
                                            height: 44,
                                            borderRadius: 12,
                                            background: p.bg,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: p.color,
                                        }}
                                    >
                                        {p.icon}
                                    </div>
                                    <div style={{ fontWeight: 800, color: '#111827', fontSize: 15 }}>{p.title}</div>
                                </div>
                                <div style={{ fontSize: 14, color: '#6B7280', lineHeight: 1.7 }}>{p.desc}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Types of complaints */}
                <div style={{ background: '#fff', padding: '60px 24px' }}>
                    <div style={{ maxWidth: 800, margin: '0 auto' }}>
                        <h2
                            style={{
                                fontSize: 26,
                                fontWeight: 800,
                                color: '#111827',
                                marginBottom: 30,
                                textAlign: 'center',
                            }}
                        >
                            Các loại khiếu nại thường gặp
                        </h2>
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
                                gap: 14,
                            }}
                        >
                            {TYPES.map((t) => (
                                <div
                                    key={t.label}
                                    style={{ border: '1px solid #E5E7EB', borderRadius: 14, padding: '16px 20px' }}
                                >
                                    <div style={{ fontWeight: 700, color: '#111827', marginBottom: 4, fontSize: 14 }}>
                                        {t.label}
                                    </div>
                                    <div style={{ color: '#9CA3AF', fontSize: 13 }}>{t.desc}</div>
                                </div>
                            ))}
                        </div>
                        <div
                            style={{
                                marginTop: 40,
                                display: 'flex',
                                gap: 16,
                                justifyContent: 'center',
                                flexWrap: 'wrap',
                            }}
                        >
                            <Link
                                to="/contact"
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
                                Gửi khiếu nại ngay <ArrowRight size={16} />
                            </Link>
                            <a
                                href="tel:19006868"
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    background: '#F3F4F6',
                                    color: '#374151',
                                    textDecoration: 'none',
                                    borderRadius: 12,
                                    padding: '13px 28px',
                                    fontWeight: 700,
                                    fontSize: 15,
                                }}
                            >
                                Hotline: 1900 6868
                            </a>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
}
