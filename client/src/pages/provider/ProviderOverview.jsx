import { useState, useEffect } from 'react';
import { Spin } from 'antd';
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
    ResponsiveContainer,
    Legend,
} from 'recharts';
import { TrendingUp, TrendingDown, Car, CalendarCheck, DollarSign, Star, Clock, CheckCircle2 } from 'lucide-react';
import ProviderLayout from '../../components/ProviderLayout';
import { apiClient } from '../../config/axiosClient';
import dayjs from 'dayjs';

/* ─── COLORS ─── */
const PALETTE = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
const STATUS_COLORS = {
    pending: '#F59E0B',
    confirmed: '#3B82F6',
    preparing: '#8B5CF6',
    in_progress: '#10B981',
    completed: '#22C55E',
    cancelled: '#EF4444',
};
const STATUS_ICONS = {
    pending: <Clock size={12} />,
    confirmed: <CheckCircle2 size={12} />,
    completed: <CheckCircle2 size={12} />,
    cancelled: <CheckCircle2 size={12} />,
};

/* ─── HELPERS ─── */
const fmt = (n) => new Intl.NumberFormat('vi-VN').format(n ?? 0);
const fmtM = (n) => {
    if (!n) return '0';
    if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
    return String(n);
};

/* ─── KPI CARD ─── */
function KpiCard({ icon, label, value, sub, growth, color }) {
    const up = growth >= 0;
    return (
        <div
            style={{
                background: '#fff',
                borderRadius: 16,
                padding: '20px 22px',
                boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
                border: '1px solid #F1F5F9',
            }}
        >
            <div
                style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}
            >
                <div
                    style={{
                        width: 42,
                        height: 42,
                        borderRadius: 12,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: color + '18',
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
            <div style={{ fontSize: 26, fontWeight: 900, color: '#111827', lineHeight: 1.1 }}>{value}</div>
            <div style={{ fontSize: 13, color: '#6B7280', marginTop: 3, fontWeight: 500 }}>{label}</div>
            {sub && <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2 }}>{sub}</div>}
        </div>
    );
}

function SectionTitle({ children }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <div style={{ width: 3, height: 18, borderRadius: 99, background: 'var(--color-primary, #16A34A)' }} />
            <span style={{ fontSize: 15, fontWeight: 800, color: '#111827' }}>{children}</span>
        </div>
    );
}

function ChartCard({ title, children }) {
    return (
        <div
            style={{
                background: '#fff',
                borderRadius: 16,
                padding: '20px 22px',
                boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
                border: '1px solid #F1F5F9',
            }}
        >
            <div style={{ fontSize: 14, fontWeight: 700, color: '#374151', marginBottom: 14 }}>{title}</div>
            {children}
        </div>
    );
}

