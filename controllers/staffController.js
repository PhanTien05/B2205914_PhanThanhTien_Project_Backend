// ---------------------------------------------------------------------------------------------
// Tên dự án: Website Quản lý Thư viện Trực tuyến
// Mô tả: API quản lý nhân viên (tạo, sửa, xóa, lấy danh sách)
// ---------------------------------------------------------------------------------------------
// @author  Nguyễn Nhật Hồng Phước
// @mssv    B2308385
// @date    27/07/2025
// ---------------------------------------------------------------------------------------------

const mongoose = require("mongoose");
const Staff = require("../models/Staff");
const Account = require("../models/Account");
const bcrypt = require("bcryptjs");

// 📌 Tạo mới nhân viên + account admin
const createAdmin = async (req, res) => {
    const { email, password, hoTenNV, chucVu, diaChi, soDienThoai } = req.body;

    try {
        // Kiểm tra password
        if (!password || password.length < 6) {
            return res
                .status(400)
                .json({ message: "Mật khẩu phải có ít nhất 6 ký tự" });
        }

        // Kiểm tra email
        const accountExists = await Account.findOne({ email });
        if (accountExists) {
            return res.status(400).json({ message: "Email đã được sử dụng" });
        }

        // Tạo hồ sơ nhân viên
        const newStaff = new Staff({ hoTenNV, chucVu, diaChi, soDienThoai });
        await newStaff.save();

        // Hash password & tạo account
        const hashedPassword = await bcrypt.hash(password, 10);
        const newAccount = new Account({
            email,
            password: hashedPassword,
            role: "admin",
            refId: newStaff._id,
            refModel: "Staff",
        });
        await newAccount.save();

        res.status(201).json({ staff: newStaff, account: newAccount });
    } catch (error) {
        console.error("❌ Lỗi khi tạo admin:", error);
        res
            .status(500)
            .json({ message: "Lỗi khi tạo admin mới", error: error.message });
    }
};

// 📌 Cập nhật nhân viên
const updateStaff = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "ID nhân viên không hợp lệ" });
        }

        const updatedStaff = await Staff.findByIdAndUpdate(id, req.body, {
            new: true,
        });

        if (!updatedStaff) {
            return res.status(404).json({ message: "Không tìm thấy nhân viên" });
        }

        res.status(200).json(updatedStaff);
    } catch (error) {
        console.error("❌ Lỗi cập nhật nhân viên:", error);
        res.status(400).json({ message: "Không thể cập nhật nhân viên" });
    }
};

// 📌 Xóa nhân viên + account
const deleteStaff = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "ID nhân viên không hợp lệ" });
        }

        await Account.findOneAndDelete({ refId: id, refModel: "Staff" });
        const deletedStaff = await Staff.findByIdAndDelete(id);

        if (!deletedStaff) {
            return res.status(404).json({ message: "Không tìm thấy nhân viên" });
        }

        res.status(200).json({ message: "Nhân viên đã được xóa thành công" });
    } catch (error) {
        console.error("❌ Lỗi khi xóa nhân viên:", error);
        res.status(500).json({ message: "Lỗi khi xóa nhân viên" });
    }
};

// 📌 Lấy danh sách nhân viên
const getAllStaff = async (req, res) => {
    try {
        const staffList = await Staff.aggregate([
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
                    hoTenNV: 1,
                    chucVu: 1,
                    diaChi: 1,
                    soDienThoai: 1,
                    accountId: "$accountInfo._id",
                    email: "$accountInfo.email",
                    role: "$accountInfo.role",
                },
            },
        ]);

        res.status(200).json(staffList);
    } catch (error) {
        console.error("❌ Lỗi khi lấy danh sách nhân viên:", error);
        res.status(400).json({ message: "Lỗi khi lấy danh sách nhân viên" });
    }
};

module.exports = {
    createAdmin,
    updateStaff,
    deleteStaff,
    getAllStaff,
};
