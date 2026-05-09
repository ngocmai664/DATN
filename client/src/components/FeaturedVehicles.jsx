import { useState, useEffect, useCallback } from 'react';
import { Button, Input, Select, Skeleton, Empty, Tag } from 'antd';
import { Star, Users, Zap, Search, MapPin, Fuel, ChevronRight, SlidersHorizontal, Heart } from 'lucide-react';
import { requestGetAllVehicles } from '../config/VehicleRequest';
import FavoriteButton from './FavoriteButton';
import { useNavigate } from 'react-router-dom';

const { Option } = Select;

const FUEL_LABEL = { xang: 'Xăng', dien: 'Điện', hybrid: 'Hybrid' };
const TYPE_OPTS = ['SUV', 'Sedan', 'Hatchback', 'Truck', 'Van'];
const REGIONS = [
    'Hà Nội',
    'Hồ Chí Minh',
    'Đà Nẵng',
    'Hải Phòng',
    'Cần Thơ',
    'Bình Dương',
    'Đồng Nai',
    'Nha Trang',
    'Huế',
    'Vũng Tàu',
    'Đà Lạt',
    'Quảng Ninh',
];

const PLACEHOLDER_IMG = 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600&auto=format&fit=crop&q=80';

function VehicleCard({ car }) {
    const [hovered, setHovered] = useState(false);
    const navigate = useNavigate();
    const imgSrc = car.thumbnail && car.thumbnail !== 'placeholder' ? car.thumbnail : PLACEHOLDER_IMG;

    const discountedPrice = car.discount > 0 ? Math.round(car.pricePerDay * (1 - car.discount / 100)) : car.pricePerDay;

    return (
        <div
            onClick={() => navigate(`/vehicle/${car._id}`)}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
                background: '#fff',
                borderRadius: 20,
                overflow: 'hidden',
                border: '1px solid #F3F4F6',
                boxShadow: hovered ? '0 16px 40px rgba(22,163,74,0.14)' : '0 2px 12px rgba(0,0,0,0.05)',
                transform: hovered ? 'translateY(-6px)' : 'translateY(0)',
                transition: 'all 0.28s cubic-bezier(0.34,1.56,0.64,1)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            {/* Image */}
            <div style={{ position: 'relative', height: 200, overflow: 'hidden', flexShrink: 0 }}>
                <img
                    src={imgSrc}
                    alt={car.name}
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.5s ease',
                        transform: hovered ? 'scale(1.06)' : 'scale(1)',
                    }}
                    onError={(e) => {
                        e.target.src = PLACEHOLDER_IMG;
                    }}
                />
                {/* Status badge */}
                <div style={{ position: 'absolute', top: 12, left: 12 }}>
                    {car.status === 'available' ? (
                        <span
                            style={{
                                background: 'rgba(22,163,74,0.92)',
                                color: '#fff',
                                fontSize: 11,
                                fontWeight: 700,
                                padding: '3px 10px',
                                borderRadius: 99,
                                backdropFilter: 'blur(4px)',
                            }}
                        >
                            ✓ Có sẵn
                        </span>
                    ) : (
                        <span
                            style={{
                                background: 'rgba(0,0,0,0.55)',
                                color: '#fff',
                                fontSize: 11,
                                fontWeight: 600,
                                padding: '3px 10px',
                                borderRadius: 99,
                            }}
                        >
                            Đang thuê
                        </span>
                    )}
                </div>
                {/* Discount badge */}
                {car.discount > 0 && (
                    <div
                        style={{
                            position: 'absolute',
                            top: 12,
                            right: 12,
                            background: '#EF4444',
                            color: '#fff',
                            fontSize: 11,
                            fontWeight: 800,
                            padding: '3px 8px',
                            borderRadius: 99,
                            zIndex: 2,
                        }}
                    >
                        -{car.discount}%
                    </div>
                )}
                <div style={{ position: 'absolute', top: car.discount > 0 ? 46 : 12, right: 12, zIndex: 2 }}>
                    <FavoriteButton vehicleId={car._id} size={16} style={{ width: 34, height: 34 }} />
                </div>
                {/* Featured pin */}
                {car.isFeatured && (
                    <div
                        style={{
                            position: 'absolute',
                            bottom: 12,
                            right: 12,
                            background: '#FACC15',
                            color: '#78350F',
                            fontSize: 10,
                            fontWeight: 700,
                            padding: '3px 10px',
                            borderRadius: 99,
                        }}
                    >
                        ★ NỔI BẬT
                    </div>
                )}
            </div>

            {/* Body */}
            <div style={{ padding: '18px 20px', flex: 1, display: 'flex', flexDirection: 'column', gap: 0 }}>
                <div
                    style={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: '#9CA3AF',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        marginBottom: 4,
                    }}
                >
                    {car.type} · {car.brand}
                </div>
                <h3 style={{ margin: '0 0 12px', fontSize: 17, fontWeight: 700, color: '#111827', lineHeight: 1.3 }}>
                    {car.name}
                </h3>

                {/* Specs chips */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                    <span
                        style={{
                            background: '#F3F4F6',
                            borderRadius: 99,
                            padding: '3px 10px',
                            fontSize: 12,
                            color: '#4B5563',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                        }}
                    >
                        <Users size={11} /> {car.seat} chỗ
                    </span>
                    <span
                        style={{
                            background: '#F3F4F6',
                            borderRadius: 99,
                            padding: '3px 10px',
                            fontSize: 12,
                            color: '#4B5563',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                        }}
                    >
                        <Fuel size={11} /> {FUEL_LABEL[car.fuel] ?? car.fuel}
                    </span>
                    <span
                        style={{
                            background: '#F3F4F6',
                            borderRadius: 99,
                            padding: '3px 10px',
                            fontSize: 12,
                            color: '#4B5563',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                        }}
                    >
                        <MapPin size={11} /> {car.location}
                    </span>
                </div>

                {/* Divider */}
                <div style={{ height: 1, background: '#F3F4F6', margin: '0 -20px 14px' }} />

                {/* Price + rating */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        {car.discount > 0 && (
                            <span
                                style={{
                                    fontSize: 12,
                                    color: '#9CA3AF',
                                    textDecoration: 'line-through',
                                    marginRight: 6,
                                }}
                            >
                                {car.pricePerDay.toLocaleString('vi-VN')}đ
                            </span>
                        )}
                        <div style={{ fontSize: 20, fontWeight: 800, color: '#16A34A', lineHeight: 1 }}>
                            {discountedPrice.toLocaleString('vi-VN')}đ
                        </div>
                        <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 2 }}>/ngày</div>
                    </div>
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            background: '#FEF9C3',
                            padding: '5px 10px',
                            borderRadius: 10,
                        }}
                    >
                        <Star size={13} fill="#EAB308" color="#EAB308" />
                        <span style={{ fontWeight: 700, fontSize: 13, color: '#A16207' }}>
                            {car.rating?.toFixed(1) ?? '—'}
                        </span>
                        <span style={{ fontSize: 11, color: '#9CA3AF' }}>({car.totalReviews ?? 0})</span>
                    </div>
                </div>
            </div>

            {/* Footer button */}
            <div style={{ padding: '0 20px 18px' }}>
                <Button
                    type="primary"
                    block
                    size="large"
                    style={{
                        borderRadius: 12,
                        fontWeight: 700,
                        background: hovered ? '#15803D' : '#16A34A',
                        border: 'none',
                        height: 44,
                        transition: 'background 0.2s',
                    }}
                >
                    Thuê ngay
                </Button>
            </div>
        </div>
    );
}

