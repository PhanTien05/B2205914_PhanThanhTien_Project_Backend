
const express = require("express");
const router = express.Router();

const {
    register,
    login,
    getCurrentAccount,
} = require("../controllers/accountController");

const { verifyToken } = require("../middleware/authMiddleware");

// 📌 Đăng ký
router.post("/register", register);

// 📌 Đăng nhập
router.post("/login", login);

// 📌 Lấy account hiện tại (yêu cầu có token)
router.get("/me", verifyToken, getCurrentAccount);

module.exports = router;
