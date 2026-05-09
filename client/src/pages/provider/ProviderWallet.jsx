import { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, Form, Input, InputNumber, Tag, message, Statistic, Row, Col } from 'antd';
import { Wallet, ArrowUpRight, ArrowDownRight, Clock } from 'lucide-react';
import ProviderLayout from '../../components/ProviderLayout';
import { requestGetMyTransactions, requestWithdrawal } from '../../config/WalletRequest';
import dayjs from 'dayjs';

export default function ProviderWallet() {
    const [balance, setBalance] = useState(0);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [withdrawModalVisible, setWithdrawModalVisible] = useState(false);
    const [form] = Form.useForm();

    useEffect(() => {
        loadWalletData();
    }, []);

    const loadWalletData = async () => {
        try {
            setLoading(true);
            const res = await requestGetMyTransactions();
            const data = res.metadata || res;
            setBalance(data.balance || 0);
            setTransactions(data.transactions || []);
        } catch (error) {
            message.error('Lỗi khi tải thông tin ví');
        } finally {
            setLoading(false);
        }
    };

    const handleWithdraw = async () => {
        try {
            const values = await form.validateFields();
            if (values.amount > balance) {
                return message.error('Số dư không đủ để rút số tiền này');
            }
            
            await requestWithdrawal(values);
            message.success('Đã gửi yêu cầu rút tiền thành công');
            setWithdrawModalVisible(false);
            form.resetFields();
            loadWalletData(); // Refresh data
        } catch (error) {
            if (error.name === 'ValidationError') return;
            message.error(error.response?.data?.message || 'Có lỗi xảy ra khi gửi yêu cầu rút tiền');
        }
    };

    const columns = [
        {
            title: 'Mã giao dịch',
            dataIndex: '_id',
            key: 'id',
            render: (id) => <span style={{ color: '#6B7280', fontSize: 13 }}>{id.substring(0, 8).toUpperCase()}</span>
        },
        {
            title: 'Thời gian',
            dataIndex: 'createdAt',
            key: 'date',
            render: (date) => dayjs(date).format('DD/MM/YYYY HH:mm')
        },
        {
            title: 'Loại giao dịch',
            dataIndex: 'type',
            key: 'type',
            render: (type) => {
                if (type === 'commission') {
                    return <Tag color="green" icon={<ArrowDownRight size={14} />}>Nhận doanh thu</Tag>;
                }
                return <Tag color="orange" icon={<ArrowUpRight size={14} />}>Rút tiền</Tag>;
            }
        },
        {
            title: 'Số tiền',
            key: 'amount',
            render: (_, record) => {
                const isPositive = record.type === 'commission';
                const color = isPositive ? '#16A34A' : '#D97706';
                const sign = isPositive ? '+' : '-';
                return (
                    <span style={{ color, fontWeight: 600 }}>
                        {sign}{record.amount.toLocaleString('vi-VN')} ₫
                    </span>
                );
            }
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (status) => {
                switch(status) {
                    case 'completed': return <Tag color="success">Thành công</Tag>;
                    case 'pending': return <Tag color="processing" icon={<Clock size={12}/>}>Chờ xử lý</Tag>;
                    case 'rejected': return <Tag color="error">Bị từ chối</Tag>;
                    default: return <Tag>{status}</Tag>;
                }
            }
        },
        {
            title: 'Ghi chú / Ngân hàng',
            key: 'details',
            render: (_, record) => {
                if (record.type === 'withdrawal') {
                    return <span style={{ fontSize: 13, color: '#4B5563' }}>{record.bankInfo} {record.note ? `(${record.note})` : ''}</span>;
                }
                if (record.booking) {
                    return <span style={{ fontSize: 13, color: '#4B5563' }}>Từ chuyến đi: {record.booking._id.substring(0, 8)}</span>;
                }
                return '-';
            }
        }
    ];

    return (
        <ProviderLayout>
            <div style={{ padding: '24px 32px' }}>
                <h1 style={{ fontSize: 24, fontWeight: 800, color: '#111827', marginBottom: 24 }}>Ví điện tử & Doanh thu</h1>
                
                <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
                    <Col xs={24} md={12}>
                        <Card 
                            style={{ 
                                borderRadius: 16, 
                                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                                color: 'white',
                                boxShadow: '0 10px 15px -3px rgba(16, 185, 129, 0.3)'
                            }}
                            bordered={false}
                        >
                            <Statistic
                                title={<span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 16, fontWeight: 500 }}>Số dư khả dụng</span>}
                                value={balance}
                                suffix="₫"
                                valueStyle={{ color: 'white', fontSize: 36, fontWeight: 800 }}
                            />
                            <div style={{ marginTop: 20 }}>
                                <Button 
                                    size="large" 
                                    style={{ 
                                        borderRadius: 8, 
                                        fontWeight: 600, 
                                        color: '#059669', 
                                        border: 'none',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 8
                                    }}
                                    onClick={() => setWithdrawModalVisible(true)}
                                >
                                    <Wallet size={18} /> Yêu cầu rút tiền
                                </Button>
                            </div>
                        </Card>
                    </Col>
                    <Col xs={24} md={12}>
                        <Card style={{ borderRadius: 16, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                                <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Clock size={24} color="#6B7280" />
                                </div>
                                <div>
                                    <div style={{ fontSize: 14, color: '#6B7280' }}>Giao dịch chờ xử lý</div>
                                    <div style={{ fontSize: 24, fontWeight: 700, color: '#111827' }}>
                                        {transactions.filter(t => t.type === 'withdrawal' && t.status === 'pending').length}
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </Col>
                </Row>

                <div style={{ background: '#fff', padding: 24, borderRadius: 16, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
                    <h2 style={{ fontSize: 18, fontWeight: 700, color: '#111827', marginBottom: 20 }}>Lịch sử giao dịch</h2>
                    <Table 
                        columns={columns} 
                        dataSource={transactions} 
                        rowKey="_id"
                        loading={loading}
                        pagination={{ pageSize: 10 }}
                    />
                </div>

                <Modal
                    title={<span style={{ fontSize: 18, fontWeight: 700 }}>Yêu cầu rút tiền</span>}
                    open={withdrawModalVisible}
                    onOk={handleWithdraw}
                    onCancel={() => setWithdrawModalVisible(false)}
                    okText="Tạo lệnh rút"
                    cancelText="Hủy"
                    okButtonProps={{ style: { background: '#10B981', borderColor: '#10B981' } }}
                >
                    <div style={{ marginBottom: 20, padding: 12, background: '#F3F4F6', borderRadius: 8 }}>
                        <span style={{ color: '#6B7280' }}>Số dư khả dụng:</span>
                        <span style={{ marginLeft: 8, fontSize: 16, fontWeight: 700, color: '#10B981' }}>{balance.toLocaleString('vi-VN')} ₫</span>
                    </div>
                    <Form form={form} layout="vertical">
                        <Form.Item 
                            name="amount" 
                            label="Số tiền muốn rút (₫)" 
                            rules={[
                                { required: true, message: 'Vui lòng nhập số tiền!' },
                                { type: 'number', min: 10000, message: 'Số tiền tối thiểu là 10.000đ' }
                            ]}
                        >
                            <InputNumber 
                                style={{ width: '100%' }} 
                                formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                parser={value => value.replace(/\$\s?|(,*)/g, '')}
                                size="large"
                                placeholder="Nhập số tiền..."
                            />
                        </Form.Item>
                        <Form.Item 
                            name="bankInfo" 
                            label="Thông tin tài khoản Ngân hàng" 
                            rules={[{ required: true, message: 'Vui lòng điền thông tin ngân hàng!' }]}
                            extra="Ví dụ: Vietcombank - 0123456789 - NGUYEN VAN A"
                        >
                            <Input.TextArea placeholder="Nhập Tên ngân hàng - Số tài khoản - Tên chủ thẻ" rows={3} />
                        </Form.Item>
                    </Form>
                </Modal>
            </div>
        </ProviderLayout>
    );
}