export default function ProviderOverview() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        apiClient
            .get('/api/stats/provider-overview')
            .then((r) => setData(r.data.metadata))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    if (loading)
        return (
            <ProviderLayout>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
                    <Spin size="large" tip="Đang tải thống kê..." />
                </div>
            </ProviderLayout>
        );

    if (!data)
        return (
            <ProviderLayout>
                <div style={{ textAlign: 'center', padding: 60, color: '#9CA3AF' }}>
                    Không tìm thấy thông tin nhà cung cấp.
                </div>
            </ProviderLayout>
        );

    const { kpi, revenueChart, bookingStatus, ratingDist, topVehicles, recentBookings } = data;
    const totalStatuses = bookingStatus.reduce((s, d) => s + d.count, 0) || 1;

    const statusLabelMap = {
        pending: 'Chờ xác nhận',
        confirmed: 'Đã xác nhận',
        preparing: 'Đang chuẩn bị',
        in_progress: 'Đang thuê',
        completed: 'Hoàn thành',
        cancelled: 'Đã hủy',
    };
    const statusBadge = (status) => (
        <span
            style={{
                padding: '2px 10px',
                borderRadius: 20,
                fontSize: 11,
                fontWeight: 700,
                background: (STATUS_COLORS[status] || '#6B7280') + '18',
                color: STATUS_COLORS[status] || '#6B7280',
            }}
        >
            {statusLabelMap[status] || status}
        </span>
    );

    return (
        <ProviderLayout>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
                {/* Header */}
                <div>
                    <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900, color: '#111827' }}>Tổng quan hoạt động</h1>
                    <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6B7280' }}>
                        Dữ liệu thống kê của tài khoản nhà cung cấp
                    </p>
                </div>

                {/* KPI Cards */}
                <section>
                    <SectionTitle>Chỉ số chính</SectionTitle>
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(5, 1fr)',
                            gap: 14,
                        }}
                    >
                        <KpiCard
                            icon={<DollarSign size={20} />}
                            label="Tổng doanh thu"
                            value={`${fmtM(kpi.totalRevenue)}đ`}
                            sub={`Tháng này: ${fmtM(kpi.revenueThisMonth)}đ`}
                            growth={kpi.revenueGrowth}
                            color="#6366F1"
                        />
                        <KpiCard
                            icon={<CalendarCheck size={20} />}
                            label="Tổng đơn thuê"
                            value={fmt(kpi.totalBookings)}
                            sub={`Tháng này: ${fmt(kpi.bookingsThisMonth)}`}
                            growth={kpi.bookGrowth}
                            color="#10B981"
                        />
                        <KpiCard
                            icon={<Clock size={20} />}
                            label="Đơn đang xử lý"
                            value={fmt(kpi.activeBookings)}
                            sub="Pending / Confirmed / In progress"
                            color="#F59E0B"
                        />
                        <KpiCard
                            icon={<Car size={20} />}
                            label="Số xe của bạn"
                            value={fmt(kpi.totalVehicles)}
                            sub="Đang đăng ký trên hệ thống"
                            color="#06B6D4"
                        />
                        <KpiCard
                            icon={<Star size={20} />}
                            label="Đánh giá trung bình"
                            value={`${kpi.avgRating} ⭐`}
                            sub={`${fmt(kpi.totalReviews)} lượt đánh giá`}
                            color="#F59E0B"
                        />
                    </div>
                </section>

                {/* Revenue Chart + Booking Status */}
                <section>
                    <SectionTitle>Doanh thu & Trạng thái đơn</SectionTitle>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
                        <ChartCard title="Doanh thu 6 tháng gần nhất">
                            <ResponsiveContainer width="100%" height={240}>
                                <BarChart data={revenueChart} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                                    <YAxis tickFormatter={fmtM} tick={{ fontSize: 11 }} width={48} />
                                    <Tooltip
                                        formatter={(v, n) => [
                                            n === 'revenue' ? `${fmt(v)}đ` : v,
                                            n === 'revenue' ? 'Doanh thu' : 'Số đơn',
                                        ]}
                                        contentStyle={{
                                            borderRadius: 10,
                                            border: 'none',
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                        }}
                                    />
                                    <Bar dataKey="revenue" name="revenue" fill="#6366F1" radius={[6, 6, 0, 0]} />
                                    <Bar dataKey="count" name="count" fill="#A5B4FC" radius={[6, 6, 0, 0]} />
                                    <Legend
                                        formatter={(v) => (v === 'revenue' ? 'Doanh thu' : 'Số đơn')}
                                        wrapperStyle={{ fontSize: 12 }}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartCard>

                        <ChartCard title="Phân bổ trạng thái đơn">
                            <ResponsiveContainer width="100%" height={240}>
                                <PieChart>
                                    <Pie
                                        data={bookingStatus}
                                        dataKey="count"
                                        nameKey="label"
                                        cx="50%"
                                        cy="45%"
                                        innerRadius={50}
                                        outerRadius={80}
                                        paddingAngle={3}
                                    >
                                        {bookingStatus.map((d, i) => (
                                            <Cell key={d.status} fill={STATUS_COLORS[d.status] || PALETTE[i]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        formatter={(v, n) => [`${v} (${((v / totalStatuses) * 100).toFixed(1)}%)`, n]}
                                    />
                                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    </div>
                </section>

                {/* Top Vehicles + Rating */}
                <section>
                    <SectionTitle>Xe & Đánh giá</SectionTitle>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <ChartCard title="Top xe được thuê nhiều nhất">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {topVehicles.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: 24, color: '#9CA3AF', fontSize: 13 }}>
                                        Chưa có dữ liệu
                                    </div>
                                ) : (
                                    topVehicles.map((v, i) => (
                                        <div key={v._id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <span
                                                style={{
                                                    width: 26,
                                                    height: 26,
                                                    borderRadius: '50%',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontWeight: 900,
                                                    fontSize: 12,
                                                    flexShrink: 0,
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
                                                    {v.brand} · {fmt(v.pricePerDay)}đ/ngày · ⭐
                                                    {(v.rating || 0).toFixed(1)}
                                                </div>
                                            </div>
                                            <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                                <div style={{ fontWeight: 800, color: '#6366F1', fontSize: 15 }}>
                                                    {v.totalBookings}
                                                </div>
                                                <div style={{ fontSize: 10, color: '#9CA3AF' }}>đơn</div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </ChartCard>

                        <ChartCard title="Phân bổ sao đánh giá">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
                                {ratingDist.map((d) => {
                                    const total = ratingDist.reduce((s, x) => s + x.count, 0) || 1;
                                    const pct = (d.count / total) * 100;
                                    return (
                                        <div key={d.star} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <span
                                                style={{
                                                    fontSize: 12,
                                                    fontWeight: 700,
                                                    color: '#374151',
                                                    minWidth: 22,
                                                }}
                                            >
                                                {d.star}★
                                            </span>
                                            <div
                                                style={{
                                                    flex: 1,
                                                    height: 18,
                                                    background: '#F1F5F9',
                                                    borderRadius: 6,
                                                    overflow: 'hidden',
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        height: '100%',
                                                        borderRadius: 6,
                                                        transition: 'width 0.6s',
                                                        width: `${pct}%`,
                                                        minWidth: pct > 0 ? 4 : 0,
                                                        background:
                                                            d.star >= 4
                                                                ? '#22C55E'
                                                                : d.star === 3
                                                                  ? '#F59E0B'
                                                                  : '#EF4444',
                                                    }}
                                                />
                                            </div>
                                            <span
                                                style={{
                                                    fontSize: 11,
                                                    color: '#6B7280',
                                                    minWidth: 24,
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

                {/* Recent Bookings */}
                <section>
                    <SectionTitle>5 đơn thuê gần nhất</SectionTitle>
                    <div
                        style={{
                            background: '#fff',
                            borderRadius: 16,
                            overflow: 'hidden',
                            border: '1px solid #F1F5F9',
                            boxShadow: '0 1px 8px rgba(0,0,0,0.06)',
                        }}
                    >
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: '#F8FAFC' }}>
                                    {['Xe', 'Khách hàng', 'Thời gian thuê', 'Tổng tiền', 'Trạng thái'].map((h) => (
                                        <th
                                            key={h}
                                            style={{
                                                padding: '12px 16px',
                                                textAlign: 'left',
                                                fontSize: 12,
                                                fontWeight: 700,
                                                color: '#6B7280',
                                                borderBottom: '1px solid #E5E7EB',
                                            }}
                                        >
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {recentBookings.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            style={{ textAlign: 'center', padding: 32, color: '#9CA3AF', fontSize: 13 }}
                                        >
                                            Chưa có đơn thuê nào
                                        </td>
                                    </tr>
                                ) : (
                                    recentBookings.map((b, i) => (
                                        <tr
                                            key={b._id}
                                            style={{
                                                borderBottom:
                                                    i < recentBookings.length - 1 ? '1px solid #F1F5F9' : 'none',
                                            }}
                                        >
                                            <td style={{ padding: '12px 16px' }}>
                                                <div style={{ fontWeight: 700, fontSize: 13, color: '#111827' }}>
                                                    {b.vehicle?.name || '—'}
                                                </div>
                                            </td>
                                            <td style={{ padding: '12px 16px', fontSize: 13, color: '#374151' }}>
                                                {b.user?.fullName || '—'}
                                            </td>
                                            <td style={{ padding: '12px 16px', fontSize: 12, color: '#6B7280' }}>
                                                {dayjs(b.startDate).format('DD/MM')} →{' '}
                                                {dayjs(b.endDate).format('DD/MM/YYYY')}
                                            </td>
                                            <td
                                                style={{
                                                    padding: '12px 16px',
                                                    fontWeight: 700,
                                                    color: '#10B981',
                                                    fontSize: 13,
                                                }}
                                            >
                                                {fmt(b.totalPrice)}đ
                                            </td>
                                            <td style={{ padding: '12px 16px' }}>{statusBadge(b.status)}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </ProviderLayout>
    );
}
