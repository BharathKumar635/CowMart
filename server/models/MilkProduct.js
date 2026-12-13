import mongoose from 'mongoose';

const milkProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
      unique: true,
    },
    quantityLabel: {
      type: String,
      required: [true, 'Pack size is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Cost is required'],
      min: [0, 'Cost cannot be negative'],
    },
    expiryDate: {
      type: String,
      required: [true, 'Expiry date is required'],
      trim: true,
    },
    image: {
      type: String,
      required: [true, 'Image path is required'],
      trim: true,
    },
    availableQuantity: {
      type: Number,
      required: [true, 'Available quantity is required'],
      min: [0, 'Available quantity cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Available quantity must be a whole number',
      },
    },
  },
  { timestamps: true }
);

export default mongoose.model('MilkProduct', milkProductSchema);
