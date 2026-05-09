import { Car, Mail, Phone, MapPin, Facebook, Instagram, Twitter, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const linkStyle = {
    color: '#94A3B8',
    textDecoration: 'none',
    transition: 'all 0.2s ease',
    fontSize: 14,
    display: 'flex',
    alignItems: 'center',
    gap: 6,
};
const hoverOn = (e) => {
    e.currentTarget.style.color = '#16A34A';
    e.currentTarget.style.transform = 'translateX(5px)';
};
const hoverOff = (e) => {
    e.currentTarget.style.color = '#94A3B8';
    e.currentTarget.style.transform = 'translateX(0)';
};
const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

export default function Footer() {
    return (
        <footer
            style={{
                backgroundColor: '#0F172A',
                color: '#CBD5E1',
                padding: '80px 24px 30px 24px',
                borderTop: '4px solid #16A34A',
            }}
        >
            <div style={{ maxWidth: 1200, margin: '0 auto' }}>
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                        gap: 40,
                        marginBottom: 60,
                    }}
                >
                    {/* Khối Brands & Intro */}
                    <div style={{ paddingRight: 20 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                            <div
                                style={{
                                    width: 44,
                                    height: 44,
                                    borderRadius: 12,
                                    background: 'linear-gradient(135deg, #16A34A, #15803D)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'white',
                                    boxShadow: '0 4px 12px rgba(22, 163, 74, 0.3)',
                                }}
                            >
                                <Car size={24} strokeWidth={2.5} />
                            </div>
                            <span style={{ fontSize: 26, fontWeight: 900, color: 'white', letterSpacing: '-0.5px' }}>
                                AutoRent
                            </span>
                        </div>
                        <p style={{ lineHeight: 1.7, marginBottom: 28, fontSize: 14, color: '#94A3B8' }}>
                            Nền tảng cho thuê xe tự lái và có tài xế uy tín, chất lượng hàng đầu Việt Nam. Cam kết dịch
                            vụ an toàn, thủ tục nhanh chóng, giá cả minh bạch.
                        </p>
                        <div style={{ display: 'flex', gap: 16 }}>
                            {[Facebook, Instagram, Twitter].map((Icon, idx) => (
                                <a
                                    key={idx}
                                    href="#"
                                    style={{
                                        width: 36,
                                        height: 36,
                                        borderRadius: '50%',
                                        background: '#1E293B',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#94A3B8',
                                        transition: 'all 0.3s',
                                        textDecoration: 'none',
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.background = '#16A34A';
                                        e.currentTarget.style.color = '#FFF';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.background = '#1E293B';
                                        e.currentTarget.style.color = '#94A3B8';
                                    }}
                                >
                                    <Icon size={18} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Liên kết: Khám phá */}
                    <div style={{ paddingTop: 8 }}>
                        <h4
                            style={{
                                color: 'white',
                                fontSize: 16,
                                fontWeight: 700,
                                marginBottom: 24,
                                letterSpacing: '0.5px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                            }}
                        >
                            <span style={{ width: 6, height: 18, background: '#16A34A', borderRadius: 4 }}></span> Khám
                            phá
                        </h4>
                        <ul
                            style={{
                                listStyle: 'none',
                                padding: 0,
                                margin: 0,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 14,
                            }}
                        >
                            {[
                                { label: 'Về chúng tôi', to: '/about' },
                                { label: 'Hướng dẫn đặt xe', to: '/guide' },
                                { label: 'Tuyển dụng', to: '/careers' },
                                { label: 'Hợp tác nhà xe', to: '/partnership' },
                            ].map((item, idx) => (
                                <li key={idx}>
                                    <Link to={item.to} style={linkStyle} onClick={scrollTop} onMouseEnter={hoverOn} onMouseLeave={hoverOff}>
                                        <ChevronRight size={14} /> {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Liên kết: Hỗ trợ tiện ích */}
                    <div style={{ paddingTop: 8 }}>
                        <h4
                            style={{
                                color: 'white',
                                fontSize: 16,
                                fontWeight: 700,
                                marginBottom: 24,
                                letterSpacing: '0.5px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                            }}
                        >
                            <span style={{ width: 6, height: 18, background: '#16A34A', borderRadius: 4 }}></span> Hỗ
                            trợ tiện ích
                        </h4>
                        <ul
                            style={{
                                listStyle: 'none',
                                padding: 0,
                                margin: 0,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 14,
                            }}
                        >
                            {[
                                { label: 'Liên hệ & Hỗ trợ', to: '/contact' },
                                { label: 'Chính sách bảo mật', to: '/privacy' },
                                { label: 'Điều khoản sử dụng', to: '/terms' },
                                { label: 'Giải quyết khiếu nại', to: '/complaints' },
                            ].map((item, idx) => (
                                <li key={idx}>
                                    <Link to={item.to} style={linkStyle} onClick={scrollTop} onMouseEnter={hoverOn} onMouseLeave={hoverOff}>
                                        <ChevronRight size={14} /> {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Thông tin liên hệ */}
                    <div style={{ paddingTop: 8 }}>
                        <h4
                            style={{
                                color: 'white',
                                fontSize: 16,
                                fontWeight: 700,
                                marginBottom: 24,
                                letterSpacing: '0.5px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                            }}
                        >
                            <span style={{ width: 6, height: 18, background: '#16A34A', borderRadius: 4 }}></span> Thông
                            tin liên hệ
                        </h4>
                        <ul
                            style={{
                                listStyle: 'none',
                                padding: 0,
                                margin: 0,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 20,
                            }}
                        >
                            <li style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                                <div
                                    style={{
                                        width: 36,
                                        height: 36,
                                        borderRadius: 10,
                                        background: '#1E293B',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#16A34A',
                                        flexShrink: 0,
                                    }}
                                >
                                    <MapPin size={16} />
                                </div>
                                <span style={{ color: '#94A3B8', lineHeight: 1.6, fontSize: 14, marginTop: 4 }}>
                                    123 Đường D1, Vinhome Tân Cảng, Bình Thạnh, TP.HCM
                                </span>
                            </li>
                            <li style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <div
                                    style={{
                                        width: 36,
                                        height: 36,
                                        borderRadius: 10,
                                        background: '#1E293B',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#16A34A',
                                        flexShrink: 0,
                                    }}
                                >
                                    <Phone size={16} />
                                </div>
                                <span style={{ color: '#E2E8F0', fontSize: 16, fontWeight: 700 }}>1900 6868</span>
                            </li>
                            <li style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <div
                                    style={{
                                        width: 36,
                                        height: 36,
                                        borderRadius: 10,
                                        background: '#1E293B',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#16A34A',
                                        flexShrink: 0,
                                    }}
                                >
                                    <Mail size={16} />
                                </div>
                                <span style={{ color: '#94A3B8', fontSize: 14 }}>support@autorent.vn</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Line */}
                <div
                    style={{
                        borderTop: '1px solid #1E293B',
                        paddingTop: 28,
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 16,
                    }}
                >
                    <p style={{ margin: 0, fontSize: 14, color: '#64748B' }}>
                        © 2026 AutoRent. Vận hành và phát triển bởi Đội Ngũ T3.
                    </p>
                    <div style={{ display: 'flex', gap: 24, color: '#64748B', fontSize: 13, fontWeight: 500 }}>
                        <span
                            style={{ cursor: 'pointer', transition: 'color 0.2s' }}
                            onMouseEnter={(e) => (e.currentTarget.style.color = '#FFF')}
                            onMouseLeave={(e) => (e.currentTarget.style.color = '#64748B')}
                        >
                            Tiếng Việt / VNĐ
                        </span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
