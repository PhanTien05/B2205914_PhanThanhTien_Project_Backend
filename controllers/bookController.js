// /**
//  * ---------------------------------------------------------------------------------------------
//  * Tên dự án: Website Quản lý Thư viện Trực tuyến
//  * ---------------------------------------------------------------------------------------------
//  * Mô tả: API thêm, sửa, xóa, lấy sách theo mã, lấy tất cả sách, lấy sách số lượng = 0.
//  *
//  * @author  Nguyễn Nhật Hồng Phước
//  * @mssv    B2308385
//  * @date    27/07/2025
//  *
//  * @copyright (c) 2025 Nguyễn Nhật Hồng Phước. All rights reserved.
//  * ---------------------------------------------------------------------------------------------
//  */
const mongoose = require("mongoose");
const Book = require("../models/Book");
const Borrow = require("../models/Borrow");

// Lấy tất cả sách
const getAllBooks = async (req, res) => {
    try {
        const books = await Book.find().populate("maNXB", "tenNXB maNXB");
        res.status(200).json(books);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Đã xảy ra lỗi máy chủ" });
    }
};

// Lấy sách theo mã
const getBookByMaSach = async (req, res) => {
    try {
        const book = await Book.findOne({
            maSach: Number(req.params.maSach),
        }).populate("maNXB");

        if (!book) {
            return res.status(404).json({ message: "Không tìm thấy sách theo mã" });
        }

        res.status(200).json(book);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Lỗi khi lấy sách theo mã" });
    }
};

// Thêm sách
const createBook = async (req, res) => {
    try {
        const { maSach } = req.body;

        const existed = await Book.findOne({ maSach });
        if (existed) {
            return res.status(400).json({ message: "Mã sách đã tồn tại" });
        }

        const newBook = new Book(req.body);
        await newBook.save();

        res.status(201).json(newBook);
    } catch (error) {
        console.error(error);
        res.status(400).json({ message: error.message || "Không thể thêm sách" });
    }
};

// Cập nhật sách
const updateBook = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "ID sách không hợp lệ" });
        }

        const updatedBook = await Book.findByIdAndUpdate(id, req.body, {
            new: true,
        });

        if (!updatedBook) {
            return res
                .status(404)
                .json({ message: "Không tìm thấy sách để cập nhật" });
        }

        res.status(200).json(updatedBook);
    } catch (error) {
        console.error(error);
        res.status(400).json({ message: "Không thể cập nhật sách" });
    }
};

// Xóa sách
const deleteBook = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "ID sách không hợp lệ" });
        }

        const activeBorrows = await Borrow.find({
            bookId: id,
            status: "Đang mượn",
        });

        if (activeBorrows.length > 0) {
            return res
                .status(400)
                .json({ message: "Không thể xóa sách này vì đang có người mượn." });
        }

        const deletedBook = await Book.findByIdAndDelete(id);

        if (!deletedBook) {
            return res.status(404).json({ message: "Không tìm thấy sách để xóa" });
        }

        res.status(200).json({ message: "Sách đã được xóa thành công" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Lỗi khi xóa sách" });
    }
};

// Lấy sách hết số lượng
const getOutOfStockBooks = async (req, res) => {
    try {
        const outOfStockBooks = await Book.find({ soQuyen: 0 }).populate(
            "maNXB",
            "tenNXB"
        );
        res.status(200).json(outOfStockBooks);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Lỗi khi lấy danh sách sách đã hết" });
    }
};

module.exports = {
    getAllBooks,
    getBookByMaSach,
    createBook,
    updateBook,
    deleteBook,
    getOutOfStockBooks,
};
