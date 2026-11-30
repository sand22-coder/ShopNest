const Product = require('../models/Product');
const cloudinary = require('../config/cloudinary');

// Parse specifications received from frontend
const parseSpecifications = (specifications) => {
  if (!specifications) {
    return [];
  }

  let parsedSpecifications;

  try {
    parsedSpecifications = JSON.parse(specifications);
  } catch (error) {
    throw new Error('Invalid product specifications format.');
  }

  if (!Array.isArray(parsedSpecifications)) {
    throw new Error('Specifications must be an array.');
  }

  return parsedSpecifications
    .map((spec) => ({
      name: String(spec.name || '').trim(),
      value: String(spec.value || '').trim()
    }))
    .filter((spec) => spec.name && spec.value);
};

// Get all products
const getProducts = async (req, res) => {
  try {
    const { category } = req.query;

    let filter = {};

    // Category filter
    if (category && category !== 'All') {
      filter.category = {
        $regex: `^${category}$`,
        $options: 'i'
      };
    }

    const products = await Product.find(filter);

    res.json(products);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Get product by ID
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      res.json(product);
    } else {
      res.status(404).json({
        message: 'Product not found'
      });
    }

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Create product
const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      stock,
      specifications
    } = req.body;

    // Parse specifications
    const parsedSpecifications =
      parseSpecifications(specifications);

    let imageUrl = '';

    // Upload image to Cloudinary
    if (req.file) {
      const result = await cloudinary.uploader.upload(
        req.file.path
      );

      imageUrl = result.secure_url;
    }

    // Create product
    const product = new Product({
      name,
      description,
      price,
      category,
      stock,
      imageUrl,
      specifications: parsedSpecifications
    });

    const createdProduct = await product.save();

    res.status(201).json(createdProduct);

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};

// Update product
const updateProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      stock,
      specifications
    } = req.body;

    const product = await Product.findById(req.params.id);

    if (product) {
      // Update basic product information
      if (name !== undefined) {
        product.name = name;
      }

      if (description !== undefined) {
        product.description = description;
      }

      if (price !== undefined && price !== '') {
        product.price = price;
      }

      if (category !== undefined) {
        product.category = category;
      }

      if (stock !== undefined && stock !== '') {
        product.stock = stock;
      }

      // Update specifications only if sent
      if (specifications !== undefined) {
        product.specifications =
          parseSpecifications(specifications);
      }

      // Upload new image if selected
      if (req.file) {
        const result = await cloudinary.uploader.upload(
          req.file.path
        );

        product.imageUrl = result.secure_url;
      }

      const updatedProduct = await product.save();

      res.json(updatedProduct);

    } else {
      res.status(404).json({
        message: 'Product not found'
      });
    }

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};

// Delete product
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      await product.deleteOne();

      res.json({
        message: 'Product removed'
      });

    } else {
      res.status(404).json({
        message: 'Product not found'
      });
    }

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};