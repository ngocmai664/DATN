import React, { useState, useEffect } from 'react';
import { Form, Input, Select, Upload, Button, message, Checkbox, Steps, Divider } from 'antd';
import {
    CheckCircle, Shield, Briefcase, Upload as UploadIcon,
    User, Phone, Mail, MapPin, FileText, Building2, AlertCircle,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../hooks/useStore';
import { requestRegisterProviderForm } from '../config/ProviderRequest';
import Header from '../components/Header';

const { Option } = Select;
const { TextArea } = Input;

const REGIONS = [
    'Hà Nội', 'Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ',
    'Bình Dương', 'Đồng Nai', 'Long An', 'Quảng Ninh', 'Nha Trang',
    'Huế', 'Vũng Tàu', 'Buôn Ma Thuột', 'Đà Lạt', 'Khác',
];

function DocUpload({ label, hint, name, required }) {
    return (
        <Form.Item
            label={<span style={{ fontWeight: 600, color: '#111827' }}>{label}</span>}
            name={name}
            rules={required ? [{ required: true, message: `Vui lòng tải lên ${label}` }] : []}
            valuePropName="fileList"
            getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
            style={{ marginBottom: 24 }}
        >
            <Upload.Dragger
                maxCount={1}
                beforeUpload={() => false}
                accept="image/*,.pdf"
                style={{ borderRadius: 12, borderColor: 'var(--color-primary)', background: 'var(--color-primary-lighter)' }}
            >
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '8px 0' }}>
                    <UploadIcon size={28} style={{ color: 'var(--color-primary)' }} />
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 500, color: 'var(--color-primary)' }}>
                        Nhấn hoặc kéo thả tệp vào đây
                    </p>
                    <p style={{ margin: 0, fontSize: 12, color: 'var(--color-text-muted)' }}>{hint}</p>
                </div>
            </Upload.Dragger>
        </Form.Item>
    );
}

