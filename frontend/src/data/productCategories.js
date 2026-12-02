export const productCategories = [
  'Brakes',
  'Mirrors',
  'Tyres',
  'Car Painting',
  'Paint Protection',
  'Seat Covers',
  'Car Accessories',
  'Lighting',
  'Other Automotive Products',
]

const categoryAliases = {
  Filters: 'Other Automotive Products',
  'Tires & Tools': 'Tyres',
  Wipers: 'Other Automotive Products',
}

export function getStoreCategory(category) {
  return Object.prototype.hasOwnProperty.call(categoryAliases, category)
    ? categoryAliases[category]
    : category
}

export function isStoreProduct(product) {
  return productCategories.includes(getStoreCategory(product.category))
}
