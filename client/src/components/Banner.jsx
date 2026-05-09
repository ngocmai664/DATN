import { Button } from 'antd';
import { ArrowRight, PlayCircle } from 'lucide-react';

const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

export default function Banner() {
    return (
        <section
            style={{
                position: 'relative',
                width: '100%',
                height: 620,
                display: 'flex',
                alignItems: 'center',
                overflow: 'hidden',
            }}
        >
            {/* Background Image */}
            <div style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: "url('https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=2070&auto=format&fit=crop')",
                backgroundSize: 'cover',
                backgroundPosition: 'center',
            }} />

            {/* Dark Overlay */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(100deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0.15) 100%)',
            }} />

            {/* Content */}
            <div style={{
                position: 'relative',
                zIndex: 10,
                width: '100%',
                maxWidth: 1400,
                margin: '0 auto',
                padding: '0 48px',
                color: 'white',
            }}>
                <div style={{ maxWidth: 680 }}>

                    {/* Badge */}
                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        marginBottom: 28,
                        padding: '6px 16px',
                        borderRadius: 999,
                        border: '1px solid rgba(22,163,74,0.4)',
                        backgroundColor: 'rgba(22,163,74,0.15)',
                        color: '#86EFAC',
                        fontSize: 12,
                        fontWeight: 600,
                        letterSpacing: '1.5px',
                        textTransform: 'uppercase',
                    }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#22C55E', display: 'inline-block', boxShadow: '0 0 0 3px rgba(34,197,94,0.3)', flexShrink: 0 }} />
                        Nền tảng thuê xe số 1 Việt Nam
                    </div>

                    {/* Heading */}
                    <h1 style={{
                        fontSize: 64,
                        fontWeight: 900,
                        lineHeight: 1.1,
                        marginBottom: 20,
                        letterSpacing: '-1.5px',
                        color: 'white',
                    }}>
                        Thuê xe cá nhân
                        <br />
                        <span style={{ color: '#FACC15', textShadow: '0 2px 20px rgba(250,204,21,0.3)' }}>
                            Nhanh chóng & Tiện lợi
                        </span>
                    </h1>

                    {/* Description */}
                    <p style={{
                        fontSize: 17,
                        color: 'rgba(255,255,255,0.85)',
                        lineHeight: 1.7,
                        marginBottom: 40,
                        maxWidth: 560,
                        fontWeight: 400,
                    }}>
                        Khám phá hàng ngàn dòng xe đa dạng, từ xe phổ thông đến xe sang trọng.
                        Thủ tục đơn giản, giá minh bạch — giao xe tận nơi trong 30 phút.
                    </p>

                    {/* Buttons */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 52, flexWrap: 'wrap' }}>
                        <Button
                            type="primary"
                            size="large"
                            icon={<ArrowRight size={18} strokeWidth={2.5} />}
                            iconPosition="end"
                            style={{
                                background: 'linear-gradient(135deg, #16A34A 0%, #15803D 100%)',
                                border: 'none',
                                height: 54,
                                paddingLeft: 32,
                                paddingRight: 32,
                                borderRadius: 14,
                                fontWeight: 700,
                                fontSize: 16,
                                boxShadow: '0 8px 28px rgba(22,163,74,0.45)',
                                letterSpacing: '0.2px',
                                color: 'white',
                            }}
                            onClick={() => scrollTo('featured-vehicles')}
                        >
                            Tìm xe ngay
                        </Button>

                        <Button
                            size="large"
                            icon={<PlayCircle size={18} />}
                            style={{
                                height: 54,
                                paddingLeft: 30,
                                paddingRight: 30,
                                borderRadius: 14,
                                fontWeight: 600,
                                fontSize: 16,
                                borderColor: 'rgba(255,255,255,0.35)',
                                color: 'white',
                                background: 'rgba(255,255,255,0.08)',
                                backdropFilter: 'blur(12px)',
                            }}
                            onClick={() => scrollTo('how-it-works')}
                        >
                            Xem hướng dẫn
                        </Button>
                    </div>

                    {/* Stats */}
                    <div style={{
                        display: 'flex',
                        gap: 48,
                        paddingTop: 28,
                        borderTop: '1px solid rgba(255,255,255,0.15)',
                    }}>
                        {[
                            { num: '500+', label: 'Xe sẵn sàng' },
                            { num: '10k+', label: 'Khách hàng' },
                            { num: '24/7', label: 'Hỗ trợ' },
                        ].map(({ num, label }) => (
                            <div key={label}>
                                <div style={{ fontSize: 38, fontWeight: 900, color: '#FACC15', lineHeight: 1, textShadow: '0 2px 12px rgba(250,204,21,0.3)', letterSpacing: '-0.5px' }}>{num}</div>
                                <div style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '2px', marginTop: 5 }}>{label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
