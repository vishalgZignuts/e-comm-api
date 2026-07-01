const BlogCategory = require("../models/blogCategoryModel");
const asyncHandler = require("express-async-handler");
const validateMongoDbId = require("../utils/validateMongodbId");


//create a category
const createCategory = asyncHandler(async (req, res) => {
    try {
      const newCategory = await BlogCategory.create(req.body);
      res.json({
        status: 200,
        message: "Blog Category created successfully",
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
      const updatedCategory = await BlogCategory.findByIdAndUpdate(id, req.body, {
        new: true,
      });
      res.json({
        status: 200,
        message: "Blog Category updated successfully",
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
      const category = await BlogCategory.findById(id).select("_id title");
      res.json({
        status: 200,
        message: "Blog Category fetched successfully",
        data: category,
      });
    } catch (error) {
      throw new Error(error);
    }
  });

  //get all categories
  const getAllCategories = asyncHandler(async (req, res) => {
    try {
      const categories = await BlogCategory.find().select("_id title");
      res.json({
        status: 200,
        message: "Blog Category Categories fetched successfully",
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
      const deletedCategory = await BlogCategory.findByIdAndDelete(id);
      res.json({
        status: 200,
        message: "Blog Category deleted successfully",
        data: "",
      });
    } catch (error) {
      throw new Error(error);
    }
  });


module.exports = { createCategory, updateCategory, deleteCategory, getCategory,getAllCategories };