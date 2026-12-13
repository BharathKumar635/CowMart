import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      unique: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    numberOfCages: {
      type: Number,
      required: [true, 'Number of cages is required'],
      min: [0, 'Number of cages cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Number of cages must be a whole number',
      },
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
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    image: {
      type: String,
      required: [true, 'Image path is required'],
      trim: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
