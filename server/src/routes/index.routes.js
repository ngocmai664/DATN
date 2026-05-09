const userRoutes = require('./users.routes');
const providerRoutes = require('./provider.routes');
const vehicleRoutes = require('./vehicle.routes');
const bookingRoutes = require('./booking.routes');
const reviewRoutes = require('./review.routes');
const favoriteRoutes = require('./favorite.routes');
const walletRoutes = require('./wallet.routes');
const contactRoutes = require('./contact.routes');
const voucherRoutes = require('./voucher.routes');
const notificationRoutes = require('./notification.routes');
const aiRoutes = require('./ai.routes');
const chatRoutes = require('./chat.routes');
const statsRoutes = require('./stats.routes');

function routes(app) {
    app.use('/api/users', userRoutes);
    app.use('/api/providers', providerRoutes);
    app.use('/api/vehicles', vehicleRoutes);
    app.use('/api/bookings', bookingRoutes);
    app.use('/api/reviews', reviewRoutes);
    app.use('/api/favorites', favoriteRoutes);
    app.use('/api/wallet', walletRoutes);
    app.use('/api/contacts', contactRoutes);
    app.use('/api/vouchers', voucherRoutes);
    app.use('/api/notifications', notificationRoutes);
    app.use('/api/ai', aiRoutes);
    app.use('/api/chat', chatRoutes);
    app.use('/api/stats', statsRoutes);
}

module.exports = routes;
