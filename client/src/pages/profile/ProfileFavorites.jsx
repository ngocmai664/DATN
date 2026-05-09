import { useState, useEffect } from 'react';
import { Button, Spin, Empty, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { requestGetFavorites, requestToggleFavorite } from '../../config/FavoriteRequest';

function FavVehicleCard({ car, onView, onToggle }) {
    const [removing, setRemoving] = useState(false);
    const PLACEHOLDER_CAR = 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600&auto=format&fit=crop&q=80';
    const img = car.thumbnail && car.thumbnail !== 'placeholder' ? car.thumbnail : PLACEHOLDER_CAR;
    const discounted = car.discount > 0 ? Math.round(car.pricePerDay * (1 - car.discount / 100)) : car.pricePerDay;

    const handleRemove = async (e) => {
        e.stopPropagation();
        try {
            setRemoving(true);
            await requestToggleFavorite(car._id);
            onToggle?.();
        } catch {
            message.error('Có lỗi xảy ra');
        } finally {
            setRemoving(false);
        }
    };

    return (
        <div
            onClick={onView}
            style={{
                background: '#fff',
                borderRadius: 16,
                border: '1px solid #F3F4F6',
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                cursor: 'pointer',
                transition: 'box-shadow 0.2s',
                position: 'relative',
            }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.10)'}
            onMouseLeave={e => e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)'}
        >
            {/* Thumbnail */}
            <div style={{ position: 'relative', height: 140, overflow: 'hidden' }}>
                <img src={img} alt={car.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                {/* Discount badge */}
                {car.discount > 0 && (
                    <span style={{ position: 'absolute', top: 10, left: 10, background: '#DC2626', color: '#fff', fontSize: 11, fontWeight: 800, padding: '3px 8px', borderRadius: 99 }}>
                        -{car.discount}%
                    </span>
                )}
                {/* Remove fav button */}
                <button
                    onClick={handleRemove}
                    style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(255,255,255,0.9)', border: '1.5px solid #FCA5A5', borderRadius: '50%', width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                >
                    <Heart size={16} fill="#EF4444" color="#EF4444" />
                </button>
            </div>

            {/* Info */}
            <div style={{ padding: '14px 16px' }}>
                <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>
                    {car.brand} · {car.type}
                </div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#111827', marginBottom: 8, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {car.name}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 16, fontWeight: 900, color: '#16A34A' }}>{discounted.toLocaleString()}đ<span style={{ fontSize: 12, fontWeight: 500, color: '#9CA3AF' }}>/ngày</span></span>
                    {car.rating > 0 && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 12, fontWeight: 700, color: '#A16207', background: '#FEF9C3', padding: '2px 8px', borderRadius: 8 }}>
                            ★ {car.rating.toFixed(1)}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function ProfileFavorites() {
    const navigate = useNavigate();
    const [favorites, setFavorites] = useState([]);
    const [loadingFavs, setLoadingFavs] = useState(false);

    const loadFavorites = () => {
        setLoadingFavs(true);
        requestGetFavorites()
            .then((res) => setFavorites(res.metadata ?? []))
            .catch(() => setFavorites([]))
            .finally(() => setLoadingFavs(false));
    };

    useEffect(() => {
        loadFavorites();
    }, []);

    return (
        <div>
            <h2 style={{ margin: '0 0 24px', fontSize: 22, fontWeight: 800 }}>Xe yêu thích</h2>
            {loadingFavs ? (
                <div style={{ textAlign: 'center', padding: 80 }}>
                    <Spin size="large" />
                </div>
            ) : favorites.length === 0 ? (
                <div
                    style={{
                        background: '#fff',
                        borderRadius: 20,
                        padding: 60,
                        textAlign: 'center',
                        border: '1px solid #F3F4F6',
                    }}
                >
                    <Empty
                        description={
                            <span style={{ fontSize: 15, color: '#9CA3AF' }}>
                                Bạn chưa yêu thích xe nào
                            </span>
                        }
                    />
                    <Button
                        type="primary"
                        onClick={() => navigate('/vehicles')}
                        style={{ marginTop: 16, background: '#16A34A', borderRadius: 10 }}
                    >
                        Khám phá xe ngay
                    </Button>
                </div>
            ) : (
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                        gap: 20,
                    }}
                >
                    {favorites.map((car) => (
                        <FavVehicleCard
                            key={car._id}
                            car={car}
                            onToggle={loadFavorites}
                            onView={() => navigate(`/vehicle/${car._id}`)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
