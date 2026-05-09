import { useState, useEffect, useCallback } from 'react';
import { Button, Input, Checkbox, Radio, Slider, Skeleton, Empty, Select, Drawer, Pagination } from 'antd';
import { Search, MapPin, Fuel, Users, SlidersHorizontal, ArrowLeft, Heart } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { requestGetAllVehicles } from '../config/VehicleRequest';
import FavoriteButton from '../components/FavoriteButton';

const { Option } = Select;

const FUEL_LABEL = { xang: 'Xăng', dien: 'Điện', hybrid: 'Hybrid' };
const BRANDS = ['Toyota', 'Honda', 'Hyundai', 'Kia', 'Ford', 'Mazda', 'Mitsubishi', 'VinFast', 'Mercedes', 'BMW'];
const TYPES = ['SUV', 'Sedan', 'Hatchback', 'Truck', 'Van'];
const REGIONS = ['Hà Nội', 'Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ', 'Bình Dương', 'Đồng Nai', 'Nha Trang', 'Huế', 'Vũng Tàu', 'Đà Lạt', 'Quảng Ninh'];

const PLACEHOLDER_IMG = 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600&auto=format&fit=crop&q=80';

// Tái sử dụng VehicleCard
function VehicleCard({ car }) {
    const [hovered, setHovered] = useState(false);
    const imgSrc = car.thumbnail && car.thumbnail !== 'placeholder' ? car.thumbnail : PLACEHOLDER_IMG;
    const discountedPrice = car.discount > 0 ? Math.round(car.pricePerDay * (1 - car.discount / 100)) : car.pricePerDay;
    const navigate = useNavigate();

    return (
        <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onClick={() => navigate(`/vehicle/${car._id}`)}
            style={{
                background: '#fff', borderRadius: 20, overflow: 'hidden', border: '1px solid #F3F4F6',
                boxShadow: hovered ? '0 16px 40px rgba(22,163,74,0.14)' : '0 2px 12px rgba(0,0,0,0.05)',
                transform: hovered ? 'translateY(-6px)' : 'translateY(0)', transition: 'all 0.28s cubic-bezier(0.34,1.56,0.64,1)',
                cursor: 'pointer', display: 'flex', flexDirection: 'column', height: '100%',
            }}
        >
            <div style={{ position: 'relative', height: 180, overflow: 'hidden', flexShrink: 0 }}>
                <img src={imgSrc} alt={car.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease', transform: hovered ? 'scale(1.06)' : 'scale(1)' }} onError={e => { e.target.src = PLACEHOLDER_IMG; }} />
                <div style={{ position: 'absolute', top: 12, left: 12 }}>
                    {car.status === 'available' ? (
                        <span style={{ background: 'rgba(22,163,74,0.92)', color: '#fff', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 99, backdropFilter: 'blur(4px)' }}>✓ Có sẵn</span>
                    ) : (
                        <span style={{ background: 'rgba(0,0,0,0.55)', color: '#fff', fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 99 }}>Đang thuê</span>
                    )}
                </div>
                {car.discount > 0 && <div style={{ position: 'absolute', top: 12, right: 12, background: '#EF4444', color: '#fff', fontSize: 11, fontWeight: 800, padding: '3px 10px', borderRadius: 99, zIndex: 2 }}>-{car.discount}%</div>}
                <div style={{ position: 'absolute', top: car.discount > 0 ? 40 : 12, right: 12, zIndex: 2 }}>
                    <FavoriteButton vehicleId={car._id} size={15} style={{ width: 30, height: 30 }} />
                </div>
            </div>

            <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 4 }}>{car.type} · {car.brand}</div>
                <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 700, color: '#111827', lineHeight: 1.3 }}>{car.name}</h3>
                
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 'auto' }}>
                    <span style={{ background: '#F3F4F6', borderRadius: 99, padding: '3px 8px', fontSize: 11, color: '#4B5563', display: 'flex', alignItems: 'center', gap: 4 }}><Users size={10} /> {car.seat} chỗ</span>
                    <span style={{ background: '#F3F4F6', borderRadius: 99, padding: '3px 8px', fontSize: 11, color: '#4B5563', display: 'flex', alignItems: 'center', gap: 4 }}><Fuel size={10} /> {FUEL_LABEL[car.fuel] ?? car.fuel}</span>
                    <span style={{ background: '#F3F4F6', borderRadius: 99, padding: '3px 8px', fontSize: 11, color: '#4B5563', display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={10} /> {car.location}</span>
                </div>

                <div style={{ height: 1, background: '#F3F4F6', margin: '12px -16px' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        {car.discount > 0 && <span style={{ fontSize: 12, color: '#9CA3AF', textDecoration: 'line-through', marginRight: 6 }}>{car.pricePerDay.toLocaleString()}đ</span>}
                        <div style={{ fontSize: 18, fontWeight: 800, color: '#16A34A', lineHeight: 1 }}>{discountedPrice.toLocaleString()}đ</div>
                        <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2 }}>/ngày</div>
                    </div>
                    <Button type="primary" style={{ borderRadius: 8, fontWeight: 700, background: hovered ? '#15803D' : '#16A34A', border: 'none' }}>Thuê</Button>
                </div>
            </div>
        </div>
    );
}

