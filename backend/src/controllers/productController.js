const Product = require('../models/Product');

// @desc    Get all products
// @route   GET /api/products
exports.getProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      sort,
      availability,
      featured,
      bestSeller,
      newArrival,
      page = 1,
      limit = 20,
    } = req.query;

    const query = {};

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    // Category filter
    if (category) {
      query.category = category;
    }

    // Price range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Availability filter
    if (availability === 'true') {
      query.availability = true;
      query.stock = { $gt: 0 };
    }

    // Flags
    if (featured === 'true') query.isFeatured = true;
    if (bestSeller === 'true') query.isBestSeller = true;
    if (newArrival === 'true') query.isNewArrival = true;

    // Sort
    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };
    if (sort === 'popular') sortOption = { orderCount: -1 };
    if (sort === 'newest') sortOption = { createdAt: -1 };
    if (sort === 'name') sortOption = { name: 1 };

    const skip = (Number(page) - 1) * Number(limit);

    const [products, total] = await Promise.all([
      Product.find(query)
        .populate('category', 'name slug icon')
        .sort(sortOption)
        .skip(skip)
        .limit(Number(limit)),
      Product.countDocuments(query),
    ]);

    res.json({
      products,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
exports.getProduct = async (req, res) => {
  try {
    // One round trip, and a view does not count as an edit.
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $inc: { viewCount: 1 } },
      { new: true, timestamps: false }
    ).populate('category', 'name slug');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create product
// @route   POST /api/products
exports.createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
exports.updateProduct = async (req, res) => {

  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.json(product);
  } catch (err) {
    console.log(err);
    res.status(400).json({ message: err.message });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Bulk update stock
// @route   PATCH /api/products/bulk-stock
exports.bulkUpdateStock = async (req, res) => {
  try {
    const { updates } = req.body; // [{ id, stock, availability }]
    if (!updates || !Array.isArray(updates)) {
      return res.status(400).json({ message: 'Updates array is required' });
    }

    const operations = updates.map((update) => ({
      updateOne: {
        filter: { _id: update.id },
        // Stock and the on/off switch are separate: changing a count must not
        // put a product the shop switched off back on the site.
        update: { $set: { stock: Math.max(0, Math.floor(Number(update.stock)) || 0) } },
      },
    }));

    await Product.bulkWrite(operations);
    res.json({ message: `${updates.length} products updated` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Switch products on or off
// @route   PATCH /api/products/availability   { ids, availability }
exports.setAvailability = async (req, res) => {
  try {
    const { ids, availability } = req.body || {};
    if (!Array.isArray(ids) || !ids.length || typeof availability !== 'boolean') {
      return res.status(400).json({ message: 'Choose products and whether they are available' });
    }
    await Product.updateMany({ _id: { $in: ids } }, { $set: { availability } });
    // "On" with a count of zero would still look sold out, so start it at 10.
    if (availability) {
      await Product.updateMany({ _id: { $in: ids }, stock: { $lte: 0 } }, { $set: { stock: 10 } });
    }
    const products = await Product.find({ _id: { $in: ids } }).select('stock availability');
    res.json({ products });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
