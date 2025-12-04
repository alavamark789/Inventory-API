/**
 * Maps product names/categories to image URLs
 * Images should be stored in public/images folder
 */

const imageMap = {
  // Exact name matches
  'laptop': '/images/laptop.svg',
  'usb cable': '/images/usb-cable.svg',
  'usb': '/images/usb-cable.svg',
  'ballpoint pen': '/images/ballpen.svg',
  'ballpen': '/images/ballpen.svg',
  'pen': '/images/ballpen.svg',
  'iphone': '/images/cellphone.svg',
  'phone': '/images/cellphone.svg',
  'cellphone': '/images/cellphone.svg',
  'cell phone': '/images/cellphone.svg',
  'smartphone': '/images/cellphone.svg',
  
  // Category-based matches
  'electronics': '/images/cellphone.svg',
  'accessories': '/images/usb-cable.svg',
  'stationery': '/images/ballpen.svg',
};

/**
 * Get image URL for a product based on name or category
 * @param {Object} product - Product object with name and category properties
 * @returns {string} Image URL or null if not found
 */
export const getProductImage = (product) => {
  if (!product) return null;

  // First try exact name match (case-insensitive)
  const name = (product.name || '').toLowerCase();
  if (imageMap[name]) {
    return imageMap[name];
  }

  // Try partial name match
  for (const [key, value] of Object.entries(imageMap)) {
    if (name.includes(key) || key.includes(name.split(' ')[0])) {
      return value;
    }
  }

  // Try category match (case-insensitive)
  const category = (product.category || '').toLowerCase();
  if (imageMap[category]) {
    return imageMap[category];
  }

  // Return null if no match found - will use placeholder
  return null;
};

/**
 * Add new product to image map
 * Useful for dynamic updates
 */
export const addProductImage = (productName, imagePath) => {
  imageMap[productName.toLowerCase()] = imagePath;
};

export default getProductImage;
