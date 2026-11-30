
const Order = require('../models/Order');
const Product = require('../models/Product');
const sendEmail = require('../utils/sendEmail');

const addOrderItems = async (req, res) => {
  try {
    const { items, totalAmount, address, paymentId } = req.body;
    if (items && items.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    } else {
      // Check whether this payment was already used
const existingOrder = await Order.findOne({ paymentId });

if (existingOrder) {
  return res.status(200).json(existingOrder);
}

// Combine duplicate product items
const productQuantities = {};

for (const item of items) {
  const productId = item.productId;
  const qty = Number(item.qty);

  if (!productId || !Number.isInteger(qty) || qty <= 0) {
    return res.status(400).json({
      message: 'Invalid product or quantity'
    });
  }

  productQuantities[productId] =
    (productQuantities[productId] || 0) + qty;
}

// Reduce stock only if enough stock is available
const updatedProducts = [];

for (const [productId, qty] of Object.entries(productQuantities)) {
  const updatedProduct = await Product.findOneAndUpdate(
    {
      _id: productId,
      stock: { $gte: qty }
    },
    {
      $inc: { stock: -qty }
    },
    {
      new: true
    }
  );

  if (!updatedProduct) {
    // Restore stock already reduced for this order
    for (const product of updatedProducts) {
      await Product.findByIdAndUpdate(
        product.productId,
        {
          $inc: { stock: product.qty }
        }
      );
    }

    return res.status(400).json({
      message: 'Product stock is insufficient or product not found'
    });
  }

  updatedProducts.push({
    productId,
    qty
  });
}

// Create order after stock has been reduced
const order = new Order({
  userId: req.user._id,
  items,
  totalAmount,
  address,
  paymentId
});

let createdOrder;

try {
  createdOrder = await order.save();
} catch (error) {
  // If order saving fails, restore the stock
  for (const product of updatedProducts) {
    await Product.findByIdAndUpdate(
      product.productId,
      {
        $inc: { stock: product.qty }
      }
    );
  }

  throw error;
}

      // Send Order Confirmation Email
const message = `
  <div style="font-family:Arial,sans-serif; background:#f4f6f8; padding:20px;">
    <div style="max-width:600px; margin:auto; background:#ffffff; border-radius:10px; overflow:hidden;">

      <div style="background:#2563eb; padding:25px; text-align:center;">
        <h1 style="color:white; margin:0;">ShopNest</h1>
        <p style="color:#dbeafe;">Your Shopping Partner</p>
      </div>

      <div style="padding:25px;">
        <h2>Order Confirmed!</h2>

        <p>Hello ${req.user.name || 'Customer'},</p>

        <p>Your order has been successfully placed.</p>

        <p><strong>Order ID:</strong> ${createdOrder._id}</p>

        <p><strong>Total Amount:</strong>
        ₹${Number(totalAmount).toFixed(2)}</p>

        <p><strong>Delivery Address:</strong>
        ${address.street}, ${address.city}</p>

        <p>Thank you for shopping with ShopNest!</p>
      </div>

      <div style="background:#f1f5f9; padding:15px; text-align:center;">
        <p style="font-size:12px; color:#64748b;">
          © ${new Date().getFullYear()} ShopNest
        </p>
      </div>

    </div>
  </div>
`;

const emailSent = await sendEmail({
  email: req.user.email,
  subject: 'ShopNest - Order Confirmation',
  message
});

    res.status(201).json({
      ...createdOrder.toObject(),
      emailSent
    });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).populate('userId', 'id name');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('userId', 'name email');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const newStatus = req.body.status || order.status;

    // Check whether status has actually changed
    const statusChanged = order.status !== newStatus;

    order.status = newStatus;

    const updatedOrder = await order.save();

    let emailSent = false;

    // Send email only when status changes
    if (statusChanged && order.userId && order.userId.email) {
      const statusColor = {
  Pending: '#f59e0b',
  Processing: '#3b82f6',
  Shipped: '#8b5cf6',
  Delivered: '#16a34a',
  Cancelled: '#dc2626'
};

const color = statusColor[newStatus] || '#333333';

const message = `
<!DOCTYPE html>
<html>
<body style="margin:0; padding:20px; background:#f4f6f8; font-family:Arial,sans-serif;">

  <div style="max-width:600px; margin:auto; background:#ffffff; border-radius:10px; overflow:hidden;">

    <div style="background:#2563eb; padding:25px; text-align:center;">
      <h1 style="color:#ffffff; margin:0;">ShopNest</h1>
      <p style="color:#dbeafe;">Your Shopping Partner</p>
    </div>

    <div style="padding:30px;">

      <h2 style="color:#222;">Order Status Updated!</h2>

      <p>Hello ${order.userId.name || 'Customer'},</p>

      <p>Your order status has been updated.</p>

      <div style="text-align:center; margin:25px 0;">
        <span style="
          display:inline-block;
          background:${color};
          color:#ffffff;
          padding:12px 25px;
          border-radius:25px;
          font-weight:bold;">
          ${newStatus}
        </span>
      </div>

      <div style="background:#f8fafc; padding:20px; border-radius:8px;">

        <h3>Order Details</h3>

        <p><strong>Order ID:</strong><br>${order._id}</p>

        <p><strong>Total Amount:</strong><br>
        ₹${Number(order.totalAmount).toFixed(2)}</p>

        <p><strong>Order Status:</strong><br>${newStatus}</p>

      </div>

      <p style="margin-top:25px;">
        Thank you for shopping with ShopNest!
      </p>

    </div>

    <div style="background:#f1f5f9; padding:20px; text-align:center;">
      <p style="font-size:12px; color:#64748b;">
        © ${new Date().getFullYear()} ShopNest. All rights reserved.
      </p>
      <p style="font-size:12px; color:#64748b;">
        This is an automatic order notification email.
      </p>
    </div>

  </div>

</body>
</html>
`;

      emailSent = await sendEmail({
        email: order.userId.email,
        subject: `ShopNest - Order ${newStatus}`,
        message
      });
    }

    res.json({
      ...updatedOrder.toObject(),
      emailSent
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addOrderItems, getMyOrders, getOrders, updateOrderStatus };
