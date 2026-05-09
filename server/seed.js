/**
 * seed.js — Tạo 20 nhà cung cấp xe + 20 xe mỗi nhà (400 xe tổng)
 * Chạy: node seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

/* ─── Model imports ─── */
const User     = require('./src/models/users.model');
const Provider = require('./src/models/provider.model');
const Vehicle  = require('./src/models/vehicle.model');

/* ══════════════════════════════════════════
   PROVIDER DATA  (20 nhà cung cấp)
══════════════════════════════════════════ */
const PROVIDERS_DATA = [
    { name: 'Minh Tuấn Auto', region: 'Hà Nội',       address: '45 Trần Duy Hưng, Cầu Giấy, Hà Nội',             phone: '0901234001', email: 'minhtuan.auto@gmail.com',   desc: 'Chuyên cho thuê xe sedan và SUV tại trung tâm Hà Nội.' },
    { name: 'Hùng Phát Rental', region: 'Hà Nội',       address: '12 Nguyễn Trãi, Thanh Xuân, Hà Nội',             phone: '0901234002', email: 'hungphat.rental@gmail.com',  desc: 'Dịch vụ cho thuê xe tự lái uy tín với đội xe mới.' },
    { name: 'Sài Gòn Drive', region: 'Hồ Chí Minh',    address: '88 Đinh Tiên Hoàng, Bình Thạnh, TP.HCM',         phone: '0901234003', email: 'saigon.drive@gmail.com',     desc: 'Đơn vị cho thuê xe lớn nhất TP.HCM, hơn 50 xe.' },
    { name: 'Nam Phương Car', region: 'Hồ Chí Minh',   address: '55 Lý Tự Trọng, Quận 1, TP.HCM',                 phone: '0901234004', email: 'namphuong.car@gmail.com',    desc: 'Xe cao cấp cho doanh nhân và khách VIP.' },
    { name: 'Đà Thành Wheels', region: 'Đà Nẵng',       address: '23 Nguyễn Văn Linh, Hải Châu, Đà Nẵng',          phone: '0901234005', email: 'dathanh.wheels@gmail.com',   desc: 'Chuyên phục vụ khách du lịch tại Đà Nẵng – Hội An.' },
    { name: 'Miền Trung Auto', region: 'Đà Nẵng',       address: '5 Trần Phú, Hải Châu, Đà Nẵng',                  phone: '0901234006', email: 'mientrung.auto@gmail.com',   desc: 'Thuê xe theo ngày, theo tuần với giá cạnh tranh.' },
    { name: 'Hải Cảng Rental', region: 'Hải Phòng',     address: '100 Lạch Tray, Ngô Quyền, Hải Phòng',            phone: '0901234007', email: 'haigang.rental@gmail.com',   desc: 'Đội xe đa dạng từ hatchback đến SUV 7 chỗ.' },
    { name: 'Phù Sa Xe Hơi', region: 'Cần Thơ',         address: '18 Trần Văn Hoài, Ninh Kiều, Cần Thơ',           phone: '0901234008', email: 'phuxa.car@gmail.com',        desc: 'Cho thuê xe tự lái khu vực đồng bằng sông Cửu Long.' },
    { name: 'Bình Dương Motor', region: 'Bình Dương',   address: '77 Thủ Khoa Huân, Thủ Dầu Một, Bình Dương',      phone: '0901234009', email: 'binhduong.motor@gmail.com',  desc: 'Xe sạch, giá tốt, giao tận nơi khu vực Bình Dương.' },
    { name: 'Đồng Nai Auto', region: 'Đồng Nai',        address: '34 Phạm Văn Thuận, Biên Hòa, Đồng Nai',          phone: '0901234010', email: 'dongnai.auto@gmail.com',     desc: 'Thuê xe tháng cho công nhân và doanh nghiệp.' },
    { name: 'Hạ Long Rental', region: 'Quảng Ninh',     address: '22 Bạch Đằng, Hạ Long, Quảng Ninh',              phone: '0901234011', email: 'halong.rental@gmail.com',    desc: 'Xe tự lái phục vụ tour Hạ Long và vùng phụ cận.' },
    { name: 'Nha Trang Drive', region: 'Nha Trang',      address: '10 Trần Phú, Lộc Thọ, Nha Trang',                phone: '0901234012', email: 'nhatrang.drive@gmail.com',   desc: 'Cho thuê xe du lịch ven biển Nha Trang.' },
    { name: 'Cố Đô Motor', region: 'Huế',                address: '3 Lê Lợi, Vĩnh Ninh, TP. Huế',                  phone: '0901234013', email: 'coddo.motor@gmail.com',      desc: 'Đơn vị cho thuê xe uy tín tại Cố Đô Huế.' },
    { name: 'Vũng Tàu Car', region: 'Vũng Tàu',         address: '50 Nam Kỳ Khởi Nghĩa, TP. Vũng Tàu',            phone: '0901234014', email: 'vungtau.car@gmail.com',      desc: 'Xe tự lái và có lái phục vụ nghỉ dưỡng Vũng Tàu.' },
    { name: 'Tây Nguyên Wheels', region: 'Buôn Ma Thuột', address: '15 Lý Thái Tổ, TP. Buôn Ma Thuột',             phone: '0901234015', email: 'tayguyen.wheels@gmail.com',  desc: 'Xe địa hình và SUV phục vụ vùng cao nguyên.' },
    { name: 'Đà Lạt Auto', region: 'Đà Lạt',            address: '8 Nguyễn Thị Minh Khai, Đà Lạt, Lâm Đồng',      phone: '0901234016', email: 'dalat.auto@gmail.com',       desc: 'Thuê xe tham quan Đà Lạt – giá theo nhóm.' },
    { name: 'Long An Rental', region: 'Long An',         address: '60 Hùng Vương, Tân An, Long An',                 phone: '0901234017', email: 'longan.rental@gmail.com',    desc: 'Cho thuê xe khu công nghiệp Long An và TPHCM.' },
    { name: 'Thiên Đường Car', region: 'Hà Nội',        address: '92 Xuân Thủy, Cầu Giấy, Hà Nội',                 phone: '0901234018', email: 'thienduong.car@gmail.com',   desc: 'Xe sang trọng cho sự kiện, cưới hỏi, hội nghị.' },
    { name: 'Phú Quốc Drive', region: 'Hồ Chí Minh',   address: '20 Đường 30/4, Dương Đông, Phú Quốc',            phone: '0901234019', email: 'phuquoc.drive@gmail.com',    desc: 'Xe tự lái khám phá đảo ngọc Phú Quốc.' },
    { name: 'Smart Car VN', region: 'Hồ Chí Minh',      address: '14 Đinh Bộ Lĩnh, Bình Thạnh, TP.HCM',            phone: '0901234020', email: 'smartcar.vn@gmail.com',      desc: 'Cho thuê xe điện và hybrid thân thiện môi trường.' },
];

