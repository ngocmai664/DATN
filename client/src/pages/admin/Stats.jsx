import { useState, useEffect } from 'react';
import { Spin, Segmented } from 'antd';
import {
    BarChart,
    Bar,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import {
    TrendingUp,
    TrendingDown,
    Users,
    Car,
    CalendarCheck,
    Star,
    Building2,
    DollarSign,
    Clock,
    CheckCircle2,
    XCircle,
    AlertCircle,
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import {
    requestGetStatsOverview,
    requestGetRevenueChart,
    requestGetBookingStatus,
    requestGetUserGrowth,
    requestGetVehicleStats,
    requestGetProviderStats,
    requestGetRatingDistribution,
} from '../../config/StatsRequest';

/* ─── COLORS ─── */
const PALETTE = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#EC4899', '#14B8A6'];
const STATUS_COLORS = {
    pending: '#F59E0B',
    confirmed: '#3B82F6',
    preparing: '#8B5CF6',
    in_progress: '#10B981',
    completed: '#22C55E',
    cancelled: '#EF4444',
};

/* ─── HELPERS ─── */
const fmt = (n) => new Intl.NumberFormat('vi-VN').format(n ?? 0);
const fmtM = (n) => {
    if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
    return String(n ?? 0);
};

/* ─── KPI CARD ─── */
function KpiCard({ icon, label, value, sub, growth, color }) {
    const up = growth >= 0;
    return (
        <div
            style={{
                background: '#fff',
                borderRadius: 16,
                padding: '20px 24px',
                boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
                border: '1px solid #F1F5F9',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
            }}
        >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div
                    style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: color + '15',
                    }}
                >
                    <span style={{ color }}>{icon}</span>
                </div>
                {growth !== undefined && (
                    <span
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 3,
                            fontSize: 12,
                            fontWeight: 700,
                            color: up ? '#22C55E' : '#EF4444',
                            background: up ? '#F0FDF4' : '#FEF2F2',
                            padding: '3px 8px',
                            borderRadius: 20,
                        }}
                    >
                        {up ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                        {Math.abs(growth).toFixed(1)}%
                    </span>
                )}
            </div>
            <div>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#111827', lineHeight: 1.2 }}>{value}</div>
                <div style={{ fontSize: 13, color: '#6B7280', marginTop: 2, fontWeight: 500 }}>{label}</div>
                {sub && <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2 }}>{sub}</div>}
            </div>
        </div>
    );
}

/* ─── SECTION HEADER ─── */
function SectionTitle({ children }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <div style={{ width: 3, height: 18, borderRadius: 99, background: '#6366F1' }} />
            <span style={{ fontSize: 16, fontWeight: 800, color: '#111827' }}>{children}</span>
        </div>
    );
}

/* ─── CHART CARD ─── */
function ChartCard({ title, children, span = 1 }) {
    return (
        <div
            style={{
                background: '#fff',
                borderRadius: 16,
                padding: '20px 24px',
                boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
                border: '1px solid #F1F5F9',
                gridColumn: `span ${span}`,
            }}
        >
            <div style={{ fontSize: 14, fontWeight: 700, color: '#374151', marginBottom: 16 }}>{title}</div>
            {children}
        </div>
    );
}

/* ─── CUSTOM TOOLTIP ─── */
function RevenueTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    return (
        <div style={{ background: '#1E293B', borderRadius: 10, padding: '10px 14px', color: '#fff', fontSize: 12 }}>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>{label}</div>
            <div style={{ color: '#A5F3FC' }}>Doanh thu: {fmt(payload[0]?.value)} ₫</div>
            <div style={{ color: '#86EFAC' }}>Đơn: {payload[1]?.value}</div>
        </div>
    );
}

