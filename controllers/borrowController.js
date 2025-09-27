// ---------------------------------------------------------------------------------------------
// Tên dự án: Website Quản lý Thư viện Trực tuyến
// Mô tả: API mượn trả sách, kiểm tra giới hạn mượn, quản lý phiếu mượn.
// ---------------------------------------------------------------------------------------------
// @author  Nguyễn Nhật Hồng Phước
// @mssv    B2308385
// @date    27/07/2025
// ---------------------------------------------------------------------------------------------

const Borrow = require("../models/Borrow");
const Book = require("../models/Book");

// 📌 Tạo phiếu mượn
const createBorrow = async (req, res) => {
    try {
        const { borrowerId, onModel, bookId, ngayTra } = req.body;

        // 1. Lấy tất cả sách người dùng đang mượn
        const currentBorrows = await Borrow.find({
            borrowerId,
            status: "Đang mượn",
        });

        // 2. Kiểm tra số lượng sách tối đa
        if (currentBorrows.length >= 3) {
            return res.status(400).json({
                message:
                    "Bạn đã mượn đủ 3 cuốn sách. Vui lòng trả sách cũ trước khi mượn thêm.",
            });
        }

        // 3. Kiểm tra quá hạn
        const now = new Date();
        const hasOverdueBook = currentBorrows.some(
            (borrow) => borrow.ngayTra && new Date(borrow.ngayTra) < now
        );
        if (hasOverdueBook) {
            return res.status(400).json({
                message:
                    "Bạn có sách đã quá hạn trả. Vui lòng trả sách trước khi mượn thêm.",
            });
        }

        // 4. Kiểm tra tồn kho sách
        const book = await Book.findById(bookId);
        if (!book || book.soQuyen <= 0) {
            return res
                .status(400)
                .json({ message: "Sách đã hết hoặc không tồn tại." });
        }

        // 5. Tạo phiếu mượn
        const newBorrow = new Borrow({ borrowerId, onModel, bookId, ngayTra });
        await newBorrow.save();

        // Giảm số lượng sách
        await Book.findByIdAndUpdate(bookId, { $inc: { soQuyen: -1 } });

        res.status(201).json(newBorrow);
    } catch (error) {
        console.error(error);
        res.status(400).json({ message: "Không thể tạo phiếu mượn sách" });
    }
};

// 📌 Lấy lịch sử mượn của user
const getBorrowHistoryByUser = async (req, res) => {
    try {
        const borrows = await Borrow.find({ borrowerId: req.params.userId })
            .populate("borrowerId")
            .populate("bookId");

        res.status(200).json(borrows);
    } catch (error) {
        console.error(error);
        res
            .status(500)
            .json({ message: "Lỗi khi lấy lịch sử mượn của người dùng" });
    }
};

// 📌 Lấy tất cả phiếu mượn
const getAllBorrows = async (req, res) => {
    try {
        const borrows = await Borrow.find()
            .populate("borrowerId")
            .populate("bookId");
        res.status(200).json(borrows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Lỗi khi lấy danh sách phiếu mượn" });
    }
};

// 📌 Đánh dấu trả sách
const markAsReturned = async (req, res) => {
    try {
        const borrowId = req.params.id;

        const borrow = await Borrow.findById(borrowId);
        if (!borrow) {
            return res.status(404).json({ message: "Không tìm thấy phiếu mượn" });
        }

        // Nếu đã trả thì không cần xử lý nữa
        if (borrow.status === "Đã trả") {
            return res.status(400).json({ message: "Phiếu mượn đã được trả trước đó" });
        }

        borrow.status = "Đã trả";
        borrow.ngayThucTra = new Date();
        await borrow.save();

        // Tăng lại số lượng sách
        await Book.findByIdAndUpdate(borrow.bookId, { $inc: { soQuyen: 1 } });

        res.status(200).json(borrow);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Lỗi khi cập nhật trạng thái phiếu mượn" });
    }
};

// 📌 Xóa phiếu mượn
const deleteBorrow = async (req, res) => {
    try {
        const borrow = await Borrow.findById(req.params.id);

        if (!borrow) {
            return res.status(404).json({ message: "Không tìm thấy phiếu mượn" });
        }

        if (borrow.status === "Đang mượn") {
            return res
                .status(400)
                .json({ message: "Không thể xóa phiếu mượn khi sách chưa được trả" });
        }

        await Borrow.findByIdAndDelete(req.params.id);

        res.status(200).json({ message: "Đã xóa phiếu mượn thành công" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Lỗi khi xóa phiếu mượn" });
    }
};

module.exports = {
    createBorrow,
    getBorrowHistoryByUser,
    getAllBorrows,
    markAsReturned,
    deleteBorrow,
};
