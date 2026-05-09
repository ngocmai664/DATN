import { useState } from 'react';
import { Card, Button, Upload, message, Typography, Space, Alert, Progress } from 'antd';
import {
    CloudUploadOutlined,
    CheckCircleFilled,
    ClockCircleFilled,
    CloseCircleFilled,
    ExclamationCircleFilled,
    FileImageOutlined,
} from '@ant-design/icons';
import { requestUploadKyc, requestAuth } from '../../config/UserRequest.jsx';
import { useStore } from '../../hooks/useStore';

const { Title, Text } = Typography;

/* ─────────────────────────────────────────────────────────────────────── */
/*  Single upload card component                                           */
/* ─────────────────────────────────────────────────────────────────────── */
function DocUploadCard({ title, fieldName, value, onChange, disabled, preview }) {
    const [previewUrl, setPreviewUrl] = useState(preview || null);

    const beforeUpload = (file) => {
        const isImage = file.type.startsWith('image/');
        if (!isImage) {
            message.error('Chỉ được tải lên file ảnh!');
            return Upload.LIST_IGNORE;
        }
        const isLt5M = file.size / 1024 / 1024 < 5;
        if (!isLt5M) {
            message.error('Ảnh phải nhỏ hơn 5MB!');
            return Upload.LIST_IGNORE;
        }

        // Show local preview
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
        onChange(file);
        return false; // prevent auto-upload
    };

    const isEmpty = !previewUrl;

    return (
        <div
            style={{
                borderRadius: 16,
                border: `2px dashed ${isEmpty && !disabled ? '#D1D5DB' : previewUrl ? '#10B981' : '#D1D5DB'}`,
                overflow: 'hidden',
                transition: 'all 0.2s',
                background: disabled && !previewUrl ? '#F9FAFB' : '#fff',
            }}
        >
            {/* Header */}
            <div
                style={{
                    padding: '12px 16px',
                    background: previewUrl ? 'linear-gradient(135deg, #ECFDF5, #D1FAE5)' : '#F9FAFB',
                    borderBottom: '1px solid #F3F4F6',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                }}
            >
                <FileImageOutlined style={{ color: previewUrl ? '#10B981' : '#9CA3AF', fontSize: 16 }} />
                <Text strong style={{ fontSize: 13, color: previewUrl ? '#065F46' : '#374151' }}>{title}</Text>
                {previewUrl && (
                    <CheckCircleFilled style={{ marginLeft: 'auto', color: '#10B981', fontSize: 16 }} />
                )}
            </div>

            {/* Content */}
            <Upload
                accept="image/*"
                showUploadList={false}
                beforeUpload={beforeUpload}
                disabled={disabled}
            >
                {previewUrl ? (
                    <div style={{ position: 'relative', cursor: disabled ? 'default' : 'pointer' }}>
                        <img
                            src={previewUrl}
                            alt={title}
                            style={{
                                width: '100%',
                                height: 160,
                                objectFit: 'cover',
                                display: 'block',
                            }}
                        />
                        {!disabled && (
                            <div
                                style={{
                                    position: 'absolute',
                                    inset: 0,
                                    background: 'rgba(0,0,0,0)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    transition: 'background 0.2s',
                                    color: 'white',
                                    fontWeight: 600,
                                    fontSize: 13,
                                    opacity: 0,
                                }}
                                className="upload-overlay"
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = 'rgba(0,0,0,0.45)';
                                    e.currentTarget.style.opacity = '1';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = 'rgba(0,0,0,0)';
                                    e.currentTarget.style.opacity = '0';
                                }}
                            >
                                <CloudUploadOutlined style={{ marginRight: 6 }} /> Đổi ảnh
                            </div>
                        )}
                    </div>
                ) : (
                    <div
                        style={{
                            height: 160,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 8,
                            cursor: disabled ? 'not-allowed' : 'pointer',
                            padding: 16,
                        }}
                    >
                        <CloudUploadOutlined style={{ fontSize: 32, color: '#9CA3AF' }} />
                        <Text style={{ color: '#6B7280', fontSize: 13, textAlign: 'center' }}>
                            {disabled ? 'Không có ảnh' : 'Nhấp hoặc kéo ảnh vào đây'}
                        </Text>
                        {!disabled && (
                            <Text style={{ color: '#9CA3AF', fontSize: 11 }}>JPG, PNG, WEBP (tối đa 5MB)</Text>
                        )}
                    </div>
                )}
            </Upload>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────────────── */