export default function Stats() {
    const [loading, setLoading] = useState(true);
    const [overview, setOverview] = useState(null);
    const [revenueChart, setRevenueChart] = useState([]);
    const [bookingStatus, setBookingStatus] = useState([]);
    const [userGrowth, setUserGrowth] = useState([]);
    const [vehicleStats, setVehicleStats] = useState(null);
    const [providerStats, setProviderStats] = useState(null);
    const [ratingDist, setRatingDist] = useState([]);
    const [revenueMonths, setRevenueMonths] = useState(12);

    const fetchAll = async () => {
        setLoading(true);
        try {
            const [ov, rv, bs, ug, vs, ps, rd] = await Promise.all([
                requestGetStatsOverview(),
                requestGetRevenueChart(revenueMonths),
                requestGetBookingStatus(),
                requestGetUserGrowth(6),
                requestGetVehicleStats(),
                requestGetProviderStats(),
                requestGetRatingDistribution(),
            ]);
            setOverview(ov.data.metadata);
            setRevenueChart(rv.data.metadata);
            setBookingStatus(bs.data.metadata);
            setUserGrowth(ug.data.metadata);
            setVehicleStats(vs.data.metadata);
            setProviderStats(ps.data.metadata);
            setRatingDist(rd.data.metadata);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAll();
    }, [revenueMonths]);

    if (loading)
        return (
            <AdminLayout>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
                    <Spin size="large" tip="Đang tải dữ liệu thống kê..." />
                </div>
            </AdminLayout>
        );

    const totalBookingStatuses = bookingStatus.reduce((s, d) => s + d.count, 0) || 1;

    return (
        <AdminLayout>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 28, margin: '0 auto' }}>
                {/* ── Header ── */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 12,
                    }}
                >
                    <div>
                        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 900, color: '#111827' }}>
                            Tổng quan hệ thống
                        </h1>
                        <p style={{ margin: 0, color: '#6B7280', fontSize: 13, marginTop: 3 }}>
                            Dữ liệu thống kê thời gian thực từ cơ sở dữ liệu
                        </p>
                    </div>
                    <button
                        onClick={fetchAll}
                        style={{
                            padding: '9px 18px',
                            borderRadius: 10,
                            border: '1px solid #E5E7EB',
                            background: '#fff',
                            cursor: 'pointer',
                            fontSize: 13,
                            fontWeight: 600,
                            color: '#6366F1',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                        }}
                    >
                        ↻ Làm mới
                    </button>
                </div>

                {/* ── KPI Grid ── */}
                <section>
                    <SectionTitle>Chỉ số tổng quan</SectionTitle>
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                            gap: 16,
                        }}
                    >
                        <KpiCard
                            icon={<DollarSign size={20} />}
                            label="Tổng doanh thu"
                            value={`${fmtM(overview?.totalRevenue)} ₫`}
                            sub={`Tháng này: ${fmtM(overview?.revenueThisMonth)} ₫`}
                            growth={overview?.revenueGrowth}
                            color="#6366F1"
                        />
                        <KpiCard
                            icon={<CalendarCheck size={20} />}
                            label="Tổng đơn thuê"
                            value={fmt(overview?.totalBookings)}
                            sub={`Tháng này: ${fmt(overview?.bookingsThisMonth)}`}
                            growth={overview?.bookGrowth}
                            color="#10B981"
                        />
                        <KpiCard
                            icon={<Users size={20} />}
                            label="Người dùng"
                            value={fmt(overview?.totalUsers)}
                            sub={`Tháng này: +${fmt(overview?.newUsersThisMonth)}`}
                            growth={overview?.userGrowth}
                            color="#F59E0B"
                        />
                        <KpiCard
                            icon={<Building2 size={20} />}
                            label="Nhà cung cấp"
                            value={fmt(overview?.totalProviders)}
                            sub={
                                overview?.pendingProviders
                                    ? `${overview.pendingProviders} chờ duyệt`
                                    : 'Đã duyệt tất cả'
                            }
                            color="#8B5CF6"
                        />
                        <KpiCard
                            icon={<Car size={20} />}
                            label="Xe trên hệ thống"
                            value={fmt(overview?.totalVehicles)}
                            sub={`${fmt(overview?.activeVehicles)} đang hoạt động`}
                            color="#06B6D4"
                        />
                        <KpiCard
                            icon={<Star size={20} />}
                            label="Đánh giá"
                            value={`${overview?.avgRating} ⭐`}
                            sub={`${fmt(overview?.totalReviews)} lượt đánh giá`}
                            color="#F59E0B"
                        />
                        <KpiCard
                            icon={<AlertCircle size={20} />}
                            label="Yêu cầu rút tiền"
                            value={fmt(overview?.pendingWithdrawals)}
                            sub="Đang chờ xử lý"
                            color="#EF4444"
                        />
                    </div>
                </section>

                {/* ── Revenue + User Growth ── */}
                <section>
                    <SectionTitle>Doanh thu & Tăng trưởng người dùng</SectionTitle>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
                        <ChartCard
                            title={
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <span>Doanh thu theo tháng</span>
                                    <Segmented
                                        options={[
                                            { label: '6 tháng', value: 6 },
                                            { label: '12 tháng', value: 12 },
                                        ]}
                                        value={revenueMonths}
                                        onChange={setRevenueMonths}
                                        size="small"
                                    />
                                </div>
                            }
                        >
                            <ResponsiveContainer width="100%" height={260}>
                                <BarChart data={revenueChart} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                                    <YAxis tickFormatter={fmtM} tick={{ fontSize: 11 }} width={50} />
                                    <Tooltip content={<RevenueTooltip />} />
                                    <Bar dataKey="revenue" name="Doanh thu" fill="#6366F1" radius={[6, 6, 0, 0]} />
                                    <Bar
                                        dataKey="count"
                                        name="Đơn"
                                        fill="#A5B4FC"
                                        radius={[6, 6, 0, 0]}
                                        yAxisId={1}
                                        hide
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartCard>

                        <ChartCard title="Người dùng mới theo tháng">
                            <ResponsiveContainer width="100%" height={260}>
                                <LineChart data={userGrowth} margin={{ top: 5, right: 15, left: 0, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                                    <YAxis tick={{ fontSize: 11 }} width={35} />
                                    <Tooltip formatter={(v) => [v, 'Người dùng mới']} />
                                    <Line
                                        type="monotone"
                                        dataKey="count"
                                        name="Người dùng"
                                        stroke="#10B981"
                                        strokeWidth={2.5}
                                        dot={{ r: 4, fill: '#10B981' }}
                                        activeDot={{ r: 6 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    </div>
                </section>

                {/* ── Booking Status + Rating ── */}
                <section>
                    <SectionTitle>Trạng thái đơn & Đánh giá</SectionTitle>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                        {/* Booking donut */}
                        <ChartCard title="Phân bổ trạng thái đơn">
                            <ResponsiveContainer width="100%" height={220}>
                                <PieChart>
                                    <Pie
                                        data={bookingStatus}
                                        dataKey="count"
                                        nameKey="label"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={55}
                                        outerRadius={85}
                                        paddingAngle={3}
                                    >
                                        {bookingStatus.map((d, i) => (
                                            <Cell key={d.status} fill={STATUS_COLORS[d.status] || PALETTE[i]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        formatter={(v, n) => [
                                            `${v} (${((v / totalBookingStatuses) * 100).toFixed(1)}%)`,
                                            n,
                                        ]}
                                    />
                                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </ChartCard>

                        {/* Booking status bars */}
                        <ChartCard title="Số lượng đơn theo trạng thái">
                            <ResponsiveContainer width="100%" height={220}>
                                <BarChart
                                    data={bookingStatus}
                                    layout="vertical"
                                    margin={{ top: 0, right: 20, left: 10, bottom: 0 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                                    <XAxis type="number" tick={{ fontSize: 11 }} />
                                    <YAxis type="category" dataKey="label" tick={{ fontSize: 10 }} width={90} />
                                    <Tooltip />
                                    <Bar dataKey="count" radius={[0, 6, 6, 0]} name="Số đơn">
                                        {bookingStatus.map((d, i) => (
                                            <Cell key={d.status} fill={STATUS_COLORS[d.status] || PALETTE[i]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartCard>

                        {/* Rating distribution */}
                        <ChartCard title="Phân bổ sao đánh giá">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                                {ratingDist.map((d) => {
                                    const total = ratingDist.reduce((s, x) => s + x.count, 0) || 1;
                                    const pct = (d.count / total) * 100;
                                    return (
                                        <div key={d.star} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <span
                                                style={{
                                                    fontSize: 12,
                                                    minWidth: 24,
                                                    fontWeight: 700,
                                                    color: '#374151',
                                                }}
                                            >
                                                {d.star}★
                                            </span>
                                            <div
                                                style={{
                                                    flex: 1,
                                                    height: 20,
                                                    background: '#F1F5F9',
                                                    borderRadius: 6,
                                                    overflow: 'hidden',
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        width: `${pct}%`,
                                                        height: '100%',
                                                        background:
                                                            d.star >= 4
                                                                ? '#22C55E'
                                                                : d.star === 3
                                                                  ? '#F59E0B'
                                                                  : '#EF4444',
                                                        borderRadius: 6,
                                                        transition: 'width 0.6s',
                                                        minWidth: pct > 0 ? 4 : 0,
                                                    }}
                                                />
                                            </div>
                                            <span
                                                style={{
                                                    fontSize: 11,
                                                    color: '#6B7280',
                                                    minWidth: 28,
                                                    textAlign: 'right',
                                                }}
                                            >
                                                {d.count}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </ChartCard>
                    </div>
                </section>

                {/* ── Vehicle Stats ── */}
                {vehicleStats && (
                    <section>
                        <SectionTitle>Thống kê xe</SectionTitle>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr', gap: 16 }}>
                            <ChartCard title="Phân loại xe (loại hình)">
                                <ResponsiveContainer width="100%" height={200}>
                                    <PieChart>
                                        <Pie
                                            data={vehicleStats.byType}
                                            dataKey="count"
                                            nameKey="type"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={75}
                                            paddingAngle={3}
                                            label={({ type, percent }) => `${type} ${(percent * 100).toFixed(0)}%`}
                                            labelLine={false}
                                        >
                                            {vehicleStats.byType.map((_, i) => (
                                                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </ChartCard>

                            <ChartCard title="Phân loại xe (nhiên liệu)">
                                <ResponsiveContainer width="100%" height={200}>
                                    <PieChart>
                                        <Pie
                                            data={vehicleStats.byFuel}
                                            dataKey="count"
                                            nameKey="fuel"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={75}
                                            paddingAngle={3}
                                            label={({ fuel, percent }) => `${fuel} ${(percent * 100).toFixed(0)}%`}
                                            labelLine={false}
                                        >
                                            {vehicleStats.byFuel.map((_, i) => (
                                                <Cell key={i} fill={['#6366F1', '#10B981', '#F59E0B'][i % 3]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </ChartCard>

                            <ChartCard title="Top 5 xe được thuê nhiều nhất">
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                    {vehicleStats.topBookings.map((v, i) => (
                                        <div key={v._id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                            <span
                                                style={{
                                                    width: 28,
                                                    height: 28,
                                                    borderRadius: '50%',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontWeight: 900,
                                                    fontSize: 13,
                                                    background: i === 0 ? '#FEF3C7' : i === 1 ? '#F1F5F9' : '#FFF7ED',
                                                    color: i === 0 ? '#D97706' : i === 1 ? '#6B7280' : '#C2410C',
                                                }}
                                            >
                                                #{i + 1}
                                            </span>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div
                                                    style={{
                                                        fontWeight: 700,
                                                        fontSize: 13,
                                                        color: '#111827',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap',
                                                    }}
                                                >
                                                    {v.name}
                                                </div>
                                                <div style={{ fontSize: 11, color: '#6B7280' }}>
                                                    {v.brand} · {v.type} · {fmt(v.pricePerDay)}đ/ngày
                                                </div>
                                            </div>
                                            <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                                <div style={{ fontWeight: 800, color: '#6366F1', fontSize: 14 }}>
                                                    {v.totalBookings}
                                                </div>
                                                <div style={{ fontSize: 10, color: '#9CA3AF' }}>đơn</div>
                                            </div>
                                            <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                                <div style={{ fontWeight: 700, color: '#F59E0B', fontSize: 13 }}>
                                                    ⭐ {v.rating?.toFixed(1)}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </ChartCard>
                        </div>
                    </section>
                )}

                {/* ── Provider Stats ── */}
                {providerStats && (
                    <section>
                        <SectionTitle>Thống kê nhà cung cấp</SectionTitle>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16 }}>
                            <ChartCard title="Phân bổ khu vực (top 10)">
                                <ResponsiveContainer width="100%" height={260}>
                                    <BarChart
                                        data={providerStats.byRegion}
                                        layout="vertical"
                                        margin={{ top: 0, right: 20, left: 0, bottom: 0 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                                        <XAxis type="number" tick={{ fontSize: 11 }} />
                                        <YAxis type="category" dataKey="region" tick={{ fontSize: 10 }} width={100} />
                                        <Tooltip />
                                        <Bar dataKey="count" name="Số NCC" fill="#8B5CF6" radius={[0, 6, 6, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </ChartCard>

                            <ChartCard title="Top 5 nhà cung cấp doanh thu cao nhất">
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                    {providerStats.topProviders.map((p, i) => {
                                        const max = providerStats.topProviders[0]?.totalRevenue || 1;
                                        const pct = (p.totalRevenue / max) * 100;
                                        return (
                                            <div key={i}>
                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                        marginBottom: 4,
                                                    }}
                                                >
                                                    <div>
                                                        <span
                                                            style={{ fontWeight: 700, fontSize: 13, color: '#111827' }}
                                                        >
                                                            {p.name}
                                                        </span>
                                                        <span style={{ fontSize: 11, color: '#9CA3AF', marginLeft: 8 }}>
                                                            {p.region}
                                                        </span>
                                                    </div>
                                                    <div style={{ textAlign: 'right' }}>
                                                        <span
                                                            style={{ fontWeight: 800, color: '#10B981', fontSize: 13 }}
                                                        >
                                                            {fmtM(p.totalRevenue)}đ
                                                        </span>
                                                        <span style={{ fontSize: 11, color: '#9CA3AF', marginLeft: 8 }}>
                                                            {p.totalBookings} đơn
                                                        </span>
                                                    </div>
                                                </div>
                                                <div
                                                    style={{
                                                        height: 8,
                                                        background: '#F1F5F9',
                                                        borderRadius: 99,
                                                        overflow: 'hidden',
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            height: '100%',
                                                            borderRadius: 99,
                                                            width: `${pct}%`,
                                                            background: `linear-gradient(90deg, ${PALETTE[i]}, ${PALETTE[i]}99)`,
                                                            transition: 'width 0.8s ease',
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </ChartCard>
                        </div>
                    </section>
                )}
            </div>
        </AdminLayout>
    );
}
