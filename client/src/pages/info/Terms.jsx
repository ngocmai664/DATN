import { FileText } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

const SECTIONS = [
    {
        title: '1. Điều kiện sử dụng dịch vụ',
        content:
            'Để sử dụng AutoRent, bạn phải từ đủ 21 tuổi trở lên, có bằng lái xe hợp lệ và không vi phạm bất kỳ điều khoản nào được nêu trong tài liệu này. Bằng cách đăng ký tài khoản, bạn đồng ý bị ràng buộc bởi toàn bộ các điều khoản hiện hành.',
    },
    {
        title: '2. Quy định đặt xe & thanh toán',
        content:
            'Đặt xe yêu cầu đặt cọc 30% giá trị thuê. Phần còn lại 70% được thanh toán khi nhận xe hoặc theo thỏa thuận với nhà cung cấp. Mọi thay đổi về ngày giờ cần được thông báo trước ít nhất 24 giờ.',
    },
    {
        title: '3. Trách nhiệm của người thuê',
        content:
            'Người thuê xe chịu hoàn toàn trách nhiệm với xe trong suốt thời gian thuê, bao gồm: tuân thủ luật giao thông, không sử dụng xe vào mục đích phi pháp, không cho người khác thuê lại, và trả xe đúng hạn trong tình trạng ban đầu.',
    },
    {
        title: '4. Chính sách hủy và hoàn tiền',
        content:
            'Hủy trước 24 giờ: Hoàn 100% tiền cọc. Hủy trong vòng 24 giờ: Không hoàn tiền cọc. Nhà cung cấp hủy: Hoàn 100% tiền cọc và kèm theo voucher bồi thường 10% giá trị đơn thuê cho lần tiếp theo.',
    },
    {
        title: '5. Giới hạn trách nhiệm của AutoRent',
        content:
            'AutoRent là nền tảng kết nối, không trực tiếp sở hữu xe. Chúng tôi không chịu trách nhiệm về sự cố kỹ thuật của xe trong quá trình thuê nếu xe đã được kiểm định đạt chuẩn trước khi bàn giao. Tuy nhiên, chúng tôi sẽ hỗ trợ giải quyết tranh chấp một cách công bằng.',
    },
    {
        title: '6. Quyền sở hữu trí tuệ',
        content:
            'Toàn bộ nội dung trên AutoRent (giao diện, logo, văn bản, dữ liệu) là tài sản trí tuệ của AutoRent và được bảo vệ theo luật pháp Việt Nam. Nghiêm cấm sao chép, phân phối hoặc sử dụng thương mại mà không có sự cho phép bằng văn bản.',
    },
    {
        title: '7. Luật áp dụng & Giải quyết tranh chấp',
        content:
            'Các điều khoản này được điều chỉnh bởi pháp luật Việt Nam. Mọi tranh chấp sẽ được giải quyết thông qua Tòa án nhân dân có thẩm quyền tại TP. Hồ Chí Minh, sau khi các bên đã nỗ lực hòa giải trong vòng 30 ngày.',
    },
];

export default function Terms() {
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
                        <FileText size={28} color="#4ADE80" />
                    </div>
                    <h1 style={{ fontSize: 40, fontWeight: 900, margin: '0 0 16px' }}>Điều khoản sử dụng</h1>
                    <p style={{ fontSize: 15, color: '#94A3B8' }}>Cập nhật lần cuối: 01/01/2026</p>
                </div>

                <div style={{ maxWidth: 820, margin: '-40px auto 80px', padding: '0 24px' }}>
                    <div
                        style={{
                            background: '#fff',
                            borderRadius: 20,
                            padding: '16px 28px 32px',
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
                            Vui lòng đọc kỹ các điều khoản và điều kiện dưới đây trước khi sử dụng dịch vụ của AutoRent.
                            Việc tiếp tục sử dụng dịch vụ đồng nghĩa với việc bạn chấp nhận toàn bộ các điều khoản này.
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
                            {SECTIONS.map((s, i) => (
                                <div key={i}>
                                    <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 800, color: '#111827' }}>
                                        {s.title}
                                    </h3>
                                    <p style={{ margin: 0, color: '#374151', fontSize: 14, lineHeight: 1.8 }}>
                                        {s.content}
                                    </p>
                                    {i < SECTIONS.length - 1 && (
                                        <div style={{ height: 1, background: '#F3F4F6', marginTop: 28 }} />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
}
