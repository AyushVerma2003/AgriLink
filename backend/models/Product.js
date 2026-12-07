const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    category: {
      type: String,
      required: true,
      enum: [
        'vegetables',
        'fruits',
        'grains',
        'dairy',
        'poultry',
        'spices',
        'pulses',
        'other',
      ],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    unit: {
      type: String,
      required: true,
      enum: ['kg', 'gram', 'quintal', 'ton', 'dozen', 'piece', 'litre'],
      default: 'kg',
    },
    quantityAvailable: {
      type: Number,
      required: [true, 'Available quantity is required'],
      min: [0, 'Quantity cannot be negative'],
    },
    images: [
      {
        type: String, // image URLs
      },
    ],
    isOrganic: {
      type: Boolean,
      default: false,
    },
    harvestDate: {
      type: Date,
    },
    // Location snapshotted from the farmer's profile at listing time,
    // so a farmer moving later doesn't retroactively change old listings.
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [0, 0],
      },
      address: String,
      city: String,
      state: String,
    },
    status: {
      type: String,
      enum: ['active', 'sold_out', 'inactive'],
      default: 'active',
    },
    ratingsAverage: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

productSchema.index({ location: '2dsphere' });
productSchema.index({ name: 'text', description: 'text' }); // enables text search
productSchema.index({ category: 1, status: 1 });

// Virtual: convenient boolean for frontend without storing redundant data
productSchema.virtual('inStock').get(function () {
  return this.quantityAvailable > 0 && this.status === 'active';
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
