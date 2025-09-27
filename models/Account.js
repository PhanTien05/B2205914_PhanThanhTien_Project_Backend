const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const AccountSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            match: [/^\S+@\S+\.\S+$/, 'Email không hợp lệ']
        },
        password: { type: String, required: true },
        role: { type: String, enum: ['user', 'admin'], default: 'user' },
        refId: { type: mongoose.Schema.Types.ObjectId, required: true },
        refModel: { type: String, enum: ['User', 'Staff'], required: true }
    },
    { timestamps: true }
);

// Hash password trước khi lưu
AccountSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

// So sánh mật khẩu khi login
AccountSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('Account', AccountSchema);
