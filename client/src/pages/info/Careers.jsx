import { Link } from 'react-router-dom';
import { Briefcase, Code, Headphones, Megaphone, ArrowRight } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

const POSITIONS = [
    {
        icon: <Code size={20} />,
        title: 'Lập trình viên Full-Stack',
        dept: 'Kỹ thuật',
        type: 'Toàn thời gian',
        loc: 'TP.HCM / Remote',
        color: '#6366F1',
        bg: '#EEF2FF',
        desc: 'Phát triển và duy trì nền tảng AutoRent với Node.js, React và MongoDB. Làm việc trong môi trường Agile, sprint 2 tuần.',
    },
    {
        icon: <Headphones size={20} />,
        title: 'Nhân viên chăm sóc khách hàng',
        dept: 'Dịch vụ',
        type: 'Toàn thời gian',
        loc: 'TP.HCM',
        color: '#10B981',
        bg: '#ECFDF5',
        desc: 'Hỗ trợ khách hàng qua điện thoại và chat về đặt xe, thanh toán và giải quyết khiếu nại. Ca sáng hoặc ca tối.',
    },
    {
        icon: <Megaphone size={20} />,
        title: 'Chuyên viên Marketing số',
        dept: 'Marketing',
        type: 'Toàn thời gian',
        loc: 'TP.HCM / Hà Nội',
        color: '#F59E0B',
        bg: '#FFFBEB',
        desc: 'Lên kế hoạch và thực thi chiến dịch SEO, SEM, mạng xã hội nhằm tăng trưởng người dùng mới cho nền tảng.',
    },
    {
        icon: <Briefcase size={20} />,
        title: 'Chuyên viên phát triển đối tác',
        dept: 'Kinh doanh',
        type: 'Toàn thời gian',
        loc: 'Toàn quốc',
        color: '#EF4444',
        bg: '#FEF2F2',
        desc: 'Tìm kiếm, ký kết và chăm sóc các nhà cung cấp xe mới trên toàn quốc. Yêu cầu có xe và thường xuyên đi công tác.',
    },
];

export default function Careers() {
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
                        Tuyển dụng
                    </h1>
                    <p style={{ fontSize: 17, color: '#94A3B8', maxWidth: 520, margin: '0 auto' }}>
                        Cùng AutoRent xây dựng tương lai di chuyển thông minh tại Việt Nam. Chúng tôi đang tìm kiếm
                        những người tài năng, nhiệt huyết và sáng tạo.
                    </p>
                </div>

                {/* Positions */}
                <div style={{ maxWidth: 900, margin: '-40px auto 60px', padding: '0 24px' }}>
                    <h2 style={{ fontSize: 22, fontWeight: 800, color: '#111827', marginBottom: 24 }}>
                        Vị trí đang tuyển
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {POSITIONS.map((p, i) => (
                            <div
                                key={i}
                                style={{
                                    background: '#fff',
                                    borderRadius: 20,
                                    padding: '24px 28px',
                                    display: 'flex',
                                    gap: 20,
                                    alignItems: 'flex-start',
                                    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                                }}
                            >
                                <div
                                    style={{
                                        width: 52,
                                        height: 52,
                                        borderRadius: 14,
                                        background: p.bg,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: p.color,
                                        flexShrink: 0,
                                    }}
                                >
                                    {p.icon}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'flex-start',
                                            marginBottom: 8,
                                            flexWrap: 'wrap',
                                            gap: 8,
                                        }}
                                    >
                                        <div style={{ fontSize: 17, fontWeight: 800, color: '#111827' }}>{p.title}</div>
                                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                            <span
                                                style={{
                                                    background: p.bg,
                                                    color: p.color,
                                                    borderRadius: 99,
                                                    padding: '2px 10px',
                                                    fontSize: 11,
                                                    fontWeight: 700,
                                                }}
                                            >
                                                {p.dept}
                                            </span>
                                            <span
                                                style={{
                                                    background: '#F3F4F6',
                                                    color: '#374151',
                                                    borderRadius: 99,
                                                    padding: '2px 10px',
                                                    fontSize: 11,
                                                    fontWeight: 600,
                                                }}
                                            >
                                                {p.type}
                                            </span>
                                            <span
                                                style={{
                                                    background: '#F3F4F6',
                                                    color: '#374151',
                                                    borderRadius: 99,
                                                    padding: '2px 10px',
                                                    fontSize: 11,
                                                    fontWeight: 600,
                                                }}
                                            >
                                                {p.loc}
                                            </span>
                                        </div>
                                    </div>
                                    <div style={{ color: '#6B7280', fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>
                                        {p.desc}
                                    </div>
                                    <a
                                        href="mailto:careers@autorent.vn"
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: 6,
                                            color: p.color,
                                            textDecoration: 'none',
                                            fontWeight: 700,
                                            fontSize: 14,
                                        }}
                                    >
                                        Ứng tuyển ngay <ArrowRight size={14} />
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* CTA */}
                <div style={{ background: '#fff', padding: '60px 24px', textAlign: 'center' }}>
                    <h2 style={{ fontSize: 26, fontWeight: 800, color: '#111827', marginBottom: 12 }}>
                        Không tìm thấy vị trí phù hợp?
                    </h2>
                    <p style={{ color: '#6B7280', marginBottom: 24, fontSize: 15 }}>
                        Gửi CV của bạn cho chúng tôi và chúng tôi sẽ liên hệ khi có cơ hội phù hợp.
                    </p>
                    <a
                        href="mailto:careers@autorent.vn"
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
                        Gửi CV: careers@autorent.vn <ArrowRight size={16} />
                    </a>
                </div>
            </div>
            <Footer />
        </>
    );
}