export default function RegisterProvider() {
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const { fetchAuth, dataUser } = useStore();
    const [loading, setLoading] = useState(false);
    const [agreed, setAgreed] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);

    useEffect(() => {
        if (dataUser) {
            form.setFieldsValue({
                name: dataUser.fullName || '',
                email: dataUser.email || '',
                phone: dataUser.phone || '',
                address: dataUser.address || '',
            });
        }
    }, [dataUser, form]);

    // Guard: already provider or pending
    if (dataUser?.isProvider || dataUser?.providerStatus === 'pending') {
        const isPending = dataUser?.providerStatus === 'pending';
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-background)' }}>
                <div style={{ background: 'var(--color-white)', borderRadius: 24, padding: 48, maxWidth: 440, width: '100%', textAlign: 'center', boxShadow: '0 20px 40px rgba(0,0,0,0.06)' }}>
                    {isPending
                        ? <AlertCircle size={64} style={{ color: '#D97706', marginBottom: 16 }} />
                        : <CheckCircle size={64} style={{ color: 'var(--color-primary)', marginBottom: 16 }} />}
                    <h2 style={{ fontSize: 22, fontWeight: 700, color: '#111827', marginBottom: 8 }}>
                        {isPending ? 'Đang chờ xét duyệt' : 'Tài khoản Đối tác'}
                    </h2>
                    <p style={{ color: 'var(--color-text-muted)', marginBottom: 32, fontSize: 14 }}>
                        {isPending
                            ? 'AutoRent đã nhận được đơn đăng ký. Chúng tôi sẽ phản hồi trong 24h làm việc.'
                            : 'Bạn đã có quyền đăng xe và kinh doanh cùng AutoRent.'}
                    </p>
                    <Link to="/"><Button type="primary" size="large" style={{ borderRadius: 12, height: 48, paddingInline: 32, fontWeight: 700 }}>Về Trang Chủ</Button></Link>
                </div>
            </div>
        );
    }

    const STEPS = [
        { title: 'Thông tin', icon: <User size={16} /> },
        { title: 'Giấy tờ', icon: <FileText size={16} /> },
        { title: 'Xác nhận', icon: <CheckCircle size={16} /> },
    ];

    const handleNext = async () => {
        try {
            if (currentStep === 0) await form.validateFields(['name', 'phone', 'email', 'address', 'region']);
            if (currentStep === 1) await form.validateFields(['idCard']);
            setCurrentStep((s) => s + 1);
        } catch { /* validation displayed inline */ }
    };

    const handleSubmit = async () => {
        if (!agreed) return message.warning('Vui lòng đồng ý với điều khoản Đối tác!');
        setLoading(true);
        try {
            const values = form.getFieldsValue(true); // get all values including hidden fields
            const formData = new FormData();
            formData.append('name', values.name ?? '');
            formData.append('phone', values.phone ?? '');
            formData.append('email', values.email ?? '');
            formData.append('address', values.address ?? '');
            formData.append('region', values.region ?? '');
            formData.append('description', values.description ?? '');
            if (values.idCard?.[0]?.originFileObj)
                formData.append('idCard', values.idCard[0].originFileObj);
            if (values.businessLicense?.[0]?.originFileObj)
                formData.append('businessLicense', values.businessLicense[0].originFileObj);

            await requestRegisterProviderForm(formData);
            message.success('Đơn đăng ký đã được gửi thành công!');
            await fetchAuth();
            navigate('/');
        } catch (err) {
            message.error(err.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại!');
        } finally {
            setLoading(false);
        }
    };

    const BENEFITS = [
        { Icon: Briefcase, bg: 'var(--color-primary-light)', color: 'var(--color-primary)', title: 'Quản lý xe linh hoạt', desc: 'Tự chủ thời gian cho thuê, cài đặt khung giờ trống và thu doanh thu trực tiếp mỗi chuyến.' },
        { Icon: Shield, bg: '#FEF3C7', color: '#D97706', title: 'Bảo hiểm Liberty chuẩn Quốc tế', desc: 'Mỗi chuyến đi được bảo đảm vật chất trọn vẹn, không lo tai nạn không lường trước.' },
        { Icon: Building2, bg: '#EDE9FE', color: '#7C3AED', title: 'Hỗ trợ doanh nghiệp 24/7', desc: 'Đội ngũ hỗ trợ chuyên biệt, tư vấn tận tình giúp tối ưu doanh thu và vận hành.' },
    ];

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--color-background)' }}>
            <Header />

            <main style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: '40px 16px' }}>
                <div style={{ maxWidth: 1100, width: '100%', display: 'flex', gap: 40, alignItems: 'flex-start' }}>

                    {/* ── Left pitch ── */}
                    <div style={{ flex: '0 0 340px', display: 'none' }} className="lg-flex-col">
                        {/* visible on lg screens via media query below */}
                    </div>
                    <div className="provider-left-panel" style={{ flexShrink: 0 }}>
                        <div style={{ marginBottom: 8 }}>
                            <span style={{ display: 'inline-block', padding: '4px 12px', borderRadius: 99, background: 'var(--color-primary-light)', color: 'var(--color-primary)', fontSize: 12, fontWeight: 700, marginBottom: 16 }}>
                                TRỞ THÀNH ĐỐI TÁC
                            </span>
                            <h1 style={{ fontSize: 34, fontWeight: 800, color: '#111827', letterSpacing: '-1px', lineHeight: 1.2, marginBottom: 12 }}>
                                Hợp tác cùng AutoRent,<br />
                                <span style={{ color: 'var(--color-primary)' }}>tối đa hoá thu nhập</span>
                            </h1>
                            <p style={{ fontSize: 14, color: 'var(--color-text-muted)', lineHeight: 1.6 }}>
                                Đăng ký trở thành đối tác nhà xe và kinh doanh cùng nền tảng cho thuê xe hàng đầu Việt Nam.
                            </p>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, marginTop: 32 }}>
                            {BENEFITS.map(({ Icon, bg, color, title, desc }) => (
                                <div key={title} style={{ display: 'flex', gap: 16 }}>
                                    <div style={{ width: 48, height: 48, borderRadius: 12, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <Icon size={22} style={{ color }} />
                                    </div>
                                    <div>
                                        <h3 style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 700, color: '#111827' }}>{title}</h3>
                                        <p style={{ margin: 0, fontSize: 13, color: 'var(--color-text-muted)', lineHeight: 1.5 }}>{desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ── Right form card ── */}
                    <div style={{ flex: 1, background: 'var(--color-white)', borderRadius: 24, padding: 40, boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid var(--color-gray-200)' }}>
                        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#111827', marginBottom: 4 }}>Đơn đăng ký Nhà cung cấp</h2>
                        <p style={{ fontSize: 14, color: 'var(--color-text-muted)', marginBottom: 28 }}>Điền đầy đủ thông tin để gửi đơn xét duyệt. Chúng tôi sẽ phản hồi trong 24h.</p>

                        <Steps current={currentStep} items={STEPS} size="small" style={{ marginBottom: 32 }} />

                        <Form form={form} layout="vertical" requiredMark={false}>
                            {/* ── Step 0: Thông tin ── */}
                            <div style={{ display: currentStep === 0 ? 'block' : 'none' }}>
                                <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--color-primary)', marginBottom: 20 }}>
                                    Thông tin cá nhân / Doanh nghiệp
                                </p>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 32px' }}>
                                    <Form.Item label="Tên cá nhân hoặc Công ty" name="name"
                                        rules={[{ required: true, message: 'Vui lòng nhập tên' }]}
                                        style={{ marginBottom: 20 }}>
                                        <Input prefix={<User size={14} style={{ color: 'var(--color-text-muted)' }} />}
                                            placeholder="AutoRent Co., Ltd hoặc Nguyễn Văn A" size="large" style={{ borderRadius: 10 }} />
                                    </Form.Item>
                                    <Form.Item label="Số điện thoại" name="phone"
                                        rules={[{ required: true, message: 'Vui lòng nhập SĐT' }, { pattern: /^[0-9]{9,11}$/, message: 'SĐT không hợp lệ' }]}
                                        style={{ marginBottom: 20 }}>
                                        <Input prefix={<Phone size={14} style={{ color: 'var(--color-text-muted)' }} />}
                                            placeholder="0912 345 678" size="large" style={{ borderRadius: 10 }} />
                                    </Form.Item>
                                    <Form.Item label="Email liên hệ" name="email"
                                        rules={[{ required: true, message: 'Vui lòng nhập email' }, { type: 'email', message: 'Email không hợp lệ' }]}
                                        style={{ marginBottom: 20 }}>
                                        <Input prefix={<Mail size={14} style={{ color: 'var(--color-text-muted)' }} />}
                                            placeholder="contact@company.vn" size="large" style={{ borderRadius: 10 }} />
                                    </Form.Item>
                                    <Form.Item label="Khu vực hoạt động" name="region"
                                        rules={[{ required: true, message: 'Vui lòng chọn khu vực' }]}
                                        style={{ marginBottom: 20 }}>
                                        <Select size="large" placeholder="Chọn tỉnh / thành phố" style={{ borderRadius: 10 }}>
                                            {REGIONS.map((r) => <Option key={r} value={r}>{r}</Option>)}
                                        </Select>
                                    </Form.Item>
                                </div>

                                <Divider style={{ margin: '4px 0 24px' }} />
                                <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--color-primary)', marginBottom: 20 }}>
                                    Địa chỉ hoạt động
                                </p>
                                <Form.Item label="Địa chỉ văn phòng / kho bãi" name="address"
                                    rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}
                                    style={{ marginBottom: 20 }}>
                                    <Input prefix={<MapPin size={14} style={{ color: 'var(--color-text-muted)' }} />}
                                        placeholder="Số 1 Đường Láng, Đống Đa, Hà Nội" size="large" style={{ borderRadius: 10 }} />
                                </Form.Item>
                                <Form.Item label="Giới thiệu / Ghi chú (tùy chọn)" name="description" style={{ marginBottom: 8 }}>
                                    <TextArea rows={3} placeholder="Mô tả ngắn về đội xe, kinh nghiệm hoạt động..." style={{ borderRadius: 10 }} />
                                </Form.Item>
                            </div>

                            {/* ── Step 1: Giấy tờ ── */}
                            <div style={{ display: currentStep === 1 ? 'block' : 'none' }}>
                                <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--color-primary)', marginBottom: 20 }}>
                                    Tải lên giấy tờ xác minh
                                </p>
                                <DocUpload
                                    label="CCCD / CMND (bắt buộc)"
                                    hint="Ảnh chụp rõ mặt trước. Định dạng JPG, PNG hoặc PDF, tối đa 5MB."
                                    name="idCard" required
                                />
                                <DocUpload
                                    label="Giấy phép kinh doanh (tùy chọn)"
                                    hint="Dành cho doanh nghiệp / hộ kinh doanh. Tối đa 5MB."
                                    name="businessLicense" required={false}
                                />
                            </div>

                            {/* ── Step 2: Xác nhận ── */}
                            <div style={{ display: currentStep === 2 ? 'block' : 'none' }}>
                                <div style={{ background: 'var(--color-primary-lighter)', border: '1px solid var(--color-primary-light)', borderRadius: 16, padding: 20, marginBottom: 24 }}>
                                    <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--color-primary)', marginBottom: 16 }}>
                                        Tóm tắt thông tin
                                    </p>
                                    {[
                                        ['Tên', form.getFieldValue('name')],
                                        ['SĐT', form.getFieldValue('phone')],
                                        ['Email', form.getFieldValue('email')],
                                        ['Địa chỉ', form.getFieldValue('address')],
                                        ['Khu vực', form.getFieldValue('region')],
                                        ['CCCD', form.getFieldValue('idCard')?.[0]?.name || '—'],
                                        ['Giấy phép KD', form.getFieldValue('businessLicense')?.[0]?.name || '(Không có)'],
                                    ].map(([label, val]) => (
                                        <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--color-primary-light)', fontSize: 14 }}>
                                            <span style={{ color: 'var(--color-text-muted)' }}>{label}</span>
                                            <span style={{ fontWeight: 600, color: '#111827' }}>{val || '—'}</span>
                                        </div>
                                    ))}
                                </div>
                                <div style={{ marginBottom: 8 }}>
                                    <Checkbox checked={agreed} onChange={(e) => setAgreed(e.target.checked)}>
                                        <span style={{ fontSize: 14, color: '#374151' }}>
                                            Tôi đồng ý với{' '}
                                            <a href="#" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                                                Điều khoản &amp; Chính sách Đối tác Cung cấp
                                            </a>{' '}
                                            của AutoRent.
                                        </span>
                                    </Checkbox>
                                </div>
                            </div>
                        </Form>

                        {/* Navigation */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--color-gray-200)' }}>
                            {currentStep > 0
                                ? <Button onClick={() => setCurrentStep((s) => s - 1)} size="large" style={{ borderRadius: 12 }}>← Quay lại</Button>
                                : <div />
                            }
                            {currentStep < 2
                                ? <Button type="primary" onClick={handleNext} size="large" style={{ borderRadius: 12, fontWeight: 700, height: 48, paddingInline: 32 }}>Tiếp theo →</Button>
                                : <Button type="primary" onClick={handleSubmit} loading={loading} size="large"
                                    style={{ borderRadius: 12, fontWeight: 700, height: 48, paddingInline: 32, boxShadow: '0 8px 20px rgba(22,163,74,0.25)' }}>
                                    GỬI ĐƠN ĐĂNG KÝ
                                </Button>
                            }
                        </div>
                    </div>
                </div>
            </main>

            <style>{`
                .provider-left-panel {
                    display: none;
                    flex-direction: column;
                    width: 340px;
                }
                @media (min-width: 1024px) {
                    .provider-left-panel { display: flex; }
                }
            `}</style>
        </div>
    );
}
