import { useState, useEffect, useCallback } from 'react';
import {
    Table, Tag, Button, Input, Modal, Form, Select,
    InputNumber, Upload, Tooltip, Space, Empty, message, Image, Spin,
} from 'antd';
import { Car, Plus, Pencil, Trash2, Search, Fuel, Users, MapPin, Image as ImageIcon } from 'lucide-react';
import ProviderLayout from '../../components/ProviderLayout';
import { requestGetMyVehicles, requestCreateVehicle, requestUpdateVehicle, requestDeleteVehicle } from '../../config/VehicleRequest';

const { Option } = Select;
const { TextArea } = Input;

const FUEL_TYPES   = ['xang', 'dien', 'hybrid'];
const FUEL_LABELS  = { xang: 'Xăng', dien: 'Điện', hybrid: 'Hybrid' };
const CAR_TYPES    = ['SUV', 'Sedan', 'Hatchback', 'Truck', 'Van'];
const TRANS_TYPES  = ['automatic', 'manual'];
const TRANS_LABELS = { automatic: 'Số tự động', manual: 'Số sàn' };
const STATUS_CONFIG = {
    available:   { label: 'Sẵn sàng',   color: 'success' },
    booked:      { label: 'Đang thuê',  color: 'processing' },
    maintenance: { label: 'Bảo dưỡng', color: 'warning' },
};

