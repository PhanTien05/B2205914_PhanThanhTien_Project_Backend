// ---------------------------------------------------------------------------------------------
// Tên dự án: Website Quản lý Thư viện Trực tuyến
// Mô tả: Router quản lý sách
// ---------------------------------------------------------------------------------------------
// @author  Nguyễn Nhật Hồng Phước
// @mssv    B2308385
// @date    27/07/2025
// ---------------------------------------------------------------------------------------------

const express = require('express');
const {
    getAllBooks,
    getBookByMaSach,
    createBook,
    updateBook,
    deleteBook,
    getOutOfStockBooks
} = require('../controllers/bookController.js');

const router = express.Router();

// Lấy sách hết hàng
router.get('/out-of-stock', getOutOfStockBooks);

// CRUD cơ bản
router.get('/', getAllBooks);
router.post('/', createBook);
router.get('/masach/:maSach', getBookByMaSach);
router.put('/:id', updateBook);
router.delete('/:id', deleteBook);

module.exports = router;