/* ══════════════════════════════════════════
   VEHICLE TEMPLATES  (20 xe mỗi nhà)
══════════════════════════════════════════ */
const VEHICLE_TEMPLATES = [
    { name: 'Toyota Camry 2.5Q', brand: 'Toyota', type: 'Sedan', seat: 5, transmission: 'automatic', fuel: 'xang', year: 2023, color: 'Trắng Ngọc', pricePerDay: 950000, discount: 0 },
    { name: 'Toyota Fortuner 2.8', brand: 'Toyota', type: 'SUV', seat: 7, transmission: 'automatic', fuel: 'xang', year: 2022, color: 'Đen', pricePerDay: 1300000, discount: 5 },
    { name: 'Toyota Vios 1.5G', brand: 'Toyota', type: 'Sedan', seat: 5, transmission: 'automatic', fuel: 'xang', year: 2022, color: 'Bạc', pricePerDay: 650000, discount: 0 },
    { name: 'Honda CR-V 1.5T', brand: 'Honda', type: 'SUV', seat: 5, transmission: 'automatic', fuel: 'xang', year: 2023, color: 'Bạc Sao', pricePerDay: 1100000, discount: 10 },
    { name: 'Honda City 1.5', brand: 'Honda', type: 'Sedan', seat: 5, transmission: 'automatic', fuel: 'xang', year: 2023, color: 'Xanh Cavansite', pricePerDay: 600000, discount: 0 },
    { name: 'Kia Seltos 1.4T', brand: 'Kia', type: 'SUV', seat: 5, transmission: 'automatic', fuel: 'xang', year: 2023, color: 'Đỏ Aurora', pricePerDay: 800000, discount: 5 },
    { name: 'Kia Morning 1.25', brand: 'Kia', type: 'Hatchback', seat: 4, transmission: 'manual', fuel: 'xang', year: 2022, color: 'Trắng', pricePerDay: 380000, discount: 0 },
    { name: 'Hyundai Tucson 2.0', brand: 'Hyundai', type: 'SUV', seat: 5, transmission: 'automatic', fuel: 'xang', year: 2022, color: 'Xám', pricePerDay: 950000, discount: 0 },
    { name: 'Hyundai Accent 1.4', brand: 'Hyundai', type: 'Sedan', seat: 5, transmission: 'automatic', fuel: 'xang', year: 2023, color: 'Trắng', pricePerDay: 550000, discount: 5 },
    { name: 'Mazda CX-5 2.5', brand: 'Mazda', type: 'SUV', seat: 5, transmission: 'automatic', fuel: 'xang', year: 2023, color: 'Đỏ Soul', pricePerDay: 1050000, discount: 0 },
    { name: 'Mazda 3 2.0', brand: 'Mazda', type: 'Sedan', seat: 5, transmission: 'automatic', fuel: 'xang', year: 2022, color: 'Xanh Polymetal', pricePerDay: 720000, discount: 10 },
    { name: 'Ford Ranger 2.0', brand: 'Ford', type: 'Truck', seat: 5, transmission: 'automatic', fuel: 'xang', year: 2022, color: 'Đen', pricePerDay: 1100000, discount: 5 },
    { name: 'Ford Everest 2.0', brand: 'Ford', type: 'SUV', seat: 7, transmission: 'automatic', fuel: 'xang', year: 2023, color: 'Xám Meteor', pricePerDay: 1400000, discount: 0 },
    { name: 'Mitsubishi Xpander 1.5', brand: 'Mitsubishi', type: 'Van', seat: 7, transmission: 'automatic', fuel: 'xang', year: 2022, color: 'Bạc', pricePerDay: 750000, discount: 0 },
    { name: 'Mitsubishi Outlander 2.0', brand: 'Mitsubishi', type: 'SUV', seat: 5, transmission: 'automatic', fuel: 'xang', year: 2022, color: 'Trắng', pricePerDay: 900000, discount: 5 },
    { name: 'VinFast Lux A2.0', brand: 'VinFast', type: 'Sedan', seat: 5, transmission: 'automatic', fuel: 'xang', year: 2023, color: 'Trắng', pricePerDay: 850000, discount: 15 },
    { name: 'VinFast VF8', brand: 'VinFast', type: 'SUV', seat: 5, transmission: 'automatic', fuel: 'dien', year: 2023, color: 'Xanh', pricePerDay: 1200000, discount: 10 },
    { name: 'Mercedes C200', brand: 'Mercedes', type: 'Sedan', seat: 5, transmission: 'automatic', fuel: 'xang', year: 2022, color: 'Đen', pricePerDay: 2500000, discount: 0 },
    { name: 'BMW 320i', brand: 'BMW', type: 'Sedan', seat: 5, transmission: 'automatic', fuel: 'xang', year: 2022, color: 'Trắng Alpine', pricePerDay: 2800000, discount: 0 },
    { name: 'Suzuki Ertiga 1.5', brand: 'Suzuki', type: 'Van', seat: 7, transmission: 'automatic', fuel: 'xang', year: 2022, color: 'Bạc', pricePerDay: 620000, discount: 5 },
];

