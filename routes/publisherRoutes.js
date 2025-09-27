const express = require('express');
const router = express.Router();
const {
    createPublisher,
    getAllPublishers,
    deletePublisher,
    updatePublisher
} = require('../controllers/publisherController');

const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

// 📌 Public: ai cũng xem được danh sách
router.get('/', getAllPublishers);

// 📌 Admin: chỉ admin mới được thêm, sửa, xóa
router.post('/', verifyToken, isAdmin, createPublisher);
router.put('/:id', verifyToken, isAdmin, updatePublisher);
router.delete('/:id', verifyToken, isAdmin, deletePublisher);

module.exports = router;
