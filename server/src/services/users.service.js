const modelUser = require('../models/users.model');
const modelApiKey = require('../models/apiKey.model');
// const modelOtp = require('../models/otp.model');
// const modelMessageChatbot = require('../models/messageChatbot.model');
// const { askHotelAssistant } = require('../utils/chatbot');

const { createToken, createRefreshToken, createApiKey, verifyToken } = require('../utils/jwt');
const { jwtDecode } = require('jwt-decode');
const jwt = require('jsonwebtoken');

const { ConflictRequestError, BadRequestError } = require('../core/error.response');

const otpGenerator = require('otp-generator');
const bcrypt = require('bcrypt');
const CryptoJS = require('crypto-js');
const SendMailForgotPassword = require('../utils/sendMailForgotPassword');

class UserService {
    async createUser(data) {
        const { fullName, email, password, phone } = data;
        const findUser = await modelUser.findOne({ email });
        if (findUser) {
            throw new ConflictRequestError('Email đã tồn tại');
        }

        const saltRounds = 10;
        const salt = bcrypt.genSaltSync(saltRounds);
        const passwordHash = bcrypt.hashSync(password, salt);

        // Tạo user mới
        const newUser = await modelUser.create({
            fullName,
            email,
            password: passwordHash,
            phone,
            typeLogin: 'email',
        });

        // Tạo API key và token
        await createApiKey(newUser._id);
        const token = await createToken({ id: newUser._id });
        const refreshToken = await createRefreshToken({ id: newUser._id });

        return { token, refreshToken };
    }

    async authUser(id) {
        const findUser = await modelUser.findById(id).lean();
        if (!findUser) {
            throw new BadRequestError('User không tồn tại');
        }
        // Loại bỏ password trước khi mã hoá
        const { password, ...userSafe } = findUser;
        const userString = JSON.stringify(userSafe);
        const auth = CryptoJS.AES.encrypt(userString, process.env.SECRET_CRYPTO).toString();
        return auth;
    }

    async login(data) {
        const { email, password } = data;
        const user = await modelUser.findOne({ email });
        if (!user) {
            throw new BadRequestError('Tài khoản hoặc mật khẩu không chính xác');
        }
        if (user.typeLogin === 'google') {
            throw new BadRequestError('Tài khoản đăng nhập bằng google');
        }

        const checkPassword = bcrypt.compareSync(password, user.password);
        if (!checkPassword) {
            throw new BadRequestError('Tài khoản hoặc mật khẩu không chính xác');
        }
        await createApiKey(user._id);
        const token = await createToken({ id: user._id });
        const refreshToken = await createRefreshToken({ id: user._id });
        return { token, refreshToken };
    }

    async logout(id) {
        await modelApiKey.deleteMany({ userId: id });
        return { status: 200 };
    }

    async refreshToken(refreshToken) {
        const decoded = await verifyToken(refreshToken);

        const user = await modelUser.findOne({ _id: decoded.id });

        const token = await createToken({ id: user._id });
        return { token };
    }

    async getAllUser() {
        const data = await modelUser.find();
        return data;
    }

    async getProviders({ status, search } = {}) {
        const query = {};
        if (status && ['pending', 'approved', 'rejected'].includes(status)) {
            query.status = status;
        }

        // Fetch provider requests populated with user logic
        let data = await modelProviderRequest.find(query).populate('userId', '-password').sort({ createdAt: -1 });

        // Apply search filter in memory if provided, since we are searching the populated user
        if (search) {
            const lowerSearch = search.toLowerCase();
            data = data.filter((req) => {
                const u = req.userId;
                if (!u) return false;
                return (
                    (u.fullName && u.fullName.toLowerCase().includes(lowerSearch)) ||
                    (u.email && u.email.toLowerCase().includes(lowerSearch))
                );
            });
        }
        return data;
    }

