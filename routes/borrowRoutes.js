const express = require("express");
const router = express.Router();

const {
    createBorrow,
    getAllBorrows,
    getBorrowHistoryByUser,
    markAsReturned,
    deleteBorrow,
} = require("../controllers/borrowController");

const { verifyToken, isAdmin } = require("../middleware/authMiddleware");

// User mượn sách
router.post("/", verifyToken, createBorrow);

// User xem lịch sử mượn sách của chính mình (từ token)
router.get("/me", verifyToken, getBorrowHistoryByUser);

// Admin xem tất cả phiếu mượn
router.get("/", verifyToken, isAdmin, getAllBorrows);

// Admin đánh dấu đã trả
router.patch("/return/:id", verifyToken, isAdmin, markAsReturned);

// Admin xóa phiếu mượn
router.delete("/:id", verifyToken, isAdmin, deleteBorrow);

module.exports = router;
