const mongoose = require('mongoose');

const createSlug = (name) =>
  `${name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')}-${Math.random().toString(36).slice(2, 7)}`;

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    alt: String,
    isPrimary: { type: Boolean, default: false }
  },
  { _id: false }
);

const variantSchema = new mongoose.Schema(
  {
    name: String,
    options: [String]
  },
  { _id: false }
);

const ratingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    value: { type: Number, min: 1, max: 5 }
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 3, maxlength: 200 },
    slug: { type: String, unique: true, index: true },
    description: { type: String, required: true, minlength: 20 },
    shortDesc: { type: String, maxlength: 300 },
    price: { type: Number, required: true, min: 0 },
    comparePrice: { type: Number, min: 0 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    brand: { type: String, trim: true },
    images: [imageSchema],
    variants: [variantSchema],
    stock: { type: Number, required: true, min: 0, default: 0 },
    sold: { type: Number, default: 0 },
    sku: { type: String, unique: true, sparse: true },
    weight: Number,
    tags: [String],
    ratings: [ratingSchema],
    avgRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true, strict: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

productSchema.index({ slug: 1 }, { unique: true });
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ avgRating: -1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ isActive: 1 });
productSchema.index({ stock: 1 });
productSchema.index(
  { name: 'text', description: 'text', tags: 'text' },
  { weights: { name: 10, tags: 5, description: 1 } }
);

productSchema.virtual('discountPercent').get(function discountPercent() {
  if (!this.comparePrice || this.comparePrice <= this.price) return 0;
  return Math.round(((this.comparePrice - this.price) / this.comparePrice) * 100);
});

productSchema.virtual('isInStock').get(function isInStock() {
  return this.stock > 0;
});

productSchema.pre('save', function updateDerived(next) {
  if (!this.slug && this.name) this.slug = createSlug(this.name);
  if (Array.isArray(this.ratings) && this.ratings.length > 0) {
    const total = this.ratings.reduce((sum, item) => sum + item.value, 0);
    this.avgRating = Number((total / this.ratings.length).toFixed(2));
  } else {
    this.avgRating = 0;
  }
  next();
});

module.exports = mongoose.models.Product || mongoose.model('Product', productSchema);
