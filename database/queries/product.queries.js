const Product = require('../schemas/product.schema');

async function getProductsWithFilters({ category, search, sort = 'newest', page = 1, limit = 12 }) {
  const query = { isActive: true };
  if (category) query.category = category;
  if (search) query.$text = { $search: search };

  const sortMap = {
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { avgRating: -1 },
    newest: { createdAt: -1 },
    popular: { sold: -1 }
  };

  const skip = (Number(page) - 1) * Number(limit);
  const [items, totalCount] = await Promise.all([
    Product.find(query).sort(sortMap[sort] || sortMap.newest).skip(skip).limit(Number(limit)).populate('category', 'name slug'),
    Product.countDocuments(query)
  ]);

  return {
    items,
    totalCount,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(totalCount / Number(limit))
  };
}

module.exports = { getProductsWithFilters };
