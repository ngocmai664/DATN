import { useState, useEffect } from 'react';
import { Skeleton } from 'antd';
import { MapPin, Car, Star, ArrowRight } from 'lucide-react';
import { requestGetAllProvidersPublic } from '../config/ProviderRequest';

const AVATAR_COLORS = [
    ['#16A34A','#DCFCE7'], ['#2563EB','#DBEAFE'], ['#7C3AED','#EDE9FE'],
    ['#EA580C','#FFEDD5'], ['#0891B2','#CFFAFE'], ['#BE185D','#FCE7F3'],
];

function ProviderCard({ provider, index }) {
    const [hovered, setHovered] = useState(false);
    const [color, bg] = AVATAR_COLORS[index % AVATAR_COLORS.length];
    const initial = provider.name?.[0]?.toUpperCase() ?? 'P';

    return (
        <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
                background: '#fff',
                borderRadius: 20,
                padding: '24px 22px',
                border: `1.5px solid ${hovered ? color + '44' : '#F3F4F6'}`,
                boxShadow: hovered ? `0 12px 32px ${color}18` : '0 2px 8px rgba(0,0,0,0.04)',
                transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
                transition: 'all 0.26s ease',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
            }}
        >
            {/* Avatar + name */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 22, fontWeight: 900, color }}>
                    {initial}
                </div>
                <div style={{ minWidth: 0 }}>
                    <p style={{ margin: 0, fontWeight: 800, fontSize: 15, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {provider.name}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 3 }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E', display: 'inline-block' }} />
                        <span style={{ fontSize: 12, color: '#6B7280' }}>Đã xác minh</span>
                    </div>
                </div>
            </div>

            {/* Region + cars */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={13} style={{ color: '#9CA3AF', flexShrink: 0 }} />
                    <span style={{ fontSize: 13, color: '#4B5563', fontWeight: 500 }}>{provider.region}</span>
                </div>
                {provider.description && (
                    <p style={{ margin: 0, fontSize: 12, color: '#9CA3AF', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {provider.description}
                    </p>
                )}
            </div>

            {/* Footer */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 12, borderTop: '1px solid #F3F4F6', marginTop: 'auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: bg, borderRadius: 8, padding: '4px 10px' }}>
                    <Car size={13} style={{ color }} />
                    <span style={{ fontSize: 12, fontWeight: 700, color }}>Xem xe</span>
                </div>
                <ArrowRight size={16} style={{ color: '#D1D5DB', transition: 'transform 0.2s', transform: hovered ? 'translateX(4px)' : 'none' }} />
            </div>
        </div>
    );
}

function ProviderSkeleton() {
    return (
        <div style={{ background: '#fff', borderRadius: 20, padding: 24, border: '1px solid #F3F4F6' }}>
            <Skeleton avatar active paragraph={{ rows: 2 }} />
        </div>
    );
}

export default function ProvidersSection() {
    const [providers, setProviders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        requestGetAllProvidersPublic()
            .then(res => {
                // API returns list of approved providers
                const list = res.data?.metadata ?? res.data?.providers ?? [];
                setProviders(Array.isArray(list) ? list : []);
            })
            .catch(() => setProviders([]))
            .finally(() => setLoading(false));
    }, []);

    if (!loading && providers.length === 0) return null;

    return (
        <section style={{ padding: '72px 24px', background: '#fff' }}>
            <div style={{ maxWidth: 1400, margin: '0 auto' }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 40, flexWrap: 'wrap', gap: 12 }}>
                    <div>
                        <span style={{ display: 'inline-block', padding: '4px 14px', borderRadius: 99, background: '#EFF6FF', color: '#2563EB', fontSize: 12, fontWeight: 700, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '1.5px' }}>
                            Đối tác tin cậy
                        </span>
                        <h2 style={{ fontSize: 36, fontWeight: 900, color: '#111827', margin: 0, letterSpacing: '-0.5px' }}>
                            Nhà cung cấp <span style={{ color: '#16A34A' }}>hàng đầu</span>
                        </h2>
                        <p style={{ margin: '8px 0 0', fontSize: 15, color: '#6B7280' }}>
                            {providers.length > 0 ? `${providers.length} đối tác đã xác minh trên khắp Việt Nam` : 'Các đối tác đã được xem xét và chấp thuận bởi hệ thống'}
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                        {['Uy tín', 'Toàn quốc', 'Xác minh'].map(tag => (
                            <span key={tag} style={{ fontSize: 12, color: '#6B7280', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 99, padding: '4px 12px', fontWeight: 500 }}>
                                {tag}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
                    {loading
                        ? Array.from({ length: 8 }).map((_, i) => <ProviderSkeleton key={i} />)
                        : providers.slice(0, 20).map((p, i) => <ProviderCard key={p._id} provider={p} index={i} />)
                    }
                </div>
            </div>
        </section>
    );
}