/* ── Stat card ── */
function StatCard({ icon, label, value, accent }) {
    return (
        <div style={{
            background: 'var(--color-white)', borderRadius: 16, padding: '18px 20px',
            display: 'flex', alignItems: 'center', gap: 16,
            border: '1px solid var(--color-gray-200)', boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
        }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: accent + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <span style={{ color: accent }}>{icon}</span>
            </div>
            <div>
                <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#111827' }}>{value}</p>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--color-text-muted)' }}>{label}</p>
            </div>
        </div>
    );
}

export default function ProviderCars() {
    const [vehicles, setVehicles]     = useState([]);
    const [loading, setLoading]       = useState(false);
    const [saving, setSaving]         = useState(false);
    const [search, setSearch]         = useState('');
    const [statusFilter, setStatus]   = useState('');
    const [modal, setModal]           = useState({ open: false, mode: 'add', record: null });
    const [deleteModal, setDeleteModal] = useState({ open: false, record: null });
    const [thumbnailList, setThumbnailList] = useState([]);
    const [imagesList, setImagesList]       = useState([]);
    const [form] = Form.useForm();

    /* ── Fetch ── */
    const fetchVehicles = useCallback(async () => {
        setLoading(true);
        try {
            const params = {};
            if (search) params.search = search;
            if (statusFilter) params.status = statusFilter;
            const data = await requestGetMyVehicles(params);
            setVehicles(data.metadata?.vehicles ?? []);
        } catch (err) {
            message.error(err.response?.data?.message || 'Không thể tải danh sách xe');
        } finally {
            setLoading(false);
        }
    }, [search, statusFilter]);

    useEffect(() => { fetchVehicles(); }, [fetchVehicles]);

    /* ── Open modals ── */
    const openAdd = () => {
        form.resetFields();
        setThumbnailList([]);
        setImagesList([]);
        setModal({ open: true, mode: 'add', record: null });
    };

    const openEdit = (record) => {
        form.setFieldsValue({
            name: record.name, brand: record.brand, type: record.type,
            seat: record.seat, transmission: record.transmission, fuel: record.fuel,
            year: record.year, color: record.color, pricePerDay: record.pricePerDay,
            discount: record.discount, location: record.location,
            pickupLocations: record.pickupLocations || [],
            status: record.status, description: record.description,
        });
        setThumbnailList(record.thumbnail ? [{ uid: '-1', url: record.thumbnail, status: 'done', name: 'thumbnail' }] : []);
        setImagesList(
            (record.images ?? []).map((url, i) => ({ uid: String(-i - 2), url, status: 'done', name: `image-${i}` }))
        );
        setModal({ open: true, mode: 'edit', record });
    };

    /* ── Save (add / update) ── */
    const handleSave = async () => {
        try {
            await form.validateFields();
            const values = form.getFieldsValue(true);

            // Validate thumbnail (outside of AntD Form)
            if (thumbnailList.length === 0) {
                message.error('Vui lòng tải lên ảnh bìa cho xe!');
                return;
            }

            setSaving(true);

            const fd = new FormData();
            const fields = ['name', 'brand', 'type', 'seat', 'transmission', 'fuel',
                            'year', 'color', 'pricePerDay', 'discount', 'location', 'status', 'description'];
            fields.forEach(f => { if (values[f] !== undefined && values[f] !== null) fd.append(f, values[f]); });

            // append pickupLocations array
            if (Array.isArray(values.pickupLocations)) {
                values.pickupLocations.forEach(loc => fd.append('pickupLocations[]', loc));
            }

            if (thumbnailList[0]?.originFileObj) {
                fd.append('thumbnail', thumbnailList[0].originFileObj);
            }

            // append extra images (only new files)
            imagesList.forEach(f => {
                if (f.originFileObj) fd.append('images', f.originFileObj);
            });

            if (modal.mode === 'add') {
                await requestCreateVehicle(fd);
                message.success('Đã thêm xe thành công!');
            } else {
                await requestUpdateVehicle(modal.record._id, fd);
                message.success('Đã cập nhật xe!');
            }
            setModal({ open: false });
            fetchVehicles();
        } catch (err) {
            if (err?.errorFields) return; // form validation error, just show inline
            message.error(err.response?.data?.message || 'Có lỗi xảy ra!');
        } finally {
            setSaving(false);
        }
    };

    /* ── Delete ── */
    const handleDelete = async () => {
        try {
            await requestDeleteVehicle(deleteModal.record._id);
            message.success('Đã xóa xe!');
            setDeleteModal({ open: false, record: null });
            fetchVehicles();
        } catch (err) {
            message.error(err.response?.data?.message || 'Không thể xóa xe!');
        }
    };

    /* ── Stats ── */
    const total       = vehicles.length;
    const available   = vehicles.filter(v => v.status === 'available').length;
    const booked      = vehicles.filter(v => v.status === 'booked').length;
    const maintenance = vehicles.filter(v => v.status === 'maintenance').length;

    /* ── Columns ── */
    const columns = [
        {
            title: 'Xe',
            key: 'car',
            render: (_, r) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {r.thumbnail && r.thumbnail !== 'placeholder' ? (
                        <Image width={56} height={44} src={r.thumbnail} style={{ borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} preview={{ mask: false }} />
                    ) : (
                        <div style={{ width: 56, height: 44, borderRadius: 10, background: 'var(--color-primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <Car size={22} style={{ color: 'var(--color-primary)' }} />
                        </div>
                    )}
                    <div>
                        <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: '#111827' }}>{r.name}</p>
                        <p style={{ margin: 0, fontSize: 12, color: 'var(--color-text-muted)' }}>{r.brand} · {r.type}</p>
                    </div>
                </div>
            ),
        },
        {
            title: 'Thông số',
            key: 'specs',
            render: (_, r) => (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ fontSize: 12, color: '#374151', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Users size={11} style={{ color: 'var(--color-text-muted)' }} /> {r.seat} chỗ
                    </span>
                    <span style={{ fontSize: 12, color: '#374151', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Fuel size={11} style={{ color: 'var(--color-text-muted)' }} /> {FUEL_LABELS[r.fuel] ?? r.fuel}
                    </span>
                    {r.transmission && (
                        <span style={{ fontSize: 12, color: '#374151' }}>{TRANS_LABELS[r.transmission]}</span>
                    )}
                </div>
            ),
        },
        {
            title: 'Địa điểm',
            dataIndex: 'location',
            key: 'location',
            render: v => (
                <span style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={12} style={{ color: 'var(--color-text-muted)' }} /> {v}
                </span>
            ),
        },
        {
            title: 'Giá / ngày',
            dataIndex: 'pricePerDay',
            key: 'pricePerDay',
            render: v => (
                <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--color-primary)' }}>
                    {Number(v).toLocaleString('vi-VN')}đ
                </span>
            ),
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: status => {
                const cfg = STATUS_CONFIG[status] ?? {};
                return <Tag color={cfg.color} style={{ borderRadius: 20, padding: '1px 10px' }}>{cfg.label}</Tag>;
            },
        },
        {
            title: 'Hành động',
            key: 'actions',
            render: (_, r) => (
                <Space>
                    <Tooltip title="Chỉnh sửa">
                        <Button size="small" icon={<Pencil size={13} />} onClick={() => openEdit(r)}
                            style={{ borderRadius: 8, display: 'flex', alignItems: 'center' }} />
                    </Tooltip>
                    <Tooltip title="Xóa">
                        <Button size="small" danger icon={<Trash2 size={13} />}
                            onClick={() => setDeleteModal({ open: true, record: r })}
                            style={{ borderRadius: 8, display: 'flex', alignItems: 'center' }} />
                    </Tooltip>
                </Space>
            ),
        },
    ];

    return (
        <ProviderLayout>
            {/* ── Stats ── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
                <StatCard icon={<Car size={20} />} label="Tổng xe" value={total} accent="#374151" />
                <StatCard icon={<Car size={20} />} label="Sẵn sàng" value={available} accent="var(--color-primary)" />
                <StatCard icon={<Car size={20} />} label="Đang thuê" value={booked} accent="#2563EB" />
                <StatCard icon={<Car size={20} />} label="Bảo dưỡng" value={maintenance} accent="#D97706" />
            </div>

            {/* ── Table card ── */}
            <div style={{ background: 'var(--color-white)', borderRadius: 20, border: '1px solid var(--color-gray-200)', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                {/* Toolbar */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--color-gray-200)', flexWrap: 'wrap', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--color-primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Car size={18} style={{ color: 'var(--color-primary)' }} />
                        </div>
                        <div>
                            <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: '#111827' }}>Danh sách xe</p>
                            <p style={{ margin: 0, fontSize: 12, color: 'var(--color-text-muted)' }}>{vehicles.length} xe</p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <Select
                            value={statusFilter || undefined}
                            onChange={v => setStatus(v ?? '')}
                            placeholder="Lọc trạng thái"
                            allowClear
                            style={{ width: 160, borderRadius: 99 }}
                        >
                            <Option value="available">Sẵn sàng</Option>
                            <Option value="booked">Đang thuê</Option>
                            <Option value="maintenance">Bảo dưỡng</Option>
                        </Select>
                        <Input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            prefix={<Search size={14} style={{ color: 'var(--color-text-muted)' }} />}
                            placeholder="Tìm xe…"
                            allowClear
                            style={{ width: 200, borderRadius: 99 }}
                        />
                        <Button type="primary" icon={<Plus size={15} />} onClick={openAdd}
                            style={{ borderRadius: 10, height: 36, display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                            Thêm xe
                        </Button>
                    </div>
                </div>

                <Spin spinning={loading}>
                    <Table
                        columns={columns}
                        dataSource={vehicles}
                        rowKey="_id"
                        pagination={{ pageSize: 8, showSizeChanger: false }}
                        scroll={{ x: 700 }}
                        locale={{ emptyText: <Empty description="Chưa có xe nào" image={Empty.PRESENTED_IMAGE_SIMPLE} style={{ padding: '40px 0' }} /> }}
                        style={{ padding: '0 4px' }}
                    />
                </Spin>
            </div>

            {/* ── Add / Edit Modal ── */}
            <Modal
                open={modal.open}
                onCancel={() => setModal({ open: false })}
                onOk={handleSave}
                confirmLoading={saving}
                okText={modal.mode === 'add' ? 'Thêm xe' : 'Lưu thay đổi'}
                cancelText="Hủy"
                title={
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Car size={18} style={{ color: 'var(--color-primary)' }} />
                        {modal.mode === 'add' ? 'Thêm xe mới' : 'Chỉnh sửa thông tin xe'}
                    </div>
                }
                width={620}
                centered
                okButtonProps={{ style: { borderRadius: 8 } }}
                cancelButtonProps={{ style: { borderRadius: 8 } }}
            >
                <Form form={form} layout="vertical" requiredMark style={{ marginTop: 16 }}>
                    {/* Thumbnail — required, validated manually in handleSave */}
                    <Form.Item
                        label={
                            <span>
                                <span style={{ color: '#ff4d4f', marginRight: 4 }}>*</span>
                                Ảnh bìa xe
                            </span>
                        }
                        style={{ marginBottom: 16 }}
                    >
                        <Upload
                            fileList={thumbnailList}
                            onChange={({ fileList }) => setThumbnailList(fileList)}
                            beforeUpload={() => false}
                            accept="image/*"
                            maxCount={1}
                            listType="picture-card"
                        >
                            {thumbnailList.length < 1 && (
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                                    <ImageIcon size={20} style={{ color: thumbnailList.length === 0 ? '#ff4d4f' : 'var(--color-text-muted)' }} />
                                    <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Tải ảnh bìa</span>
                                </div>
                            )}
                        </Upload>
                        {thumbnailList.length === 0 && (
                            <div style={{ color: '#ff4d4f', fontSize: 12, marginTop: 4 }}>
                                Vui lòng tải lên ảnh bìa cho xe
                            </div>
                        )}
                    </Form.Item>

                    {/* Extra images */}
                    <Form.Item
                        label={<span>Ảnh xe thêm <span style={{ fontWeight: 400, color: 'var(--color-text-muted)' }}>(tối đa 5 ảnh, tùy chọn)</span></span>}
                        style={{ marginBottom: 16 }}
                    >
                        <Upload
                            fileList={imagesList}
                            onChange={({ fileList }) => setImagesList(fileList.slice(0, 5))}
                            beforeUpload={() => false}
                            accept="image/*"
                            multiple
                            listType="picture-card"
                        >
                            {imagesList.length < 5 && (
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                                    <ImageIcon size={20} style={{ color: 'var(--color-text-muted)' }} />
                                    <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Thêm ảnh</span>
                                </div>
                            )}
                        </Upload>
                    </Form.Item>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
                        <Form.Item label="Tên xe" name="name" rules={[{ required: true, message: 'Nhập tên xe' }]} style={{ marginBottom: 16 }}>
                            <Input placeholder="Toyota Camry 2022" style={{ borderRadius: 8 }} />
                        </Form.Item>
                        <Form.Item label="Hãng xe" name="brand" style={{ marginBottom: 16 }}>
                            <Input placeholder="Toyota, Ford, Kia…" style={{ borderRadius: 8 }} />
                        </Form.Item>
                        <Form.Item label="Loại xe" name="type" style={{ marginBottom: 16 }}>
                            <Select placeholder="Sedan, SUV…" style={{ borderRadius: 8 }}>
                                {CAR_TYPES.map(t => <Option key={t} value={t}>{t}</Option>)}
                            </Select>
                        </Form.Item>
                        <Form.Item label="Hộp số" name="transmission" style={{ marginBottom: 16 }}>
                            <Select placeholder="Số tự động / sàn" style={{ borderRadius: 8 }}>
                                {TRANS_TYPES.map(t => <Option key={t} value={t}>{TRANS_LABELS[t]}</Option>)}
                            </Select>
                        </Form.Item>
                        <Form.Item
                            label="Nhiên liệu"
                            name="fuel"
                            rules={[{ required: true, message: 'Vui lòng chọn loại nhiên liệu' }]}
                            style={{ marginBottom: 16 }}
                        >
                            <Select placeholder="Xăng / Điện…" style={{ borderRadius: 8 }}>
                                {FUEL_TYPES.map(f => <Option key={f} value={f}>{FUEL_LABELS[f]}</Option>)}
                            </Select>
                        </Form.Item>
                        <Form.Item
                            label="Số chỗ ngồi"
                            name="seat"
                            rules={[{ required: true, message: 'Vui lòng nhập số chỗ ngồi' }]}
                            style={{ marginBottom: 16 }}
                        >
                            <InputNumber min={2} max={16} style={{ borderRadius: 8, width: '100%' }} placeholder="4" />
                        </Form.Item>
                        <Form.Item label="Năm sản xuất" name="year" style={{ marginBottom: 16 }}>
                            <InputNumber min={2000} max={2030} style={{ borderRadius: 8, width: '100%' }} placeholder="2022" />
                        </Form.Item>
                        <Form.Item label="Màu sắc" name="color" style={{ marginBottom: 16 }}>
                            <Input placeholder="Trắng, Đen, Bạc…" style={{ borderRadius: 8 }} />
                        </Form.Item>
                        <Form.Item label="Giá thuê / ngày (đ)" name="pricePerDay" rules={[{ required: true, message: 'Nhập giá' }]} style={{ marginBottom: 16 }}>
                            <InputNumber min={0} step={50000} style={{ borderRadius: 8, width: '100%' }} placeholder="900000"
                                formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                parser={v => v.replace(/,/g, '')} />
                        </Form.Item>
                        <Form.Item label="Giảm giá (%)" name="discount" style={{ marginBottom: 16 }}>
                            <InputNumber min={0} max={100} style={{ borderRadius: 8, width: '100%' }} placeholder="0" />
                        </Form.Item>
                    </div>

                    <Form.Item label="Địa điểm / khu vực" name="location" rules={[{ required: true, message: 'Nhập địa điểm' }]} style={{ marginBottom: 16 }}>
                        <Input placeholder="Hà Nội, Hồ Chí Minh…" style={{ borderRadius: 8 }} />
                    </Form.Item>

                    <Form.Item
                        label={
                            <span>
                                Điểm đón/trả xe
                                <span style={{ fontWeight: 400, color: 'var(--color-text-muted)', marginLeft: 6 }}>(nhập rồi nhấn Enter để thêm)</span>
                            </span>
                        }
                        name="pickupLocations"
                        style={{ marginBottom: 16 }}
                    >
                        <Select
                            mode="tags"
                            placeholder="VD: 31 Đinh Tiên Hoàng, Hà Nội…"
                            style={{ borderRadius: 8 }}
                            tokenSeparators={[',']}
                            open={false}
                        />
                    </Form.Item>
                    <Form.Item label="Trạng thái" name="status" style={{ marginBottom: 16 }}>
                        <Select placeholder="Chọn trạng thái" style={{ borderRadius: 8 }}>
                            <Option value="available">Sẵn sàng</Option>
                            <Option value="maintenance">Bảo dưỡng</Option>
                        </Select>
                    </Form.Item>
                    <Form.Item label="Mô tả xe (tùy chọn)" name="description" style={{ marginBottom: 4 }}>
                        <TextArea rows={2} placeholder="Mô tả tình trạng, tiện nghi, lưu ý…" style={{ borderRadius: 8 }} />
                    </Form.Item>
                </Form>
            </Modal>

            {/* ── Delete Confirm ── */}
            <Modal
                open={deleteModal.open}
                onCancel={() => setDeleteModal({ open: false, record: null })}
                onOk={handleDelete}
                okText="Xóa xe"
                cancelText="Hủy"
                okButtonProps={{ danger: true, style: { borderRadius: 8 } }}
                cancelButtonProps={{ style: { borderRadius: 8 } }}
                title={<span style={{ color: '#DC2626' }}>Xóa xe</span>}
                centered
            >
                <p style={{ margin: '16px 0 8px', fontSize: 14, color: '#374151' }}>
                    Bạn có chắc muốn xóa xe <strong>{deleteModal.record?.name}</strong> không? Hành động này không thể hoàn tác.
                </p>
            </Modal>
        </ProviderLayout>
    );
}