    async updateUserAdmin(id, data) {
        const { fullName, email, phone, address, isAdmin, isProvider, typeLogin } = data;
        const user = await modelUser.findOne({ _id: id });
        if (!user) {
            throw new BadRequestError('Tài khoản không tồn tại');
        }
        user.fullName = fullName;
        user.email = email;
        user.phone = phone;
        user.address = address;
        if (isAdmin !== undefined) user.isAdmin = isAdmin;
        if (isProvider !== undefined) user.isProvider = isProvider;
        user.typeLogin = typeLogin;
        await user.save();
        return user;
    }

    async deleteUser(id) {
        const user = await modelUser.findOne({ _id: id });
        if (!user) {
            throw new BadRequestError('Tài khoản không tồn tại');
        }
        await user.deleteOne();
        return user;
    }

    async changePassword(id, data) {
        const { currentPassword, newPassword } = data;
        const user = await modelUser.findOne({ _id: id });
        if (!user) {
            throw new BadRequestError('Người dùng không tồn tại');
        }
        const isPasswordValid = bcrypt.compareSync(currentPassword, user.password);
        if (!isPasswordValid) {
            throw new BadRequestError('Mật khẩu hiện tại không chính xác');
        }
        const saltRounds = 10;
        const salt = bcrypt.genSaltSync(saltRounds);
        const passwordHash = bcrypt.hashSync(newPassword, salt);
        user.password = passwordHash;
        await user.save();
        return user;
    }

    async updateUser(id, data) {
        const { fullName, address, phone, birthDay } = data;
        const user = await modelUser.findById(id);
        if (!user) {
            throw new BadRequestError('Người dùng không tồn tại');
        }
        if (fullName !== undefined) user.fullName = fullName;
        if (address !== undefined) user.address = address;
        if (phone !== undefined) user.phone = phone;
        if (birthDay !== undefined) user.birthDay = birthDay || null;
        await user.save();
        return user;
    }

    async uploadAvatar(id, avatarUrl) {
        const user = await modelUser.findById(id);
        if (!user) {
            throw new BadRequestError('Người dùng không tồn tại');
        }
        user.avatar = avatarUrl;
        await user.save();
        return user;
    }

    async loginGoogle(credential) {
        const dataToken = jwtDecode(credential);
        const user = await modelUser.findOne({ email: dataToken.email });

        if (user) {
            await createApiKey(user._id);
            const token = await createToken({ id: user._id });
            const refreshToken = await createRefreshToken({ id: user._id });
            return { token, refreshToken };
        } else {
            const newUser = await modelUser.create({
                email: dataToken.email,
                typeLogin: 'google',
                fullName: dataToken.name,
            });
            await createApiKey(newUser._id);
            const token = await createToken({ id: newUser._id });
            const refreshToken = await createRefreshToken({ id: newUser._id });
            return { token, refreshToken };
        }
    }

    async forgotPassword(email) {
        const user = await modelUser.findOne({ email });
        if (!user) {
            throw new BadRequestError('Tài khoản không tồn tại');
        }

        const token = jwt.sign({ id: user._id }, process.env.SECRET_CRYPTO, { expiresIn: '5m' });

        const otp = otpGenerator.generate(6, {
            digits: true,
            lowerCaseAlphabets: false,
            upperCaseAlphabets: false,
            specialChars: false,
        });

        const saltRounds = 10;

        const otpHash = bcrypt.hashSync(otp, saltRounds);

        await modelOtp.create({ email: user.email, otp: otpHash });

        await SendMailForgotPassword(user.email, otp);

        return { token, otp };
    }

    async resetPassword(token, otpUser, newPassword) {
        const decoded = jwt.verify(token, process.env.SECRET_CRYPTO);
        const user = await modelUser.findOne({ _id: decoded.id });

        if (!user) {
            throw new BadRequestError('Tài khoản không tồn tại');
        }
        const findOtp = await modelOtp.findOne({ email: user.email }).sort({ createdAt: -1 });

        if (!findOtp) {
            throw new BadRequestError('Mã OTP không hợp lệ');
        }

        const checkOtp = bcrypt.compareSync(otpUser, findOtp.otp);
        if (!checkOtp) {
            throw new BadRequestError('Mã OTP không hợp lệ');
        }
        const saltRounds = 10;
        const salt = bcrypt.genSaltSync(saltRounds);
        const passwordHash = bcrypt.hashSync(newPassword, salt);
        user.password = passwordHash;
        await user.save();
        return user;
    }

