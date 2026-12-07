const Product = require('../models/Product');
const { uploadBufferToCloudinary } = require('../utils/cloudinaryUpload');

const normalizeImages = (images) => {
  if (Array.isArray(images)) return images;
  if (typeof images !== 'string' || !images.trim()) return [];

  try {
    const parsed = JSON.parse(images);
    return Array.isArray(parsed) ? parsed : [images.trim()];
  } catch {
    return images.split(',').map((image) => image.trim()).filter(Boolean);
  }
};

const uploadProductImages = async (files = []) => {
  const uploadedImages = [];
  for (const file of files) {
    const result = await uploadBufferToCloudinary(file.buffer);
    uploadedImages.push(result.secure_url);
  }
  return uploadedImages;
};

// @desc    Create a new product listing (farmer only)
// @route   POST /api/products
// @access  Private/Farmer
const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      price,
      unit,
      quantityAvailable,
      images,
      isOrganic,
      harvestDate,
      longitude,
      latitude,
      address,
      city,
      state,
    } = req.body;

    // Default to the farmer's own profile location if coordinates aren't supplied
    const farmer = req.user;
    const coords =
      longitude !== undefined && latitude !== undefined
        ? [longitude, latitude]
        : farmer.location?.coordinates || [0, 0];

    const uploadedImages = await uploadProductImages(req.files);
    const existingImages = normalizeImages(images);

    const product = await Product.create({
      farmer: farmer._id,
      name,
      description,
      category,
      price,
      unit,
      quantityAvailable,
      images: [...existingImages, ...uploadedImages],
      isOrganic,
      harvestDate,
      location: {
        type: 'Point',
        coordinates: coords,
        address: address || farmer.address?.street,
        city: city || farmer.address?.city,
        state: state || farmer.address?.state,
      },
    });

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get all products with filtering, search, and pagination
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice, isOrganic, page = 1, limit = 12 } =
      req.query;

    const filter = { status: 'active' };
    if (category) filter.category = category;
    if (isOrganic !== undefined) filter.isOrganic = isOrganic === 'true';
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (search) {
      filter.$text = { $search: search };
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('farmer', 'name farmName address.city address.state avatar')
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit)),
      Product.countDocuments(filter),
    ]);

    res.json({
      success: true,
      count: products.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: products,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Find products near a given coordinate (core "nearby farmer" feature)
// @route   GET /api/products/nearby?lng=..&lat=..&distance=10
// @access  Public
const getNearbyProducts = async (req, res) => {
  try {
    const { lng, lat, distance = 25, category } = req.query; // distance in km

    const filter = {
      status: 'active',
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: parseFloat(distance) * 1000, // km -> meters
        },
      },
    };
    if (category) filter.category = category;

    const products = await Product.find(filter)
      .populate('farmer', 'name farmName address.city address.state avatar')
      .limit(50);

    res.json({ success: true, count: products.length, data: products });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get single product by id
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      'farmer',
      'name farmName phone address avatar'
    );

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    res.json({ success: true, data: product });
  } catch (error) {
    const statusCode = error.message === 'Product not found' ? 404 : 400;
    res.status(statusCode).json({ success: false, message: error.message });
  }
};

// @desc    Update a product (owner only)
// @route   PUT /api/products/:id
// @access  Private/Farmer (owner)
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (product.farmer.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to update this product');
    }

    const allowedFields = [
      'name',
      'description',
      'category',
      'price',
      'unit',
      'quantityAvailable',
      'images',
      'isOrganic',
      'harvestDate',
      'status',
    ];

    const uploadedImages = await uploadProductImages(req.files);
    if (uploadedImages.length > 0) {
      product.images = [...product.images, ...uploadedImages];
    }

    allowedFields.forEach((field) => {
      if (field === 'images' && uploadedImages.length > 0) return;
      if (req.body[field] !== undefined) {
        product[field] = field === 'images' ? normalizeImages(req.body[field]) : req.body[field];
      }
    });

    const updated = await product.save();
    res.json({ success: true, data: updated });
  } catch (error) {
    const statusCode = error.message === 'Product not found' ? 404 :
      error.message === 'Not authorized to update this product' ? 403 : 400;

    res.status(statusCode).json({ success: false, message: error.message });
  }
};

// @desc    Delete a product (owner only)
// @route   DELETE /api/products/:id
// @access  Private/Farmer (owner)
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (
      product.farmer.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      res.status(403);
      throw new Error('Not authorized to delete this product');
    }

    await product.deleteOne();
    res.json({ success: true, message: 'Product removed' });
  } catch (error) {
    const statusCode = error.message === 'Product not found' ? 404 :
      error.message === 'Not authorized to delete this product' ? 403 : 400;

    res.status(statusCode).json({ success: false, message: error.message });
  }
};

// @desc    Get all products belonging to the logged-in farmer
// @route   GET /api/products/my-products
// @access  Private/Farmer
const getMyProducts = async (req, res) => {
  try {
    const products = await Product.find({ farmer: req.user._id }).sort('-createdAt');
    res.json({ success: true, count: products.length, data: products });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getNearbyProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getMyProducts,
};