/*  Status Alert                                                           */
/* ─────────────────────────────────────────────────────────────────────── */
function KycStatusBanner({ status, note }) {
    const configs = {
        approved: {
            icon: <CheckCircleFilled style={{ fontSize: 20, color: '#10B981' }} />,
            title: 'Tài khoản đã được xác thực',
            desc: 'Giấy tờ của bạn đã được kiểm duyệt hợp lệ. Bạn có thể thuê xe và đăng ký làm Đối tác.',
            bg: 'linear-gradient(135deg, #ECFDF5, #D1FAE5)',
            border: '#6EE7B7',
            titleColor: '#065F46',
        },
        pending: {
            icon: <ClockCircleFilled style={{ fontSize: 20, color: '#F59E0B' }} />,
            title: 'Đang chờ duyệt',
            desc: 'Hệ thống đang kiểm tra giấy tờ của bạn. Thường mất 1–2 ngày làm việc.',
            bg: 'linear-gradient(135deg, #FFFBEB, #FEF3C7)',
            border: '#FCD34D',
            titleColor: '#92400E',
        },
        rejected: {
            icon: <CloseCircleFilled style={{ fontSize: 20, color: '#EF4444' }} />,
            title: 'Xác thực thất bại',
            desc: `Lý do: ${note || 'Giấy tờ không hợp lệ'}. Vui lòng tải lại ảnh rõ nét hơn và gửi lại.`,
            bg: 'linear-gradient(135deg, #FEF2F2, #FEE2E2)',
            border: '#FCA5A5',
            titleColor: '#991B1B',
        },
        none: {
            icon: <ExclamationCircleFilled style={{ fontSize: 20, color: '#6B7280' }} />,
            title: 'Chưa xác thực danh tính',
            desc: 'Hoàn thành xác thực để tăng độ tin cậy và mở khoá đầy đủ tính năng của hệ thống.',
            bg: 'linear-gradient(135deg, #F9FAFB, #F3F4F6)',
            border: '#E5E7EB',
            titleColor: '#374151',
        },
    };

    const c = configs[status] || configs.none;

    return (
        <div
            style={{
                background: c.bg,
                border: `1px solid ${c.border}`,
                borderRadius: 16,
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
                marginBottom: 24,
            }}
        >
            {c.icon}
            <div>
                <div style={{ fontWeight: 700, color: c.titleColor, marginBottom: 4 }}>{c.title}</div>
                <div style={{ color: '#4B5563', fontSize: 13, lineHeight: 1.6 }}>{c.desc}</div>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────────────── */
/*  Main Component                                                         */
/* ─────────────────────────────────────────────────────────────────────── */
export default function ProfileKYC() {
    const { dataUser, setDataUser } = useStore();
    const [loading, setLoading] = useState(false);

    const [idCardFront, setIdCardFront] = useState(null);
    const [idCardBack, setIdCardBack] = useState(null);
    const [drivingLicense, setDrivingLicense] = useState(null);

    const status = dataUser?.kycStatus || 'none';
    const isLocked = status === 'pending' || status === 'approved';

    const filledCount = [idCardFront, idCardBack, drivingLicense].filter(Boolean).length;

    const handleSubmit = async () => {
        if (!idCardFront || !idCardBack || !drivingLicense) {
            return message.warning(`Bạn mới tải lên ${filledCount}/3 ảnh. Vui lòng tải đủ 3 ảnh.`);
        }

        const formData = new FormData();
        formData.append('idCardFront', idCardFront);
        formData.append('idCardBack', idCardBack);
        formData.append('drivingLicense', drivingLicense);

        try {
            setLoading(true);
            await requestUploadKyc(formData);
            message.success('Đã gửi yêu cầu xác thực danh tính!');
            const userRes = await requestAuth();
            if (userRes.metadata) setDataUser(userRes.metadata);
        } catch (error) {
            message.error(error.response?.data?.message || 'Có lỗi xảy ra khi tải lên');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Space direction="vertical" size={0} style={{ width: '100%' }}>
            {/* Page header */}
            <div style={{ marginBottom: 24 }}>
                <Title level={4} style={{ margin: 0 }}>Xác thực danh tính (KYC)</Title>
                <Text type="secondary" style={{ fontSize: 14 }}>
                    Tải lên ảnh CCCD (2 mặt) và Giấy phép lái xe để xác minh danh tính.
                </Text>
            </div>

            {/* Status banner */}
            <KycStatusBanner status={status} note={dataUser?.kycNote} />

            {/* Upload cards */}
            <Card
                bordered={false}
                style={{ borderRadius: 20, boxShadow: '0 4px 24px rgba(0,0,0,0.06)', marginBottom: 24 }}
                styles={{ body: { padding: 28 } }}
            >
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: 20,
                    marginBottom: isLocked ? 0 : 24,
                }}>
                    <DocUploadCard
                        title="CCCD — Mặt trước  *"
                        fieldName="idCardFront"
                        disabled={isLocked}
                        preview={isLocked ? dataUser?.idCardFront : null}
                        onChange={setIdCardFront}
                    />
                    <DocUploadCard
                        title="CCCD — Mặt sau  *"
                        fieldName="idCardBack"
                        disabled={isLocked}
                        preview={isLocked ? dataUser?.idCardBack : null}
                        onChange={setIdCardBack}
                    />
                    <DocUploadCard
                        title="Giấy phép lái xe  *"
                        fieldName="drivingLicense"
                        disabled={isLocked}
                        preview={isLocked ? dataUser?.drivingLicense : null}
                        onChange={setDrivingLicense}
                    />
                </div>

                {!isLocked && (
                    <>
                        {/* Progress indicator */}
                        <div style={{ marginBottom: 20 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                <Text style={{ fontSize: 13, color: '#6B7280' }}>Tiến độ tải ảnh</Text>
                                <Text style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{filledCount}/3</Text>
                            </div>
                            <Progress
                                percent={Math.round((filledCount / 3) * 100)}
                                strokeColor={filledCount === 3 ? '#10B981' : '#F59E0B'}
                                showInfo={false}
                                size="small"
                            />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <Button
                                type="primary"
                                size="large"
                                loading={loading}
                                disabled={filledCount < 3}
                                onClick={handleSubmit}
                                style={{
                                    background: filledCount === 3 ? 'linear-gradient(135deg, #10B981, #059669)' : undefined,
                                    border: 'none',
                                    borderRadius: 12,
                                    padding: '0 40px',
                                    fontWeight: 700,
                                    boxShadow: filledCount === 3 ? '0 4px 12px rgba(16,185,129,0.4)' : undefined,
                                    height: 44,
                                }}
                                icon={<CloudUploadOutlined />}
                            >
                                Gửi yêu cầu xác thực
                            </Button>
                        </div>
                    </>
                )}
            </Card>

            {/* Info note */}
            <div
                style={{
                    background: '#EFF6FF',
                    border: '1px solid #BFDBFE',
                    borderRadius: 12,
                    padding: '12px 16px',
                }}
            >
                <Text style={{ fontSize: 13, color: '#1E40AF' }}>
                    <b>Lưu ý:</b> Ảnh phải rõ nét, đọc được thông tin, không bị che khuất. Chúng tôi sẽ xử lý trong 1–2 ngày làm việc.
                </Text>
            </div>
        </Space>
    );
}
