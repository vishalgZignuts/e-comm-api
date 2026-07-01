const Blog = require("../models/blogModel");
const asyncHandler = require("express-async-handler");
const validateMongoDbId = require("../utils/validateMongodbId");

//create a blog
const createBlog = asyncHandler(async (req, res) => {
  try {
    const newBlog = await Blog.create(req.body);
    res.json({
      status: 200,
      message: "Blog created successfully",
      data: newBlog,
    });
  } catch (error) {
    throw new Error(error);
  }
});

//update a blog
const updateBlog = asyncHandler(async (req, res) => {
  const { id } = req.params;
  console.log("id: ", id);
  validateMongoDbId(id);
  try {
    const updatedBlog = await Blog.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    console.log("updatedBlog: ", updatedBlog);
    res.json({
      status: 200,
      message: "Blog updated successfully",
      data: updatedBlog,
    });
  } catch (error) {
    throw new Error(error);
  }
});

//get a blog
const getBlog = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    // 1st approch to populate likes and dislikes with selected columns
    //   const blog = await Blog.findById(id)
    //     .populate({
    //       path: "likes",
    //       select: "-password -refreshToken -__v",
    //     })
    //     .populate({
    //       path: "dislikes",
    //       select: "-password -refreshToken -__v",
    //     });


    // 2nd approch to populate likes and dislikes with selected columns
    const blog = await Blog.findById(id).populate("likes dislikes", "-password -refreshToken -__v");


    await Blog.findByIdAndUpdate(
      id,
      {
        $inc: { numViews: 1 },
      },
      { new: true },
    );
    res.json({
      status: 200,
      message: "Blog fetched successfully",
      data: blog,
    });
  } catch (error) {
    throw new Error(error);
  }
});

//get all blogs
const getAllBlogs = asyncHandler(async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "", new: isNew } = req.query;

    // Search filter
    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    // If ?new=true is passed, return latest 2 blogs
    if (isNew) {
      const blogs = await Blog.find(filter).sort({ createdAt: -1 }).limit(2);

      return res.status(200).json({
        status: 200,
        message: "Latest blogs fetched successfully",
        data: blogs,
      });
    }

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);

    const [blogs, total] = await Promise.all([
      Blog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Blog.countDocuments(filter),
    ]);

    // const query = await Blog.find(filter)
    //     .sort({ createdAt: -1 })
    //     .skip(skip)
    //     .limit(Number(limit));

    res.status(200).json({
      status: 200,
      message: "Blogs fetched successfully",
      data: blogs,
      total,
      // pagination: {
      //     total,
      //     page: Number(page),
      //     limit: Number(limit),
      //     totalPages: Math.ceil(total / limit),
      //     hasNextPage: page * limit < total,
      //     hasPrevPage: page > 1,
      // },
    });
  } catch (error) {
    throw new Error(error);
  }
});

//delete a blog
const deleteBlog = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    const deletedBlog = await Blog.findByIdAndDelete(id);
    res.json({
      status: 200,
      message: "Blog deleted successfully",
      data: "",
    });
  } catch (error) {
    throw new Error(error);
  }
});

//Like a blog

const likeBlog = asyncHandler(async (req, res) => {
  const { blogId } = req.body;
  validateMongoDbId(blogId);

  //Find the blog which you want to like
  const blog = await Blog.findById(blogId);
  if (!blog) {
    return res.status(404).json({ status: "404", message: "Blog not found", data: "" });
  }

  //find the login user
  const loginUserId = req?.user?._id;
  if (!loginUserId) {
    return res.status(404).json({ status: "404", message: "User not found", data: "" });
  }

  //find if the user has liked the blog or not
  const isLiked = blog?.isLiked;
  const alreadyDisliked = blog?.dislikes?.find(
    (id) => id?.toString() === loginUserId?.toString(),
  );

  //if the user has liked the blog, then unlike it
  // const alreadyLiked = blog?.likes?.find(
  //     (id) => id?.toString() === loginUserId?.toString()
  // );

  if (alreadyDisliked) {
    const blog = await Blog.findByIdAndUpdate(
      blogId,
      {
        $pull: { dislikes: loginUserId },
        isDisliked: false,
      },
      { new: true },
    );
    res.json({
      status: 200,
      message: "Blog undisliked successfully",
      data: blog,
    });
  }

  if (isLiked) {
    const blog = await Blog.findByIdAndUpdate(
      blogId,
      {
        $pull: { likes: loginUserId },
        isLiked: false,
      },
      { new: true },
    );
    res.json({
      status: 200,
      message: "Blog unliked successfully",
      data: blog,
    });
  } else {
    const blog = await Blog.findByIdAndUpdate(
      blogId,
      {
        $push: { likes: loginUserId },
        isLiked: true,
      },
      { new: true },
    );
    res.json({
      status: 200,
      message: "Blog liked successfully",
      data: blog,
    });
  }

  // if (isLiked) {
  //     blog.isLiked = false;
  // } else {
  //     blog.isLiked = true;
  // }

  await blog.save();

  //if the user has not liked the blog, then like it
});

// Dislike a blog
const dislikeBlog = asyncHandler(async (req, res) => {
  const { blogId } = req.body;
  validateMongoDbId(blogId);

  //Find the blog which you want to like
  const blog = await Blog.findById(blogId);
  if (!blog) {
    return res.status(404).json({ message: "Blog not found" });
  }

  //find the login user
  const loginUserId = req?.user?._id;
  if (!loginUserId) {
    return res.status(404).json({ message: "User not found" });
  }

  //find if the user has liked the blog or not
  const isDisliked = blog?.isDisliked;
  const alreadyliked = blog?.likes?.find(
    (id) => id?.toString() === loginUserId?.toString(),
  );

  //if the user has liked the blog, then unlike it
  // const alreadyLiked = blog?.likes?.find(
  //     (id) => id?.toString() === loginUserId?.toString()
  // );

  if (alreadyliked) {
    const blog = await Blog.findByIdAndUpdate(
      blogId,
      {
        $pull: { likes: loginUserId },
        isLiked: false,
      },
      { new: true },
    );
    res.json({
      status: 200,
      message: "Blog undisliked successfully",
      data: blog,
    });
  }

  if (isDisliked) {
    const blog = await Blog.findByIdAndUpdate(
      blogId,
      {
        $pull: { dislikes: loginUserId },
        isDisliked: false,
      },
      { new: true },
    );
    res.json({
      status: 200,
      message: "Blog undisliked successfully",
      data: blog,
    });
  } else {
    const blog = await Blog.findByIdAndUpdate(
      blogId,
      {
        $push: { dislikes: loginUserId },
        isDisliked: true,
      },
      { new: true },
    );
    res.json({
      status: 200,
      message: "Blog disliked successfully",
      data: blog,
    });
  }

  // if (isLiked) {
  //     blog.isLiked = false;
  // } else {
  //     blog.isLiked = true;
  // }

  await blog.save();

  //if the user has not liked the blog, then like it
});

module.exports = {
  createBlog,
  updateBlog,
  getBlog,
  getAllBlogs,
  deleteBlog,
  likeBlog,
  dislikeBlog,
};
