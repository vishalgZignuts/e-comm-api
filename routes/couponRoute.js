const express = require("express");
const { authMiddleware, isAdmin } = require("../middlewares/authMiddleware");
const { createCoupon, updateCoupon, getAllCoupons, getCoupon, deleteCoupon } = require("../controllers/couponCtrl");

const router = express.Router();


router.post("/", authMiddleware, isAdmin, createCoupon);
router.put("/:id", authMiddleware, isAdmin, updateCoupon);
router.get("/", authMiddleware, isAdmin, getAllCoupons);
router.get("/:id", authMiddleware, getCoupon);
router.delete("/:id", authMiddleware, isAdmin, deleteCoupon);


module.exports = router;

