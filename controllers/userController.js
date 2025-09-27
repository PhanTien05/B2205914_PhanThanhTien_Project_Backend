
const mongoose = require("mongoose");
const User = require("../models/User");
const Account = require("../models/Account");

// 📌 Tạo mới user
const createUser = async (req, res) => {
    try {
        const { hoLot, ten, ngaySinh, diaChi, dienThoai } = req.body;

        if (!hoLot || !ten) {
            return res.status(400).json({ message: "Họ lót và tên là bắt buộc" });
        }

        const newUser = new User({ hoLot, ten, ngaySinh, diaChi, dienThoai });
        await newUser.save();

        res.status(201).json(newUser);
    } catch (error) {
        console.error("❌ Lỗi tạo người dùng:", error.message);
        res.status(400).json({ message: "Không thể tạo người dùng" });
    }
};

// 📌 Lấy tất cả user
const getAllUsers = async (req, res) => {
    try {
        const users = await User.aggregate([
            {
                $lookup: {
                    from: "accounts",
                    localField: "_id",
                    foreignField: "refId",
                    as: "accountInfo",
                },
            },
            {
                $unwind: {
                    path: "$accountInfo",
                    preserveNullAndEmptyArrays: true,
                },
            },
            {
                $project: {
                    hoLot: 1,
                    ten: 1,
                    ngaySinh: 1,
                    diaChi: 1,
                    dienThoai: 1,
                    email: "$accountInfo.email",
                    role: "$accountInfo.role",
                },
            },
        ]);

        res.status(200).json(users);
    } catch (error) {
        console.error("❌ Lỗi lấy danh sách người dùng:", error.message);
        res.status(500).json({ message: "Không thể lấy danh sách người dùng" });
    }
};

// 📌 Xóa user
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "ID người dùng không hợp lệ" });
        }

        await Account.findOneAndDelete({ refId: id, refModel: "User" });
        const deletedUser = await User.findByIdAndDelete(id);

        if (!deletedUser) {
            return res.status(404).json({ message: "Không tìm thấy người dùng" });
        }

        res.status(200).json({ message: "Người dùng đã được xóa thành công" });
    } catch (error) {
        console.error("❌ Lỗi khi xóa người dùng:", error.message);
        res.status(500).json({ message: "Lỗi khi xóa người dùng" });
    }
};

module.exports = {
    createUser,
    getAllUsers,
    deleteUser,
};
