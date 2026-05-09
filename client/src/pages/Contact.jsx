import { useState } from 'react';
import { Form, Input, Button, message, Select } from 'antd';
import { Mail, Phone, User, MessageSquare, Send, MapPin, Clock, CheckCircle2 } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { apiClient } from '../config/axiosClient';

const SUBJECTS = [
    'Hỗ trợ đặt xe',
    'Báo lỗi hệ thống',
    'Khiếu nại / Phản hồi',
    'Hợp tác kinh doanh',
    'Câu hỏi chung',
    'Khác',
];

function InfoCard({ icon, title, desc }) {
    return (
        <div style={{
            display: 'flex', gap: 14, alignItems: 'flex-start',
            padding: '16px 20px', borderRadius: 14,
            background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(8px)',
        }}>
            <div style={{ color: '#6EE7B7', flexShrink: 0, marginTop: 2 }}>{icon}</div>
            <div>
                <div style={{ fontWeight: 700, color: '#fff', fontSize: 15 }}>{title}</div>
                <div style={{ color: '#A7F3D0', fontSize: 13, marginTop: 3 }}>{desc}</div>
            </div>
        </div>
    );
}

export default function Contact() {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);

    const onFinish = async (values) => {
        try {
            setLoading(true);
            await apiClient.post('/api/contacts', values);
            setDone(true);
            form.resetFields();
        } catch {
            message.error('Gửi tin nhắn thất bại, vui lòng thử lại');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: '#F9FAFB', display: 'flex', flexDirection: 'column' }}>
            <Header isLoggedIn={false} />

            {/* Hero */}
            <div style={{
                background: 'linear-gradient(135deg, #064E3B 0%, #065F46 50%, #047857 100%)',
                padding: '64px 24px',
                textAlign: 'center',
            }}>
                <div style={{
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    width: 64, height: 64, borderRadius: '50%',
                    background: 'rgba(255,255,255,0.15)', marginBottom: 16,
                }}>
                    <MessageSquare size={30} color="#6EE7B7" />
                </div>
                <h1 style={{ fontSize: 36, fontWeight: 900, color: '#fff', margin: '0 0 10px' }}>
                    Liên hệ với chúng tôi
                </h1>
                <p style={{ fontSize: 16, color: '#A7F3D0', maxWidth: 520, margin: '0 auto' }}>
                    Chúng tôi luôn sẵn sàng hỗ trợ bạn. Hãy để lại tin nhắn và chúng tôi sẽ phản hồi trong vòng 24 giờ.
                </p>
            </div>

            {/* Main content */}
            <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 24px', width: '100%', flex: 1 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 40, alignItems: 'start' }}>

                    {/* Left — Info */}
                    <div>
                        <div style={{
                            background: 'linear-gradient(160deg, #064E3B, #065F46)',
                            borderRadius: 24, padding: '32px 28px',
                            display: 'flex', flexDirection: 'column', gap: 16,
                        }}>
                            <h2 style={{ fontWeight: 800, fontSize: 20, color: '#fff', margin: '0 0 8px' }}>
                                Thông tin liên hệ
                            </h2>
                            <InfoCard icon={<Phone size={20} />} title="Hotline" desc="0901 234 567 (8:00 - 22:00)" />
                            <InfoCard icon={<Mail size={20} />} title="Email" desc="support@driveease.vn" />
                            <InfoCard icon={<MapPin size={20} />} title="Địa chỉ" desc="123 Nguyễn Huệ, Quận 1, TP. HCM" />
                            <InfoCard icon={<Clock size={20} />} title="Giờ làm việc" desc="Thứ 2 – Thứ 7: 8:00 – 22:00" />
                        </div>
                    </div>

                    {/* Right — Form */}
                    <div>
                        {done ? (
                            <div style={{
                                textAlign: 'center', padding: '60px 40px',
                                background: '#fff', borderRadius: 24,
                                boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
                            }}>
                                <CheckCircle2 size={56} color="#10B981" style={{ marginBottom: 16 }} />
                                <h2 style={{ fontWeight: 800, fontSize: 22, color: '#111827', marginBottom: 8 }}>
                                    Gửi thành công!
                                </h2>
                                <p style={{ color: '#6B7280', fontSize: 15 }}>
                                    Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi trong vòng <b>24 giờ</b>.
                                </p>
                                <Button type="primary" onClick={() => setDone(false)}
                                    style={{ marginTop: 20, background: '#10B981', border: 'none', borderRadius: 10 }}>
                                    Gửi tin nhắn khác
                                </Button>
                            </div>
                        ) : (
                            <div style={{
                                background: '#fff', borderRadius: 24, padding: '36px 32px',
                                boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
                            }}>
                                <h2 style={{ fontWeight: 800, fontSize: 20, color: '#111827', margin: '0 0 24px' }}>
                                    Gửi tin nhắn cho chúng tôi
                                </h2>
                                <Form form={form} layout="vertical" onFinish={onFinish}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                        <Form.Item name="name" label="Họ và tên"
                                            rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}>
                                            <Input prefix={<User size={14} color="#9CA3AF" />}
                                                placeholder="Nguyễn Văn A" style={{ borderRadius: 10 }} />
                                        </Form.Item>
                                        <Form.Item name="email" label="Email"
                                            rules={[{ required: true, type: 'email', message: 'Email không hợp lệ' }]}>
                                            <Input prefix={<Mail size={14} color="#9CA3AF" />}
                                                placeholder="email@example.com" style={{ borderRadius: 10 }} />
                                        </Form.Item>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                        <Form.Item name="phone" label="Số điện thoại">
                                            <Input prefix={<Phone size={14} color="#9CA3AF" />}
                                                placeholder="0901 234 567" style={{ borderRadius: 10 }} />
                                        </Form.Item>
                                        <Form.Item name="subject" label="Chủ đề"
                                            rules={[{ required: true, message: 'Vui lòng chọn chủ đề' }]}>
                                            <Select placeholder="Chọn chủ đề" style={{ borderRadius: 10 }}>
                                                {SUBJECTS.map(s => (
                                                    <Select.Option key={s} value={s}>{s}</Select.Option>
                                                ))}
                                            </Select>
                                        </Form.Item>
                                    </div>
                                    <Form.Item name="message" label="Nội dung"
                                        rules={[{ required: true, message: 'Vui lòng nhập nội dung' }]}>
                                        <Input.TextArea placeholder="Mô tả chi tiết vấn đề của bạn..."
                                            rows={5} style={{ borderRadius: 10 }} />
                                    </Form.Item>
                                    <Button type="primary" htmlType="submit" loading={loading}
                                        size="large" block icon={<Send size={16} />}
                                        style={{
                                            background: 'linear-gradient(135deg, #10B981, #059669)',
                                            border: 'none', borderRadius: 12, height: 48,
                                            fontWeight: 700, boxShadow: '0 4px 12px rgba(16,185,129,0.4)',
                                        }}>
                                        Gửi tin nhắn
                                    </Button>
                                </Form>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
}
