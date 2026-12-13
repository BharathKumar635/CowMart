import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import Medicine from '../models/Medicine.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';

function getCatalogModel(category) {
  if (category === 'medicine') return Medicine;
  if (category === 'product') return Product;
  return null;
}

class OrderError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function getOrders(_req, res, next) {
  try {
    const orders = await Order.find().sort({ orderDate: -1 });
    res.json(orders);
  } catch (err) {
    next(err);
  }
}

export async function placeOrder(req, res, next) {
  const clientRequestId =
    typeof req.body?.clientRequestId === 'string' && req.body.clientRequestId.trim()
      ? req.body.clientRequestId.trim()
      : undefined;

  if (clientRequestId) {
    const existingOrder = await Order.findOne({ clientRequestId });
    if (existingOrder) {
      return res.status(409).json({
        message: 'Duplicate order request blocked. This order has already been placed.',
        order: existingOrder,
      });
    }
  }

  const session = await mongoose.startSession();
  let createdOrder = null;

  try {
    await session.withTransaction(async () => {
      const cart = await Cart.findOne({ cartKey: 'default' }).session(session);
      if (!cart || cart.items.length === 0) {
        throw new OrderError(400, 'No pending items in cart to place an order.');
      }

      const orderItems = [];
      let totalAmount = 0;

      for (const cartItem of cart.items) {
        const Model = getCatalogModel(cartItem.category);
        if (!Model) {
          throw new OrderError(400, `Unsupported category: ${cartItem.category}`);
        }

        // Atomic conditional decrement guarantees no overselling under concurrency
        const updatedCatalog = await Model.findOneAndUpdate(
          {
            _id: cartItem.itemId,
            availableQuantity: { $gte: cartItem.quantity },
          },
          { $inc: { availableQuantity: -cartItem.quantity } },
          { new: true, session }
        );

        if (!updatedCatalog) {
          const currentDoc = await Model.findById(cartItem.itemId).session(session);
          if (!currentDoc) {
            throw new OrderError(404, `${cartItem.name} is no longer available.`);
          }
          throw new OrderError(
            409,
            `Insufficient stock for ${currentDoc.name}. Requested ${cartItem.quantity}, available ${currentDoc.availableQuantity}.`
          );
        }

        const totalPrice = updatedCatalog.price * cartItem.quantity;
        totalAmount += totalPrice;

        orderItems.push({
          itemId: updatedCatalog._id,
          name: updatedCatalog.name,
          image: updatedCatalog.image,
          category: cartItem.category,
          unitPrice: updatedCatalog.price,
          quantity: cartItem.quantity,
          totalPrice,
        });
      }

      const [order] = await Order.create(
        [
          {
            items: orderItems,
            orderDate: new Date(),
            totalAmount,
            status: 'Placed',
            ...(clientRequestId ? { clientRequestId } : {}),
          },
        ],
        { session }
      );

      cart.items = [];
      await cart.save({ session });
      createdOrder = order;
    });

    res.status(201).json({
      message: 'Order placed successfully',
      order: createdOrder,
    });
  } catch (err) {
    if (err instanceof OrderError) {
      return res.status(err.status).json({ message: err.message });
    }
    if (err.code === 11000 && clientRequestId) {
      return res.status(409).json({
        message: 'Duplicate order request blocked. This order has already been placed.',
      });
    }
    next(err);
  } finally {
    await session.endSession();
  }
}
