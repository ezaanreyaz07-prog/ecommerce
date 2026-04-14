const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: String,
    image: String,
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1, max: 10 },
    variant: String
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [cartItemSchema],
    couponCode: String,
    discountAmount: { type: Number, default: 0 }
  },
  { timestamps: { createdAt: false, updatedAt: true }, strict: true }
);

cartSchema.index({ userId: 1 }, { unique: true });

cartSchema.methods.getTotal = function getTotal() {
  return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
};

cartSchema.methods.getItemCount = function getItemCount() {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
};

module.exports = mongoose.models.Cart || mongoose.model('Cart', cartSchema);
