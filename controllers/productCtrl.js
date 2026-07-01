const Product = require("../models/productModel");
const User = require("../models/userModel");

const asyncHandler = require("express-async-handler");
const slugify = require("slugify");

//create a product
const createProduct = asyncHandler(async (req, res) => {
  try {
    if (req.body.title) {
      req.body.slug = slugify(req.body.title);
    }
    const newProduct = await Product.create(req.body);
    res.json(newProduct);
  } catch (error) {
    throw new Error(error);
  }
});

//update a product
const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  console.log("id", id);
  try {
    if (req.body.title) {
      req.body.slug = slugify(req.body.title);
    }
    const updateProduct = await Product.findOneAndUpdate(
      { _id: id },
      req.body,
      {
        new: true,
      },
    );
    console.log("product", updateProduct);
    res.json(updateProduct);
  } catch (error) {
    throw new Error(error);
  }
});

//delete a product
const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  try {
    const deleteProduct = await Product.findOneAndDelete({ _id: id });
    res.json(deleteProduct);
  } catch (error) {
    throw new Error(error);
  }
});

//get a product
const getaProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  try {
    const findProduct = await Product.findById(id);
    res.json(findProduct);
  } catch (error) {
    throw new Error(error);
  }
});

//get all products
const getAllProduct = asyncHandler(async (req, res) => {
  // console.log(req.query)
  try {
    // 1.
    // const getallProducts = await Product.find({
    //   brand: req.query.brand,
    //   category: req.query.category,
    // });
    // 2.
    // const getallProducts = await Product.where("category").equals(
    //   req.query.category
    // );
    // 3.
    //  const getallProducts = await Product.find(queryObj);

    //filteringg
    const queryObj = { ...req.query };
    const excludeField = ["page", "sort", "limit", "fields"];
    excludeField.forEach((el) => delete queryObj[el]);

    // Case-insensitive search for name
    ["title", "brand", "category"].forEach((field) => {
      if (queryObj[field]) {
        queryObj[field] = {
          $regex: queryObj[field],
          $options: "i",
        };
      }
    });

    // console.log(queryObj, req.query);
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`);
    // console.log(JSON.parse(queryStr))
    let query = Product.find(JSON.parse(queryStr));

    //sorting
    if (req.query.sort) {
      const sortBy = req.query.sort.split(",").join(" ");
      query = query.sort(sortBy);
    } else {
      query = query.sort("-createdAt");
    }

    //limiting the fields. // like see only those seleceted fields
    if (req.query.fields) {
      const fields = req.query.fields.split(",").join(" ");
      query = query.select(fields);
    } else {
      query = query.select("-__v"); //it is mongoDB internal operataion field
    }

    //pagination
    const page = req.query.page;
    const limit = req.query.limit;
    const skip = (page - 1) * limit;
    query = query.skip(skip).limit(limit);
    if (req.query.page) {
      const productCount = await Product.countDocuments();
      if (skip >= productCount)
        return res.json({ data: [], message: "This page does not exist" });
      // if (skip >= productCount) throw new Error("This page does not exist");
    }

    const product = await query;
    res.json(product);
  } catch (error) {
    throw new Error(error);
  }
});

//add to wishlist
const addToWishlist = asyncHandler(async (req, res) => {
  const { _id } = req.user;
  const { productId } = req.body;

  const user = await User.findById(_id);
  const alreadyAdded = user.wishlist.find((id) => id.toString() === productId);
  if (alreadyAdded) {
    let user = await User.findByIdAndUpdate(
      _id,
      {
        $pull: { wishlist: productId },
      },
      {
        new: true,
      },
    );
    return res.json({
      status: 200,
      message: "Product removed from wishlist",
      data: user,
    });
  } else {
    let user = await User.findByIdAndUpdate(
      _id,
      {
        $push: { wishlist: productId },
      },
      {
        new: true,
      },
    );
    return res.json({
      status: 200,
      message: "Product added to wishlist",
      data: user,
    });
  }
});

// rate product
const rating = asyncHandler(async (req, res) => {
  const { _id } = req.user;
  const { star, productId, comment } = req.body;
  try {
    const product = await Product.findById(productId);
    console.log("product: ", product);
    let alreadyRated = product.ratings.find(
      (userId) => userId.postedby?.toString() === _id.toString(),
    );
    if (alreadyRated) {
      const updateRating = await Product.updateOne(
        {
          _id: productId,
          "ratings.postedby": _id,
          // ratings: { $elemMatch: alreadyRated },
        },
        {
          $set: { "ratings.$.star": star, "ratings.$.comment": comment },
        },
        {
          new: true,
        },
      );

      res.json({
        status: 200,
        message: "Product rating updated successfully",
        data: updateRating,
      });
    } else {
      const rateProduct = await Product.findByIdAndUpdate(
        productId,
        {
          $push: {
            ratings: {
              star: star,
              postedby: _id,
              comment: comment,
            },
          },
        },
        { new: true },
      );
      // console.log(rateProduct);
      res.json({
        status: 200,
        message: "Product rated successfully",
        data: rateProduct,
      });
    }

    const getAllRatings = await Product.findById(productId);
    let totalRating = getAllRatings.ratings.length;
    let ratingSum = getAllRatings.ratings
      .map((item) => item.star)
      .reduce((prev, curr) => prev + curr, 0);

    let actualRating = Math.round(ratingSum / totalRating);

    const finalProduct = await Product.findByIdAndUpdate(
      productId,
      {
        totalRating: actualRating,
      },
      { new: true },
    );

    res.json({
      status: 200,
      message: "Product rating updated successfully",
      data: finalProduct,
    });
  } catch (error) {
    throw new Error(error);
  }
});

//upload product images
const uploadImages = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    const uploader = (path) => cloudinaryUploadImg(path, "images");
    const urls = [];
    const files = req.files;
    for (const file of files) {
      const { path } = file;
      const newPath = await uploader(path);
      urls.push(newPath);
      fs.unlinkSync(path);
    }
    const findProduct = await Product.findByIdAndUpdate(
      id,
      {
        images: urls.map((file) => {
          return file;
        }),
      },
      {
        new: true,
      },
    );
    res.json({
      status: 200,
      message: "Product images uploaded successfully",
      data: findProduct,
    });
  } catch (error) {
    throw new Error(error);
  }
});

module.exports = {
  createProduct,
  getaProduct,
  getAllProduct,
  updateProduct,
  deleteProduct,
  addToWishlist,
  rating,
  uploadImages
};
