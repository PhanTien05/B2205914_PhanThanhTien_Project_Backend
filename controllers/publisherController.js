// ---------------------------------------------------------------------------------------------
// Tên dự án: Website Quản lý Thư viện Trực tuyến
// Mô tả: API thêm, sửa, xóa, lấy danh sách nhà xuất bản.
// ---------------------------------------------------------------------------------------------
// @author  Nguyễn Nhật Hồng Phước
// @mssv    B2308385
// @date    27/07/2025
// ---------------------------------------------------------------------------------------------

const mongoose = require("mongoose");
const Publisher = require("../models/Publisher");
const Book = require("../models/Book");

// 📌 Thêm NXB
const createPublisher = async (req, res) => {
    try {
        const { maNXB, tenNXB } = req.body;

        // Kiểm tra trùng mã
        const exists = await Publisher.findOne({ maNXB });
        if (exists) {
            return res.status(400).json({ message: "Mã NXB đã tồn tại" });
        }

        const newPublisher = new Publisher(req.body);
        await newPublisher.save();
        res.status(201).json(newPublisher);
    } catch (error) {
        console.error(error);
        res.status(400).json({ message: "Không thể tạo nhà xuất bản" });
    }
};

// 📌 Lấy tất cả NXB
const getAllPublishers = async (req, res) => {
    try {
        const publishers = await Publisher.find();
        res.status(200).json(publishers);
    } catch (error) {
        console.error(error);
        res
            .status(500)
            .json({ message: "Lỗi khi lấy danh sách nhà xuất bản" });
    }
};

// 📌 Cập nhật NXB
const updatePublisher = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "ID nhà xuất bản không hợp lệ" });
        }

        const updatedPublisher = await Publisher.findByIdAndUpdate(id, req.body, {
            new: true,
        });

        if (!updatedPublisher) {
            return res
                .status(404)
                .json({ message: "Không tìm thấy nhà xuất bản" });
        }

        res.status(200).json(updatedPublisher);
    } catch (error) {
        console.error(error);
        res.status(400).json({ message: "Không thể cập nhật nhà xuất bản" });
    }
};

// 📌 Xóa NXB
const deletePublisher = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "ID nhà xuất bản không hợp lệ" });
        }

        // Kiểm tra ràng buộc với Book
        const booksWithPublisher = await Book.find({ maNXB: id });
        if (booksWithPublisher.length > 0) {
            return res.status(400).json({
                message:
                    "Không thể xóa nhà xuất bản này vì đang có sách thuộc NXB này.",
            });
        }

        const deletedPublisher = await Publisher.findByIdAndDelete(id);
        if (!deletedPublisher) {
            return res.status(404).json({ message: "Không tìm thấy nhà xuất bản" });
        }

        res.status(200).json({ message: "Nhà xuất bản đã được xóa thành công" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Lỗi khi xóa nhà xuất bản" });
    }
};

module.exports = {
    createPublisher,
    getAllPublishers,
    updatePublisher,
    deletePublisher,
};
