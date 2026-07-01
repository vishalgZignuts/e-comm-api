const Brand = require("../models/brandModel");
const asyncHandler = require("express-async-handler");
const validateMongoDbId = require("../utils/validateMongodbId");


//create a brand
const createBrand = asyncHandler(async (req, res) => {
    try {
      const newBrand = await Brand.create(req.body);
      res.json({
        status: 200,
        message: "Brand created successfully",
        data: newBrand,
      });
    } catch (error) {
      throw new Error(error);
    }
  });

  //update a brand
  const updateBrand = asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateMongoDbId(id);
    try {
      const updatedBrand = await Brand.findByIdAndUpdate(id, req.body, {
        new: true,
      });
      res.json({
        status: 200,
        message: "Brand updated successfully",
        data: updatedBrand,
      });
    } catch (error) {
      throw new Error(error);
    }
  });

  //get a brand
  const getBrand = asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateMongoDbId(id);
    try {
      const brand = await Brand.findById(id).select("_id title");
      res.json({
        status: 200,
        message: "Brand fetched successfully",
        data: brand,
      });
    } catch (error) {
      throw new Error(error);
    }
  });

  //get all brands
  const getAllBrands = asyncHandler(async (req, res) => {
    try {
      const brands = await Brand.find().select("_id title");
      res.json({
        status: 200,
        message: "Brands fetched successfully",
        data: brands,
      });
    } catch (error) {
      throw new Error(error);
    }
  });

  //delete a brand
  const deleteBrand = asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateMongoDbId(id);
    try {
      const deletedBrand = await Brand.findByIdAndDelete(id);
      res.json({
        status: 200,
        message: "Brand deleted successfully",
        data: "",
      });
    } catch (error) {
      throw new Error(error);
    }
  });


module.exports = { createBrand, updateBrand, deleteBrand, getBrand, getAllBrands };