    async registerProvider(id) {
        const user = await modelUser.findOne({ _id: id });
        if (!user) throw new BadRequestError('Tài khoản không tồn tại');

        // Check if there is already a pending request
        const existingRequest = await modelProviderRequest.findOne({ userId: id, status: 'pending' });
        if (existingRequest) throw new BadRequestError('Bạn đã gửi yêu cầu và đang chờ duyệt');

        user.providerStatus = 'pending';
        await user.save();

        const request = await modelProviderRequest.create({
            userId: id,
            status: 'pending',
        });

        return request;
    }

    async approveProvider(requestId) {
        const request = await modelProviderRequest.findById(requestId);
        if (!request) throw new BadRequestError('Yêu cầu không tồn tại');

        request.status = 'approved';
        await request.save();

        const user = await modelUser.findById(request.userId);
        if (user) {
            user.isProvider = true;
            user.providerStatus = 'approved';
            await user.save();
        }

        return request;
    }

    async rejectProvider(requestId, note) {
        const request = await modelProviderRequest.findById(requestId);
        if (!request) throw new BadRequestError('Yêu cầu không tồn tại');

        request.status = 'rejected';
        request.note = note || '';
        await request.save();

        const user = await modelUser.findById(request.userId);
        if (user) {
            user.isProvider = false;
            user.providerStatus = 'rejected';
            await user.save();
        }

        return request;
    }

    async chatbot(question, userId) {
        const response = await askHotelAssistant(question);

        await modelMessageChatbot.create({
            userId: userId,
            sender: 'user',
            content: question,
        });

        await modelMessageChatbot.create({
            userId: userId,
            sender: 'bot',
            content: response,
        });

        return response;
    }

    async getMessageChatbot(userId) {
        const messageChatbot = await modelMessageChatbot.find({ userId });
        return messageChatbot;
    }

    // KYC Upload
    async uploadKyc(userId, files) {
        const user = await modelUser.findById(userId);
        if (!user) throw new BadRequestError('Người dùng không tồn tại');

        if (!files || !files.idCardFront || !files.idCardBack || !files.drivingLicense) {
            throw new BadRequestError('Vui lòng tải lên đầy đủ 3 mặt ảnh xác thực');
        }

        const { uploadToCloudinary } = require('../utils/cloudinaryUpload');

        const [frontUrl, backUrl, licenseUrl] = await Promise.all([
            uploadToCloudinary(files.idCardFront[0].buffer, 'kyc-docs'),
            uploadToCloudinary(files.idCardBack[0].buffer, 'kyc-docs'),
            uploadToCloudinary(files.drivingLicense[0].buffer, 'kyc-docs'),
        ]);

        user.idCardFront = frontUrl;
        user.idCardBack = backUrl;
        user.drivingLicense = licenseUrl;
        user.kycStatus = 'pending';
        user.kycNote = '';
        await user.save();
        return user;
    }

    async getKycRequests() {
        return await modelUser.find({ kycStatus: 'pending' }).select('-password -favorites').sort({ updatedAt: -1 });
    }

    async approveKyc(userId) {
        const user = await modelUser.findById(userId);
        if (!user) throw new BadRequestError('Người dùng không tồn tại');
        user.kycStatus = 'approved';
        await user.save();
        return user;
    }

    async rejectKyc(userId, note) {
        const user = await modelUser.findById(userId);
        if (!user) throw new BadRequestError('Người dùng không tồn tại');
        user.kycStatus = 'rejected';
        user.kycNote = note || 'Ảnh mờ hoặc không hợp lệ';
        await user.save();
        return user;
    }
}

module.exports = new UserService();
