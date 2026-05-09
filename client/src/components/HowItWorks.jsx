import { Search, MousePointerClick, CalendarCheck, Car } from 'lucide-react';

const STEPS = [
    {
        id: 1,
        icon: <Search size={28} style={{ color: '#16A34A' }} strokeWidth={2.5} />,
        title: '1. Tìm kiếm xe',
        desc: 'Chọn địa điểm, thời gian và loại xe bạn muốn thuê qua bộ lọc thông minh.'
    },
    {
        id: 2,
        icon: <MousePointerClick size={28} style={{ color: '#16A34A' }} strokeWidth={2.5} />,
        title: '2. Lựa chọn xe',
        desc: 'Tham khảo thông tin, giá cả và đánh giá từ cộng đồng để chọn chiếc xe ưng ý.'
    },
    {
        id: 3,
        icon: <CalendarCheck size={28} style={{ color: '#16A34A' }} strokeWidth={2.5} />,
        title: '3. Đặt & Thanh toán',
        desc: 'Xác nhận thông tin, thanh toán an toàn và nhận thông báo đặt xe ngay lập tức.'
    },
    {
        id: 4,
        icon: <Car size={28} style={{ color: '#16A34A' }} strokeWidth={2.5} />,
        title: '4. Nhận xe & Đi',
        desc: 'Nhận xe tại điểm hẹn hoặc giao tận nơi. Bắt đầu hành trình tuyệt vời của bạn!'
    }
];

export default function HowItWorks() {
    return (
        <section id="how-it-works" style={{ padding: '80px 24px', backgroundColor: '#FFFFFF' }}>
            <div style={{ maxWidth: 1400, margin: '0 auto' }}>
                
                <div style={{ textAlign: 'center', marginBottom: 60 }}>
                    <h2 style={{ fontSize: 36, fontWeight: 800, color: '#111827', marginBottom: 12, letterSpacing: '-0.5px' }}>
                        Cách thức <span style={{ color: '#16A34A' }}>hoạt động</span>
                    </h2>
                    <p style={{ fontSize: 16, color: '#6B7280', maxWidth: 600, margin: '0 auto' }}>
                        Chỉ với 4 bước đơn giản, bạn đã có thể bắt đầu hành trình của mình với AutoRent.
                    </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 40, position: 'relative' }}>
                    
                    {STEPS.map((step, index) => (
                        <div key={step.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', position: 'relative' }}>
                            {/* Icon Circle */}
                            <div style={{ 
                                width: 80, height: 80, borderRadius: '50%', backgroundColor: '#F0FDF4', 
                                display: 'flex', alignItems: 'center', justifyContent: 'center', 
                                marginBottom: 24, zIndex: 2, border: '4px solid white',
                                boxShadow: '0 4px 20px rgba(22,163,74,0.15)'
                            }}>
                                {step.icon}
                            </div>
                            
                            <h3 style={{ fontSize: 20, fontWeight: 700, color: '#111827', marginBottom: 12 }}>{step.title}</h3>
                            <p style={{ fontSize: 15, color: '#6B7280', lineHeight: 1.6 }}>{step.desc}</p>

                            {/* Optional: Arrow connecting steps on desktop */}
                            {index < STEPS.length - 1 && (
                                <div style={{
                                    display: 'none', // We keep it hidden on mobile by default, and would use media queries or simple responsive logic
                                    position: 'absolute', top: 40, right: -40, width: 80, height: 2,
                                    backgroundImage: 'linear-gradient(to right, #22C55E 50%, transparent 50%)',
                                    backgroundSize: '10px 2px',
                                    zIndex: 1
                                }} className="step-arrow" />
                            )}
                        </div>
                    ))}
                </div>

            </div>
            {/* Minimal media query injection for desktop arrows */}
            <style>{`
                @media (min-width: 1024px) {
                    .step-arrow { display: block !important; }
                }
            `}</style>
        </section>
    );
}