/* placeholder thumbnails từ Unsplash (xe hơi) */
const THUMBNAILS = [
    'https://images.unsplash.com/photo-1542362567-b07e54358753?w=600',
    'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600',
    'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=600',
    'https://images.unsplash.com/photo-1590362891991-f776e747a588?w=600',
    'https://images.unsplash.com/photo-1546614042-7df3c24c9e5d?w=600',
    'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600',
    'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=600',
    'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=600',
    'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=600',
    'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=600',
];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

async function seed() {
    /* ─── Connect ─── */
    await mongoose.connect(process.env.CONNECT_DB, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('✅ MongoDB connected');

    /* ─── Clear old seed data ─── */
    console.log('🗑  Clearing old seed data...');
    await Vehicle.deleteMany({});
    await Provider.deleteMany({});
    await User.deleteMany({ email: /@seedcar\.vn$/ });

    const hashedPw = await bcrypt.hash('Seed@123456', 10);

    let totalVehicles = 0;

    for (let i = 0; i < PROVIDERS_DATA.length; i++) {
        const p = PROVIDERS_DATA[i];

        /* 1. Tạo user */
        const user = await User.create({
            fullName: p.name,
            email: p.email.replace('@gmail.com', '@seedcar.vn'), // tránh trùng email thật
            password: hashedPw,
            isProvider: true,
            providerStatus: 'approved',
            phone: p.phone,
            address: p.address,
            typeLogin: 'email',
        });

        /* 2. Tạo provider (approved) */
        const provider = await Provider.create({
            userId: user._id,
            name: p.name,
            phone: p.phone,
            email: user.email,
            address: p.address,
            region: p.region,
            description: p.desc,
            status: 'approved',
        });

        /* 3. Tạo 20 xe cho provider */
        const vehicleDocs = VEHICLE_TEMPLATES.map((t, vi) => ({
            ...t,
            provider: provider._id,
            location: p.region,
            description: `${t.name} - ${p.desc}`,
            thumbnail: THUMBNAILS[(i * 3 + vi) % THUMBNAILS.length],
            images: [],
            status: pick(['available', 'available', 'available', 'booked', 'maintenance']),
            rating: parseFloat((3.5 + Math.random() * 1.5).toFixed(1)),
            totalReviews: rand(0, 120),
            totalBookings: rand(0, 200),
            views: rand(50, 2000),
            isFeatured: vi < 3, // 3 xe đầu của mỗi nhà là featured
            isActive: true,
        }));

        await Vehicle.insertMany(vehicleDocs);
        totalVehicles += vehicleDocs.length;

        console.log(`  [${i + 1}/20] ✅ ${p.name} (${p.region}) — ${vehicleDocs.length} xe`);
    }

    console.log(`\n🎉 Done! Tổng cộng: 20 nhà cung cấp, ${totalVehicles} xe`);
    console.log('   Mật khẩu tất cả tài khoản: Seed@123456');
    console.log('   Email pattern: <tên>@seedcar.vn\n');
    await mongoose.disconnect();
}

seed().catch(err => {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
});
