const Coupon = require("../models/couponModel");
const expressAsyncHandler = require("express-async-handler");
const validateMongoDbId = require("../utils/validateMongodbId");


// create coupon
const createCoupon = expressAsyncHandler(async (req, res) => {
    try {
      const newCoupon = await Coupon.create(req.body);
      res.json({
        status: 200,
        message: "Coupon created successfully",
        data: newCoupon,
      });
    } catch (error) {
      throw new Error(error);
    }
})

//update coupon
const updateCoupon = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    validateMongoDbId(id);
    try {
      const updatedCoupon = await Coupon.findByIdAndUpdate(id, req.body, {
        new: true,
      });
      res.json({
        status: 200,
        message: "Coupon updated successfully",
        data: updatedCoupon,
      });
    } catch (error) {
      throw new Error(error);
    }
  })

//get a coupon
const getCoupon = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    validateMongoDbId(id);
    try {
      const coupon = await Coupon.findById(id);
      res.json({
        status: 200,
        message: "Coupon fetched successfully",
        data: coupon,
      });
    } catch (error) {
      throw new Error(error);
    }
  })

//get all coupons
const getAllCoupons = expressAsyncHandler(async (req, res) => {
    try {
      const coupons = await Coupon.find();
      res.json({
        status: 200,
        message: "Coupons fetched successfully",
        data: coupons,
      });
    } catch (error) {
      throw new Error(error);
    }
  })    

//delete a coupon
const deleteCoupon = expressAsyncHandler(async (req, res) => {
    const { id } = req.params;
    validateMongoDbId(id);
    try {
      const deletedCoupon = await Coupon.findByIdAndDelete(id);
      res.json({
        status: 200,
        message: "Coupon deleted successfully",
        data: deletedCoupon,
      });
    } catch (error) {
      throw new Error(error);
    }
  })


module.exports = {createCoupon, updateCoupon, getCoupon, getAllCoupons, deleteCoupon}