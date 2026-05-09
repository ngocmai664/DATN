import { ShieldCheck, Headset, Banknote, CalendarSync } from 'lucide-react';

const FEATURES = [
    {
        id: 1,
        icon: <ShieldCheck size={36} style={{ color: '#16A34A' }} strokeWidth={2} />,
        title: 'Bảo hiểm 100%',
        desc: 'Chuyến đi an toàn tuyệt đối với gói bảo hiểm vật chất và tai nạn toàn diện cho mọi khách thuê.'
    },
    {
        id: 2,
        icon: <Headset size={36} style={{ color: '#16A34A' }} strokeWidth={2} />,
        title: 'Hỗ trợ 24/7',
        desc: 'Đội ngũ chuyên viên AutoRent luôn sẵn sàng đồng hành và giải quyết sự cố trên mọi nẻo đường.'
    },
    {
        id: 3,
        icon: <Banknote size={36} style={{ color: '#16A34A' }} strokeWidth={2} />,
        title: 'Giá cả cạnh tranh',
        desc: 'Cam kết mức giá tốt nhất thị trường, công khai minh bạch, không phát sinh phụ phí ẩn.'
    },
    {
        id: 4,
        icon: <CalendarSync size={36} style={{ color: '#16A34A' }} strokeWidth={2} />,
        title: 'Hủy chuyến linh hoạt',
        desc: 'Miễn phí hủy chuyến trước 24h, thủ tục hoàn tiền nhanh chóng và hoàn toàn tự động trực tuyến.'
    }
];

export default function WhyChooseUs() {
    return (
        <section style={{ padding: '80px 24px', backgroundColor: '#F0FDF4' }}>
            <div style={{ maxWidth: 1400, margin: '0 auto' }}>
                
                <div style={{ textAlign: 'center', marginBottom: 60 }}>
                    <h2 style={{ fontSize: 36, fontWeight: 800, color: '#111827', marginBottom: 12, letterSpacing: '-0.5px' }}>
                        Tại sao chọn <span style={{ color: '#16A34A' }}>AutoRent?</span>
                    </h2>
                    <p style={{ fontSize: 16, color: '#6B7280', maxWidth: 600, margin: '0 auto' }}>
                        Hàng ngàn khách hàng tin tưởng và đồng hành cùng chúng tôi mỗi ngày vì những giá trị cốt lõi.
                    </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 32 }}>
                    
                    {FEATURES.map((feat) => (
                        <div key={feat.id} style={{ 
                            backgroundColor: 'white', padding: 32, borderRadius: 24, 
                            border: '1px solid #DCFCE7', boxShadow: '0 10px 30px rgba(22,163,74,0.05)',
                            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                            cursor: 'default'
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 20px 40px rgba(22,163,74,0.12)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 10px 30px rgba(22,163,74,0.05)'; }}>
                            
                            <div style={{ 
                                width: 72, height: 72, borderRadius: 16, backgroundColor: '#DCFCE7', 
                                display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 
                            }}>
                                {feat.icon}
                            </div>
                            
                            <h3 style={{ fontSize: 20, fontWeight: 700, color: '#111827', marginBottom: 12 }}>{feat.title}</h3>
                            <p style={{ fontSize: 15, color: '#6B7280', lineHeight: 1.6 }}>{feat.desc}</p>
                            
                        </div>
                    ))}
                </div>

            </div>
        </section>
    );
}
