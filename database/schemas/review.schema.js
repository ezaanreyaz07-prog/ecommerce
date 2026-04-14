const mongoose = require('mongoose');
const Product = require('./product.schema');

const reviewSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, maxlength: 100 },
    body: { type: String, maxlength: 1000 },
    images: [String],
    isVerified: { type: Boolean, default: false },
    helpful: { type: Number, default: 0 }
  },
  { timestamps: true, strict: true }
);

reviewSchema.index({ productId: 1, createdAt: -1 });
reviewSchema.index({ userId: 1 });
reviewSchema.index({ productId: 1, userId: 1 }, { unique: true });

async function syncProductRatings(productId) {
  const stats = await mongoose.model('Review').aggregate([
    { $match: { productId: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: '$productId',
        avgRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 }
      }
    }
  ]);

  const avgRating = stats[0]?.avgRating || 0;
  const reviewCount = stats[0]?.reviewCount || 0;

  await Product.findByIdAndUpdate(productId, {
    avgRating: Number(avgRating.toFixed(2)),
    reviewCount
  });
}

reviewSchema.post('save', async function postSave() {
  await syncProductRatings(this.productId);
});

reviewSchema.post('findOneAndDelete', async function postDelete(doc) {
  if (doc) await syncProductRatings(doc.productId);
});

module.exports = mongoose.models.Review || mongoose.model('Review', reviewSchema);
