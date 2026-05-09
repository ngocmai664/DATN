import { Link } from 'react-router-dom';
import { Lock, Eye, Shield, Server, Trash2 } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

const SECTIONS = [
    {
        icon: <Eye size={22} />,
        title: '1. Thông tin chúng tôi thu thập',
        content:
            'Khi bạn sử dụng AutoRent, chúng tôi có thể thu thập các thông tin như: họ tên, số điện thoại, địa chỉ email, số CMND/CCCD, số bằng lái xe, lịch sử đặt xe và dữ liệu thanh toán (không bao gồm số thẻ đầy đủ). Chúng tôi cũng thu thập dữ liệu kỹ thuật như địa chỉ IP, loại thiết bị và hành vi duyệt web để cải thiện trải nghiệm người dùng.',
    },
    {
        icon: <Server size={22} />,
        title: '2. Cách chúng tôi sử dụng thông tin',
        content:
            'Thông tin được sử dụng để xác minh danh tính, xử lý đặt xe, gửi thông báo về đơn hàng và khuyến mãi (với sự đồng ý của bạn), cải thiện dịch vụ và phòng chống gian lận. Chúng tôi không bán dữ liệu cá nhân cho bên thứ ba.',
    },
    {
        icon: <Lock size={22} />,
        title: '3. Bảo mật dữ liệu',
        content:
            'Chúng tôi sử dụng mã hóa SSL/TLS cho mọi giao dịch, lưu trữ mật khẩu dưới dạng hash một chiều và thực hiện kiểm tra bảo mật định kỳ. Chỉ nhân viên có thẩm quyền mới được truy cập vào dữ liệu khách hàng.',
    },
    {
        icon: <Shield size={22} />,
        title: '4. Chia sẻ thông tin',
        content:
            'Chúng tôi chỉ chia sẻ thông tin cần thiết với: nhà cung cấp xe (tên, SĐT, thông tin đặt xe), đối tác thanh toán (VNPay, ngân hàng) và cơ quan nhà nước khi có yêu cầu pháp lý. Mọi bên thứ ba đều phải cam kết bảo mật dữ liệu theo tiêu chuẩn của chúng tôi.',
    },
    {
        icon: <Trash2 size={22} />,
        title: '5. Quyền của bạn',
        content:
            'Bạn có quyền: truy cập và chỉnh sửa thông tin cá nhân, yêu cầu xóa tài khoản và dữ liệu liên quan, rút lại sự đồng ý nhận thông báo tiếp thị bất cứ lúc nào, và khiếu nại khi cho rằng quyền riêng tư bị xâm phạm. Liên hệ privacy@autorent.vn để thực hiện các yêu cầu trên.',
    },
];

export default function Privacy() {
    return (
        <>
            <Header isLoggedIn={false} />
            <div style={{ minHeight: '100vh', background: '#F8FAFC' }}>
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
                            background: 'rgba(22,163,74,0.15)',
                            marginBottom: 20,
                        }}
                    >
                        <Lock size={28} color="#4ADE80" />
                    </div>
                    <h1 style={{ fontSize: 40, fontWeight: 900, margin: '0 0 16px', letterSpacing: '-0.5px' }}>
                        Chính sách bảo mật
                    </h1>
                    <p style={{ fontSize: 15, color: '#94A3B8' }}>Cập nhật lần cuối: 01/01/2026</p>
                </div>

                <div style={{ maxWidth: 820, margin: '-40px auto 80px', padding: '0 24px' }}>
                    <div
                        style={{
                            background: '#fff',
                            borderRadius: 20,
                            padding: '16px 28px 28px',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.07)',
                        }}
                    >
                        <p
                            style={{
                                color: '#6B7280',
                                lineHeight: 1.8,
                                fontSize: 14,
                                padding: '20px 0 12px',
                                borderBottom: '1px solid #F3F4F6',
                                marginBottom: 28,
                            }}
                        >
                            AutoRent cam kết bảo vệ quyền riêng tư của người dùng. Chính sách này mô tả cách chúng tôi
                            thu thập, sử dụng và bảo vệ thông tin cá nhân của bạn khi sử dụng nền tảng AutoRent.
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
                            {SECTIONS.map((s, i) => (
                                <div key={i}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                                        <div style={{ color: '#16A34A' }}>{s.icon}</div>
                                        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#111827' }}>
                                            {s.title}
                                        </h3>
                                    </div>
                                    <p style={{ margin: 0, color: '#374151', fontSize: 14, lineHeight: 1.8 }}>
                                        {s.content}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <div
                            style={{
                                marginTop: 36,
                                padding: '20px 24px',
                                background: '#F0FDF4',
                                borderRadius: 14,
                                border: '1px solid #BBF7D0',
                            }}
                        >
                            <div style={{ fontWeight: 700, color: '#15803D', marginBottom: 6 }}>Liên hệ bảo mật</div>
                            <div style={{ color: '#166534', fontSize: 14 }}>
                                Nếu bạn có câu hỏi về chính sách này, vui lòng liên hệ:{' '}
                                <strong>privacy@autorent.vn</strong> hoặc gọi <strong>1900 6868</strong>.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
}