function SkeletonCard() {
    return (
        <div style={{ background: '#fff', borderRadius: 20, overflow: 'hidden', border: '1px solid #F3F4F6' }}>
            <Skeleton.Image active style={{ width: '100%', height: 200 }} />
            <div style={{ padding: 20 }}>
                <Skeleton active paragraph={{ rows: 3 }} />
            </div>
        </div>
    );
}

export default function FeaturedVehicles() {
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [type, setType] = useState('');
    const [region, setRegion] = useState('');
    const [showAll, setShowAll] = useState(false);
    const [total, setTotal] = useState(0);

    const fetchVehicles = useCallback(async () => {
        setLoading(true);
        try {
            const params = { status: 'available' };
            if (search) params.search = search;
            if (type) params.type = type;
            if (region) params.location = region;

            const data = await requestGetAllVehicles(params);
            const list = data.metadata ?? [];
            setTotal(list.length);
            setVehicles(list);
        } catch (e) {
            setVehicles([]);
        } finally {
            setLoading(false);
        }
    }, [search, type, region]);

    useEffect(() => {
        fetchVehicles();
    }, [fetchVehicles]);

    const displayed = showAll ? vehicles : vehicles.slice(0, 8);

    return (
        <section id="featured-vehicles" style={{ padding: '80px 24px', background: '#F9FAFB' }}>
            <div style={{ maxWidth: 1400, margin: '0 auto' }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: 48 }}>
                    <span
                        style={{
                            display: 'inline-block',
                            padding: '4px 14px',
                            borderRadius: 99,
                            background: '#DCFCE7',
                            color: '#16A34A',
                            fontSize: 12,
                            fontWeight: 700,
                            marginBottom: 14,
                            textTransform: 'uppercase',
                            letterSpacing: '1.5px',
                        }}
                    >
                        Đội xe đa dạng
                    </span>
                    <h2
                        style={{
                            fontSize: 38,
                            fontWeight: 900,
                            color: '#111827',
                            marginBottom: 12,
                            letterSpacing: '-0.5px',
                        }}
                    >
                        Tìm xe <span style={{ color: '#16A34A' }}>phù hợp</span> với bạn
                    </h2>
                    <p style={{ fontSize: 16, color: '#6B7280', maxWidth: 560, margin: '0 auto' }}>
                        {total > 0
                            ? `${total.toLocaleString()} xe đang sẵn sàng`
                            : 'Hàng trăm xe đang chờ bạn khám phá'}
                    </p>
                </div>

                {/* Filters */}
                <div
                    style={{
                        display: 'flex',
                        gap: 12,
                        flexWrap: 'wrap',
                        justifyContent: 'center',
                        marginBottom: 40,
                        background: '#fff',
                        borderRadius: 16,
                        padding: '16px 20px',
                        border: '1px solid #E5E7EB',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                    }}
                >
                    <Input
                        placeholder="Tìm hãng xe, tên xe…"
                        prefix={<Search size={15} style={{ color: '#9CA3AF' }} />}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        allowClear
                        style={{ width: 240, borderRadius: 10 }}
                    />
                    <Select
                        placeholder="Loại xe"
                        allowClear
                        value={type || undefined}
                        onChange={(v) => setType(v ?? '')}
                        style={{ width: 150, borderRadius: 10 }}
                        suffixIcon={<SlidersHorizontal size={14} />}
                    >
                        {TYPE_OPTS.map((t) => (
                            <Option key={t} value={t}>
                                {t}
                            </Option>
                        ))}
                    </Select>
                    <Select
                        placeholder="Khu vực"
                        allowClear
                        value={region || undefined}
                        onChange={(v) => setRegion(v ?? '')}
                        style={{ width: 180, borderRadius: 10 }}
                        suffixIcon={<MapPin size={14} />}
                    >
                        {REGIONS.map((r) => (
                            <Option key={r} value={r}>
                                {r}
                            </Option>
                        ))}
                    </Select>
                </div>

                {/* Grid */}
                {loading ? (
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                            gap: 28,
                        }}
                    >
                        {Array.from({ length: 9 }).map((_, i) => (
                            <SkeletonCard key={i} />
                        ))}
                    </div>
                ) : vehicles.length === 0 ? (
                    <Empty description="Không tìm thấy xe phù hợp" style={{ padding: '60px 0' }} />
                ) : (
                    <>
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                                gap: 28,
                            }}
                        >
                            {displayed.map((car) => (
                                <VehicleCard key={car._id} car={car} />
                            ))}
                        </div>

                        {/* Show more / less */}
                        {vehicles.length > 9 && (
                            <div style={{ textAlign: 'center', marginTop: 44 }}>
                                <Button
                                    size="large"
                                    icon={
                                        <ChevronRight
                                            size={16}
                                            style={{
                                                transform: showAll ? 'rotate(90deg)' : 'none',
                                                transition: 'transform 0.2s',
                                            }}
                                        />
                                    }
                                    iconPosition="end"
                                    onClick={() => setShowAll((v) => !v)}
                                    style={{
                                        borderRadius: 99,
                                        fontWeight: 700,
                                        color: '#16A34A',
                                        borderColor: '#16A34A',
                                        paddingInline: 36,
                                        height: 48,
                                    }}
                                >
                                    {showAll ? 'Thu gọn' : `Xem thêm ${vehicles.length - 9} xe`}
                                </Button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </section>
    );
}
