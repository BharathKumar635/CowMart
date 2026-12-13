import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import Medicine from '../models/Medicine.js';
import Product from '../models/Product.js';

function getCatalogModel(category) {
  if (category === 'medicine') return Medicine;
  if (category === 'product') return Product;
  return null;
}

async function getOrCreateDefaultCart() {
  let cart = await Cart.findOne({ cartKey: 'default' });
  if (!cart) {
    cart = await Cart.create({ cartKey: 'default', items: [] });
  }
  return cart;
}

function formatCartResponse(cart) {
  const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  return {
    items: cart.items,
    totalItems,
    totalAmount,
  };
}

export async function getCart(_req, res, next) {
  try {
    const cart = await getOrCreateDefaultCart();
    res.json(formatCartResponse(cart));
  } catch (err) {
    next(err);
  }
}

export async function addToCart(req, res, next) {
  try {
    const { itemId, category, quantity = 1 } = req.body;

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({ message: 'Valid itemId is required' });
    }

    const Model = getCatalogModel(category);
    if (!Model) {
      return res.status(400).json({ message: 'Category must be medicine or product' });
    }

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ message: 'Quantity must be a positive integer' });
    }

    const catalogItem = await Model.findById(itemId);
    if (!catalogItem) {
      return res.status(404).json({ message: 'Selected item not found' });
    }

    if (catalogItem.availableQuantity <= 0) {
      return res.status(400).json({ message: `${catalogItem.name} is currently out of stock` });
    }

    const cart = await getOrCreateDefaultCart();
    const existingIndex = cart.items.findIndex(
      (item) => item.itemId.toString() === itemId && item.category === category
    );

    const currentQty = existingIndex >= 0 ? cart.items[existingIndex].quantity : 0;
    const nextQty = currentQty + qty;

    if (nextQty > catalogItem.availableQuantity) {
      return res.status(400).json({
        message: `Only ${catalogItem.availableQuantity} unit(s) of ${catalogItem.name} available`,
      });
    }

    if (existingIndex >= 0) {
      cart.items[existingIndex].quantity = nextQty;
      cart.items[existingIndex].name = catalogItem.name;
      cart.items[existingIndex].image = catalogItem.image;
      cart.items[existingIndex].price = catalogItem.price;
    } else {
      cart.items.push({
        itemId: catalogItem._id,
        name: catalogItem.name,
        image: catalogItem.image,
        category,
        price: catalogItem.price,
        quantity: nextQty,
      });
    }

    await cart.save();
    res.status(200).json({
      message: `${catalogItem.name} added to cart`,
      cart: formatCartResponse(cart),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateCartItem(req, res, next) {
  try {
    const { itemId } = req.params;
    const { quantity, category } = req.body;

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({ message: 'Valid itemId is required' });
    }

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 0) {
      return res.status(400).json({ message: 'Quantity must be a non-negative integer' });
    }

    const cart = await getOrCreateDefaultCart();
    const index = cart.items.findIndex(
      (item) =>
        item.itemId.toString() === itemId &&
        (!category || item.category === category)
    );

    if (index === -1) {
      return res.status(404).json({ message: 'Item not found in cart' });
    }

    if (qty === 0) {
      cart.items.splice(index, 1);
      await cart.save();
      return res.json({
        message: 'Item removed from cart',
        cart: formatCartResponse(cart),
      });
    }

    const targetItem = cart.items[index];
    const Model = getCatalogModel(targetItem.category);
    const catalogItem = await Model.findById(targetItem.itemId);

    if (!catalogItem) {
      return res.status(404).json({ message: 'Catalog item no longer exists' });
    }

    if (qty > catalogItem.availableQuantity) {
      return res.status(400).json({
        message: `Only ${catalogItem.availableQuantity} unit(s) of ${catalogItem.name} available`,
      });
    }

    cart.items[index].quantity = qty;
    cart.items[index].price = catalogItem.price;
    await cart.save();

    res.json({
      message: 'Cart quantity updated',
      cart: formatCartResponse(cart),
    });
  } catch (err) {
    next(err);
  }
}

export async function removeCartItem(req, res, next) {
  try {
    const { itemId } = req.params;
    const category = req.query.category;

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({ message: 'Valid itemId is required' });
    }

    const cart = await getOrCreateDefaultCart();
    const initialLength = cart.items.length;

    cart.items = cart.items.filter(
      (item) =>
        !(
          item.itemId.toString() === itemId &&
          (!category || item.category === category)
        )
    );

    if (cart.items.length === initialLength) {
      return res.status(404).json({ message: 'Item not found in cart' });
    }

    await cart.save();
    res.json({
      message: 'Item removed from cart',
      cart: formatCartResponse(cart),
    });
  } catch (err) {
    next(err);
  }
}