const PAGE_SIZE = 9;

export default function SearchVehicles() {
    const navigate = useNavigate();
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);

    // Filters state
    const [searchParams] = useSearchParams();
    const [search, setSearch] = useState(() => searchParams.get('search') || '');
    const [location, setLocation] = useState(() => searchParams.get('location') || '');
    const [type, setType] = useState('');
    const [brand, setBrand] = useState('');
    const [seat, setSeat] = useState('');
    const [fuel, setFuel] = useState('');
    const [transmission, setTransmission] = useState('');
    const [priceRange, setPriceRange] = useState([300000, 5000000]); // 300k -> 5m
    const [sort, setSort] = useState('newest');

    // Mobile filter drawer
    const [drawerVis, setDrawerVis] = useState(false);

    const fetchVehicles = useCallback(async () => {
        setLoading(true);
        try {
            const params = { status: 'available' };
            if (search) params.search = search;
            if (location) params.location = location;
            if (type) params.type = type;
            if (brand) params.brand = brand;
            if (seat) params.seat = seat;
            if (fuel) params.fuel = fuel;
            if (transmission) params.transmission = transmission;
            if (priceRange[0] > 300000) params.minPrice = priceRange[0];
            if (priceRange[1] < 5000000) params.maxPrice = priceRange[1];

            const data = await requestGetAllVehicles(params);
            let list = data.metadata ?? [];

            // Sort client-side for simplicity on price
            if (sort === 'priceAsc') list.sort((a,b) => a.pricePerDay - b.pricePerDay);
            if (sort === 'priceDesc') list.sort((a,b) => b.pricePerDay - a.pricePerDay);
            if (sort === 'rating') list.sort((a,b) => b.rating - a.rating);

            setVehicles(list);
            setTotal(list.length);
            setCurrentPage(1); // reset về trang 1 khi fetch mới
        } catch (e) {
            setVehicles([]);
        } finally {
            setLoading(false);
        }
    }, [search, location, type, brand, seat, fuel, transmission, priceRange, sort]);

    useEffect(() => {
        const t = setTimeout(fetchVehicles, 300); // debounce API calls
        return () => clearTimeout(t);
    }, [fetchVehicles]);

    // Slice theo trang hiện tại
    const pagedVehicles = vehicles.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    const resetFilters = () => {
        setLocation(''); setType(''); setBrand(''); setSeat(''); setFuel('');
        setTransmission(''); setPriceRange([300000, 5000000]); setSearch(''); setSort('newest');
        setCurrentPage(1);
    };

    // Nội dung bộ lọc (không có header) — dùng trong desktop sidebar scrollable
    const FilterSidebarInner = () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Mức giá (/ngày)</div>
                <Slider range min={300} max={5000} step={100} value={[priceRange[0]/1000, priceRange[1]/1000]} onChange={v => setPriceRange([v[0]*1000, v[1]*1000])} tooltip={{ formatter: v => `${v}k` }} trackStyle={[{ backgroundColor: '#16A34A' }]} handleStyle={[{ borderColor: '#16A34A' }, { borderColor: '#16A34A' }]} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#6B7280' }}>
                    <span>{(priceRange[0]/1000).toLocaleString()}k</span>
                    <span>{(priceRange[1]/1000).toLocaleString()}k</span>
                </div>
            </div>

            <div>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Khu vực</div>
                <Select style={{ width: '100%' }} placeholder="Chọn khu vực" value={location || undefined} onChange={setLocation} allowClear>
                    {REGIONS.map(r => <Option key={r} value={r}>{r}</Option>)}
                </Select>
            </div>

            <div>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Hãng xe</div>
                <Select style={{ width: '100%' }} placeholder="Chọn hãng" value={brand || undefined} onChange={setBrand} allowClear>
                    {BRANDS.map(b => <Option key={b} value={b}>{b}</Option>)}
                </Select>
            </div>

            <div>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Loại xe</div>
                <Select style={{ width: '100%' }} placeholder="Chọn loại xe" value={type || undefined} onChange={setType} allowClear>
                    {TYPES.map(t => <Option key={t} value={t}>{t}</Option>)}
                </Select>
            </div>

            <div>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Số chỗ</div>
                <Radio.Group value={seat} onChange={e => setSeat(e.target.value)} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <Radio value="">Tất cả</Radio>
                    <Radio value={4}>4 chỗ</Radio>
                    <Radio value={5}>5 chỗ</Radio>
                    <Radio value={7}>7 chỗ</Radio>
                </Radio.Group>
            </div>

            <div>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Truyền động</div>
                <Radio.Group value={transmission} onChange={e => setTransmission(e.target.value)} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <Radio value="">Tất cả</Radio>
                    <Radio value="automatic">Số tự động</Radio>
                    <Radio value="manual">Số sàn</Radio>
                </Radio.Group>
            </div>

            <div>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Nhiên liệu</div>
                <Radio.Group value={fuel} onChange={e => setFuel(e.target.value)} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <Radio value="">Tất cả</Radio>
                    <Radio value="xang">Xăng</Radio>
                    <Radio value="dien">Điện</Radio>
                    <Radio value="hybrid">Hybrid</Radio>
                </Radio.Group>
            </div>
        </div>
    );

    // Component đầy đủ (dùng trong Drawer mobile)
    const FilterSidebar = ({ inDrawer = false }) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Bộ lọc</h3>
                <span onClick={resetFilters} style={{ fontSize: 13, color: '#16A34A', cursor: 'pointer', fontWeight: 600 }}>Xóa lọc</span>
            </div>
            <FilterSidebarInner />
            <Button type="primary" block size="large" onClick={() => setDrawerVis(false)} style={{ background: '#16A34A', borderRadius: 8, marginTop: 10, flexShrink: 0 }}>Xem {total} kết quả</Button>
        </div>
    );

    return (
        <div style={{ minHeight: '100vh', background: '#F9FAFB', display: 'flex', flexDirection: 'column' }}>
            {/* Simple Top Nav */}
            <header style={{ background: '#fff', borderBottom: '1px solid #E5E7EB', padding: '16px 24px', position: 'sticky', top: 0, zIndex: 50 }}>
                <div style={{ maxWidth: 1400, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 24 }}>
                    <div onClick={() => navigate('/')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, color: '#4B5563', fontWeight: 600 }}>
                        <ArrowLeft size={20} /> <span className="hidden sm:inline">Trang chủ</span>
                    </div>
                    <Input
                        placeholder="Tìm theo tên xe, ví dụ: Honda CRV..."
                        prefix={<Search size={16} style={{ color: '#9CA3AF' }} />}
                        value={search} onChange={e => setSearch(e.target.value)}
                        style={{ maxWidth: 400, borderRadius: 12, height: 44 }} allowClear
                    />
                    <div style={{ marginLeft: 'auto', display: 'flex', gap: 12 }}>
                        <Select value={sort} onChange={setSort} style={{ width: 160, height: 44 }} options={[
                            { value: 'newest', label: 'Mới nhất' },
                            { value: 'priceAsc', label: 'Giá thấp -> cao' },
                            { value: 'priceDesc', label: 'Giá cao -> thấp' },
                            { value: 'rating', label: 'Đánh giá cao' },
                        ]} />
                        <Button className="lg:hidden" icon={<SlidersHorizontal size={18} />} style={{ height: 44, borderRadius: 12 }} onClick={() => setDrawerVis(true)} />
                    </div>
                </div>
            </header>

            <main style={{ flex: 1, padding: '32px 24px', maxWidth: 1400, margin: '0 auto', width: '100%', display: 'flex', gap: 40, alignItems: 'flex-start' }}>
                {/* Desktop Sidebar — scroll được */}
                <aside
                    className="hidden lg:block"
                    style={{
                        width: 280,
                        flexShrink: 0,
                        position: 'sticky',
                        top: 80,
                        background: '#fff',
                        borderRadius: 20,
                        border: '1px solid #F3F4F6',
                        maxHeight: 'calc(100vh - 120px)',
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                    }}
                >
                    {/* Header cố định */}
                    <div style={{ padding: '20px 24px 0', flexShrink: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Bộ lọc</h3>
                        <span onClick={resetFilters} style={{ fontSize: 13, color: '#16A34A', cursor: 'pointer', fontWeight: 600 }}>Xóa lọc</span>
                    </div>
                    {/* Phần có thể scroll */}
                    <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px 20px', scrollbarWidth: 'thin', scrollbarColor: '#D1D5DB transparent' }}>
                        <FilterSidebarInner />
                    </div>
                </aside>

                {/* Mobile Sidebar (Drawer) */}
                <Drawer title="Bộ lọc" placement="right" onClose={() => setDrawerVis(false)} open={drawerVis} width={300}>
                    <FilterSidebar inDrawer />
                </Drawer>

                {/* Grid */}
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                        <span style={{ fontSize: 16, color: '#4B5563' }}>
                            Tìm thấy <strong style={{ color: '#111827' }}>{total}</strong> xe khả dụng
                        </span>
                        {total > 0 && (
                            <span style={{ fontSize: 13, color: '#9CA3AF' }}>
                                Trang {currentPage}/{Math.ceil(total / PAGE_SIZE)}
                            </span>
                        )}
                    </div>

                    {loading ? (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
                            {Array.from({ length: PAGE_SIZE }).map((_, i) => <Skeleton.Image key={i} active style={{ width: '100%', height: 260 }} />)}
                        </div>
                    ) : vehicles.length === 0 ? (
                        <div style={{ background: '#fff', borderRadius: 20, padding: 60, textAlign: 'center', border: '1px solid #E5E7EB' }}>
                            <Empty description={<span style={{ fontSize: 16, color: '#6B7280' }}>Không tìm thấy xe phù hợp tiêu chí</span>} />
                            <Button type="primary" onClick={resetFilters} style={{ background: '#16A34A', marginTop: 16 }}>Xóa bộ lọc</Button>
                        </div>
                    ) : (
                        <>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
                                {pagedVehicles.map(car => <VehicleCard key={car._id} car={car} />)}
                            </div>

                            {/* Pagination bar */}
                            {total > PAGE_SIZE && (
                                <div
                                    style={{
                                        marginTop: 40,
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        gap: 16,
                                        flexWrap: 'wrap',
                                        padding: '24px 0',
                                        borderTop: '1px solid #E5E7EB',
                                    }}
                                >
                                    <span style={{ fontSize: 13, color: '#6B7280' }}>
                                        Hiển thị <strong style={{ color: '#111827' }}>{(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, total)}</strong>{' '}
                                        trong <strong style={{ color: '#111827' }}>{total}</strong> xe
                                    </span>
                                    <Pagination
                                        current={currentPage}
                                        total={total}
                                        pageSize={PAGE_SIZE}
                                        onChange={(page) => {
                                            setCurrentPage(page);
                                            window.scrollTo({ top: 0, behavior: 'smooth' });
                                        }}
                                        showSizeChanger={false}
                                        showQuickJumper={total > PAGE_SIZE * 5}
                                    />
                                </div>
                            )}
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
