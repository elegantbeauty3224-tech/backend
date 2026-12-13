const mongoose = require('mongoose');

const VariantSchema = new mongoose.Schema({
  name: { type: String, required: true }, // e.g., 'রয়েল ব্লু (Royal Blue)'
  colorCode: { type: String, default: '#000000' }, // e.g., '#1E3A8A'
  image: { type: String, default: '' },
  images: [{ type: String }], // multiple pictures per color variant
  stock: { type: Number, default: 20 },
  extraPrice: { type: Number, default: 0 },
});

const SizePriceSchema = new mongoose.Schema(
  {
    size: { type: String, required: true, trim: true },
    regularPrice: { type: Number, required: true },
    salePrice: { type: Number, default: null },
  },
  { _id: false }
);

const ReviewSchema = new mongoose.Schema({
  userName: { type: String, required: true, trim: true },
  userEmail: { type: String, trim: true, default: '' },
  userPhoto: { type: String, default: '' },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, trim: true },
  isVerifiedBuyer: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const ProductSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    englishTitle: { type: String, trim: true },
    slug: { type: String, unique: true, index: true },
    category: {
      type: String,
      default: 'Clothing',
      trim: true,
    },
    description: { type: String, required: true },
    shortDescription: { type: String },
    features: [{ type: String }],
    specifications: [
      {
        key: { type: String },
        value: { type: String },
      },
    ],
    regularPrice: { type: Number, required: true },
    salePrice: { type: Number, required: true },
    discountPercent: { type: Number, default: 0 },
    inStock: { type: Boolean, default: true },
    stockQuantity: { type: Number, default: 100 },
    images: [{ type: String }],
    variants: [VariantSchema],
    sizes: [{ type: String }],
    sizePrices: [SizePriceSchema],
    deliveryInfo: {
      insideDhakaFee: { type: Number, default: 70 },
      outsideDhakaFee: { type: Number, default: 130 },
      deliveryTimeInsideDhaka: { type: String, default: '২৪ থেকে ৪৮ ঘণ্টার মধ্যে' },
      deliveryTimeOutsideDhaka: { type: String, default: '২ থেকে ৩ দিনের মধ্যে' },
    },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    reviews: [ReviewSchema],
    isFeatured: { type: Boolean, default: true },
    badges: [{ type: String }], // e.g. 'হট ডিল', '৫০% ছাড়'
    warrantyNotice: { type: String, default: 'পণ্য হাতে পেয়ে চেক করে নেওয়ার সুবিধা।' },
  },
  {
    timestamps: true,
  }
);

// Auto-calculate discount percentage, slug, and normalize variant images before validation
ProductSchema.pre('validate', function () {
  if (this.variants && Array.isArray(this.variants)) {
    this.variants.forEach((v) => {
      if (!v.image && v.images && v.images.length > 0) {
        v.image = v.images[0];
      } else if (v.image && (!v.images || v.images.length === 0)) {
        v.images = [v.image];
      }
    });
  }
  if (this.regularPrice > 0 && this.salePrice > 0 && (this.discountPercent === undefined || this.discountPercent === 0)) {
    this.discountPercent = Math.round(
      ((this.regularPrice - this.salePrice) / this.regularPrice) * 100
    );
  }
  if (!this.slug || (typeof this.slug === 'string' && this.slug.trim() === '')) {
    const raw = (this.englishTitle || this.title || '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    const uniqueSuffix = Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
    this.slug = raw ? `${raw}-${uniqueSuffix}` : `product-${uniqueSuffix}`;
  }
});

module.exports = mongoose.models.Product || mongoose.model('Product', ProductSchema);

