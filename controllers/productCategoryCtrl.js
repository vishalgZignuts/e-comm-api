const ProductCategory = require("../models/productCategoryModel");
const asyncHandler = require("express-async-handler");
const validateMongoDbId = require("../utils/validateMongodbId");


//create a category
const createCategory = asyncHandler(async (req, res) => {
    try {
      const newCategory = await ProductCategory.create(req.body);
      res.json({
        status: 200,
        message: "Product Category created successfully",
        data: newCategory,
      });
    } catch (error) {
      throw new Error(error);
    }
  });

  //update a category
  const updateCategory = asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateMongoDbId(id);
    try {
      const updatedCategory = await ProductCategory.findByIdAndUpdate(id, req.body, {
        new: true,
      });
      res.json({
        status: 200,
        message: "Product Category updated successfully",
        data: updatedCategory,
      });
    } catch (error) {
      throw new Error(error);
    }
  });

  //get a category
  const getCategory = asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateMongoDbId(id);
    try {
      const category = await ProductCategory.findById(id).select("_id title");
      res.json({
        status: 200,
        message: "Product Category fetched successfully",
        data: category,
      });
    } catch (error) {
      throw new Error(error);
    }
  });

  //get all categories
  const getAllCategories = asyncHandler(async (req, res) => {
    try {
      const categories = await ProductCategory.find().select("_id title");
      res.json({
        status: 200,
        message: "Product Categories fetched successfully",
        data: categories,
      });
    } catch (error) {
      throw new Error(error);
    }
  });

  //delete a category
  const deleteCategory = asyncHandler(async (req, res) => {
    const { id } = req.params;
    validateMongoDbId(id);
    try {
      const deletedCategory = await ProductCategory.findByIdAndDelete(id);
      res.json({
        status: 200,
        message: "Product Category deleted successfully",
        data: "",
      });
    } catch (error) {
      throw new Error(error);
    }
  });


module.exports = { createCategory, updateCategory, deleteCategory, getCategory,getAllCategories };