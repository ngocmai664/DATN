import { Link } from 'react-router-dom';
import { Car, Shield, Users, Award, ArrowRight, MapPin, Star } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

const STATS = [
    { value: '10.000+', label: 'Khách hàng tin dùng', icon: <Users size={22} /> },
    { value: '500+', label: 'Xe đa dạng toàn quốc', icon: <Car size={22} /> },
    { value: '99%', label: 'Tỷ lệ hài lòng', icon: <Star size={22} /> },
    { value: '63', label: 'Tỉnh thành phủ sóng', icon: <MapPin size={22} /> },
];

const VALUES = [
    {
        icon: <Shield size={28} />,
        title: 'An toàn & Uy tín',
        desc: 'Tất cả xe đều được kiểm định kỹ thuật định kỳ và có bảo hiểm toàn diện. Chúng tôi không bao giờ đánh đổi sự an toàn của khách hàng.',
    },
    {
        icon: <Award size={28} />,
        title: 'Chất lượng dịch vụ',
        desc: 'Đội ngũ hỗ trợ 24/7, quy trình đặt xe nhanh gọn và minh bạch. Bạn luôn biết mình đang trả tiền cho điều gì.',
    },
    {
        icon: <Users size={28} />,
        title: 'Cộng đồng đối tác',
        desc: 'Hàng trăm nhà cung cấp xe uy tín trên khắp Việt Nam đã tin tưởng đồng hành cùng AutoRent để mang lại giá trị tốt nhất cho khách hàng.',
    },
];

export default function About() {
    return (
        <>
            <Header isLoggedIn={false} />
            <div style={{ minHeight: '100vh', background: '#F8FAFC' }}>
                {/* Hero */}
                <div
                    style={{
                        background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
                        color: '#fff',
                        padding: '80px 24px 100px',
                    }}
                >
                    <div style={{ maxWidth: 760, margin: '0 auto', textAlign: 'center' }}>
                        <div
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 10,
                                background: 'rgba(22,163,74,0.15)',
                                border: '1px solid rgba(22,163,74,0.4)',
                                borderRadius: 99,
                                padding: '6px 18px',
                                marginBottom: 24,
                                fontSize: 13,
                                fontWeight: 700,
                                color: '#4ADE80',
                            }}
                        >
                            <Car size={14} /> AutoRent — Nền tảng thuê xe hàng đầu Việt Nam
                        </div>
                        <h1
                            style={{
                                fontSize: 48,
                                fontWeight: 900,
                                margin: '0 0 20px',
                                lineHeight: 1.1,
                                letterSpacing: '-1px',
                            }}
                        >
                            Hành trình của bạn,
                            <br />
                            <span style={{ color: '#4ADE80' }}>Niềm vui của chúng tôi</span>
                        </h1>
                        <p style={{ fontSize: 18, color: '#94A3B8', lineHeight: 1.7, marginBottom: 36 }}>
                            AutoRent được thành lập với sứ mệnh đơn giản hoá trải nghiệm thuê xe — giúp mọi người di
                            chuyển dễ dàng, an toàn và tiết kiệm hơn trên khắp Việt Nam.
                        </p>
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
                            Khám phá xe ngay <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>

                {/* Stats */}
                <div style={{ maxWidth: 1100, margin: '-50px auto 60px', padding: '0 24px' }}>
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                            gap: 16,
                        }}
                    >
                        {STATS.map((s) => (
                            <div
                                key={s.label}
                                style={{
                                    background: '#fff',
                                    borderRadius: 20,
                                    padding: '28px 24px',
                                    textAlign: 'center',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.07)',
                                }}
                            >
                                <div style={{ color: '#16A34A', marginBottom: 12 }}>{s.icon}</div>
                                <div style={{ fontSize: 32, fontWeight: 900, color: '#111827' }}>{s.value}</div>
                                <div style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>{s.label}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Values */}
                <div style={{ maxWidth: 1100, margin: '0 auto 80px', padding: '0 24px' }}>
                    <h2
                        style={{
                            textAlign: 'center',
                            fontSize: 32,
                            fontWeight: 800,
                            color: '#111827',
                            marginBottom: 48,
                        }}
                    >
                        Giá trị cốt lõi
                    </h2>
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                            gap: 24,
                        }}
                    >
                        {VALUES.map((v) => (
                            <div
                                key={v.title}
                                style={{
                                    background: '#fff',
                                    borderRadius: 20,
                                    padding: '32px 28px',
                                    boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
                                }}
                            >
                                <div
                                    style={{
                                        width: 56,
                                        height: 56,
                                        background: '#DCFCE7',
                                        borderRadius: 16,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#16A34A',
                                        marginBottom: 20,
                                    }}
                                >
                                    {v.icon}
                                </div>
                                <div style={{ fontSize: 18, fontWeight: 800, color: '#111827', marginBottom: 10 }}>
                                    {v.title}
                                </div>
                                <div style={{ fontSize: 14, color: '#6B7280', lineHeight: 1.7 }}>{v.desc}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Story */}
                <div style={{ background: '#fff', padding: '80px 24px' }}>
                    <div style={{ maxWidth: 760, margin: '0 auto' }}>
                        <h2 style={{ fontSize: 30, fontWeight: 800, color: '#111827', marginBottom: 24 }}>
                            Câu chuyện của chúng tôi
                        </h2>
                        <div
                            style={{
                                fontSize: 15,
                                color: '#374151',
                                lineHeight: 1.8,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 16,
                            }}
                        >
                            <p>
                                AutoRent được thành lập năm 2022 bởi một nhóm những người đam mê công nghệ và du lịch,
                                xuất phát từ nỗi trăn trở khi việc thuê xe ở Việt Nam vẫn còn phức tạp, khó kiểm soát và
                                thiếu minh bạch.
                            </p>
                            <p>
                                Chúng tôi xây dựng một nền tảng nơi người thuê xe có thể duyệt, so sánh và đặt xe an
                                toàn chỉ trong vài phút — và nơi các nhà cung cấp xe nhỏ lẻ có thể tiếp cận hàng nghìn
                                khách hàng mỗi ngày mà không tốn chi phí marketing lớn.
                            </p>
                            <p>
                                Ngày nay, AutoRent tự hào phục vụ hơn 10.000 khách hàng với mạng lưới đối tác phủ rộng
                                63 tỉnh thành trên toàn quốc, từ các thành phố lớn như Hà Nội, TP.HCM đến các điểm du
                                lịch như Đà Lạt, Hội An, Phú Quốc.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
}
