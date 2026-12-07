const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Place a new order (consumer only). Supports items from multiple farmers.
// @route   POST /api/orders
// @access  Private/Consumer
const createOrder = async (req, res) => {
  const { items, shippingAddress, paymentMethod } = req.body;

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    let itemsTotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product).session(session);

      if (!product || product.status !== 'active') {
        throw new Error(`Product ${item.product} is not available`);
      }
      if (product.quantityAvailable < item.quantity) {
        throw new Error(
          `Insufficient stock for "${product.name}". Only ${product.quantityAvailable} ${product.unit} left`
        );
      }

      // Snapshot price/name at order time so future edits to the listing
      // don't retroactively change a past order's total.
      orderItems.push({
        product: product._id,
        farmer: product.farmer,
        name: product.name,
        price: product.price,
        unit: product.unit,
        quantity: item.quantity,
      });

      itemsTotal += product.price * item.quantity;

      product.quantityAvailable -= item.quantity;
      if (product.quantityAvailable === 0) product.status = 'sold_out';
      await product.save({ session });
    }

    const deliveryFee = itemsTotal > 500 ? 0 : 40; // simple flat-rate rule
    const totalAmount = itemsTotal + deliveryFee;

    const [order] = await Order.create(
      [
        {
          consumer: req.user._id,
          items: orderItems,
          shippingAddress,
          itemsTotal,
          deliveryFee,
          totalAmount,
          paymentMethod: paymentMethod || 'cod',
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get orders placed by the logged-in consumer
// @route   GET /api/orders/my-orders
// @access  Private/Consumer
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ consumer: req.user._id }).sort('-createdAt');
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get orders containing at least one item sold by the logged-in farmer
// @route   GET /api/orders/farmer-orders
// @access  Private/Farmer
const getFarmerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ 'items.farmer': req.user._id })
      .populate('consumer', 'name phone')
      .sort('-createdAt');
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get single order by id (consumer who placed it, involved farmer, or admin)
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('consumer', 'name phone');

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    const isOwner = order.consumer._id.toString() === req.user._id.toString();
    const isInvolvedFarmer = order.items.some(
      (item) => item.farmer.toString() === req.user._id.toString()
    );

    if (!isOwner && !isInvolvedFarmer && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to view this order');
    }

    res.json({ success: true, data: order });
  } catch (error) {
    const statusCode = error.message === 'Order not found' ? 404 :
      error.message === 'Not authorized to view this order' ? 403 : 400;

    res.status(statusCode).json({ success: false, message: error.message });
  }
};

// @desc    Update order status (farmer updates fulfillment stage on their items)
// @route   PUT /api/orders/:id/status
// @access  Private/Farmer or Admin
const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus, note } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    const isInvolvedFarmer = order.items.some(
      (item) => item.farmer.toString() === req.user._id.toString()
    );
    if (!isInvolvedFarmer && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to update this order');
    }

    const validTransitions = [
      'placed',
      'confirmed',
      'harvested',
      'shipped',
      'delivered',
      'cancelled',
    ];
    if (!validTransitions.includes(orderStatus)) {
      res.status(400);
      throw new Error('Invalid order status');
    }

    order.orderStatus = orderStatus;
    if (note) order.statusHistory.push({ status: orderStatus, note });
    await order.save();

    res.json({ success: true, data: order });
  } catch (error) {
    const statusCode = error.message === 'Order not found' ? 404 :
      error.message === 'Not authorized to update this order' ? 403 :
        error.message === 'Invalid order status' ? 400 : 400;

    res.status(statusCode).json({ success: false, message: error.message });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getFarmerOrders,
  getOrderById,
  updateOrderStatus,
};
