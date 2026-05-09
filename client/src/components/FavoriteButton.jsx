import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { message } from 'antd';
import { requestToggleFavorite, requestCheckFavorite } from '../config/FavoriteRequest';
import { useStore } from '../hooks/useStore.jsx';

/**
 * FavoriteButton
 * Props:
 *   vehicleId   – required
 *   size        – icon size (default 20)
 *   style       – extra wrapper style
 *   className   – extra className
 *   defaultIsFav – initial state if already known (optional)
 */
export default function FavoriteButton({ vehicleId, size = 20, style = {}, className = '', defaultIsFav }) {
    const { dataUser } = useStore();
    const [isFav, setIsFav] = useState(defaultIsFav ?? false);
    const [loading, setLoading] = useState(false);

    /* If defaultIsFav is not provided, fetch from API */
    useEffect(() => {
        if (defaultIsFav !== undefined) { setIsFav(defaultIsFav); return; }
        if (!dataUser || !vehicleId) return;
        requestCheckFavorite(vehicleId)
            .then(res => setIsFav(res.metadata?.isFavorite ?? false))
            .catch(() => {});
    }, [vehicleId, dataUser, defaultIsFav]);

    const handleClick = async (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (!dataUser) { message.warning('Bạn cần đăng nhập để lưu yêu thích'); return; }
        if (loading) return;
        try {
            setLoading(true);
            const res = await requestToggleFavorite(vehicleId);
            const added = res.metadata?.action === 'added';
            setIsFav(added);
            message.open({
                type: 'success',
                content: added ? 'Đã thêm vào yêu thích' : 'Đã xóa khỏi yêu thích',
                duration: 1.5,
            });
        } catch {
            message.error('Có lỗi xảy ra');
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            onClick={handleClick}
            className={className}
            title={isFav ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
            style={{
                background: isFav ? '#FEF2F2' : 'rgba(255,255,255,0.9)',
                border: isFav ? '1.5px solid #FCA5A5' : '1.5px solid #E5E7EB',
                borderRadius: '50%',
                width: size + 20,
                height: size + 20,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s',
                outline: 'none',
                backdropFilter: 'blur(4px)',
                ...style,
            }}
        >
            <Heart
                size={size}
                fill={isFav ? '#EF4444' : 'none'}
                color={isFav ? '#EF4444' : '#6B7280'}
                style={{ transition: 'all 0.2s', transform: isFav ? 'scale(1.15)' : 'scale(1)' }}
            />
        </button>
    );
}
