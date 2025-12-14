import Parse from '../config/parse';

// Product service for interacting with Back4App
export const ProductService = {
  // Fetch all products
  async getAllProducts() {
    const Product = Parse.Object.extend('Product');
    const query = new Parse.Query(Product);
    query.ascending('createdAt');
    try {
      const results = await query.find();
      return results.map(product => ({
        id: product.id,
        name: product.get('name'),
        description: product.get('description'),
        price: product.get('price'),
        imageUrl: product.get('imageUrl'),
        stock: product.get('stock') || 0,
        category: product.get('category'),
        hasSizes: product.get('hasSizes') || false,
        sizes: product.get('sizes') || [],
        hasSizeChart: product.get('hasSizeChart') || false,
        sizeChart: product.get('sizeChart') || [],
      }));
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  },

  // Fetch a single product by ID
  async getProductById(id) {
    const Product = Parse.Object.extend('Product');
    const query = new Parse.Query(Product);
    try {
      const product = await query.get(id);
      return {
        id: product.id,
        name: product.get('name'),
        description: product.get('description'),
        price: product.get('price'),
        imageUrl: product.get('imageUrl'),
        stock: product.get('stock') || 0,
        category: product.get('category'),
        hasSizes: product.get('hasSizes') || false,
        sizes: product.get('sizes') || [],
        hasSizeChart: product.get('hasSizeChart') || false,
        sizeChart: product.get('sizeChart') || [],
      };
    } catch (error) {
      console.error('Error fetching product:', error);
      throw error;
    }
  },

  // Create a new product (for admin use)
  async createProduct(productData) {
    const Product = Parse.Object.extend('Product');
    const product = new Product();
    
    product.set('name', productData.name);
    product.set('description', productData.description);
    product.set('price', productData.price);
    product.set('imageUrl', productData.imageUrl);
    product.set('stock', productData.stock || 0);
    product.set('category', productData.category || 'general');
    product.set('hasSizes', productData.hasSizes || false);
    product.set('sizes', productData.sizes || []);
    product.set('hasSizeChart', productData.hasSizeChart || false);
    product.set('sizeChart', productData.sizeChart || []);
    
    try {
      await product.save();
      return product;
    } catch (error) {
      console.error('Error creating product:', error);
      throw error;
    }
  },

  // Update an existing product (for admin use)
  async updateProduct(productId, productData) {
    const Product = Parse.Object.extend('Product');
    const query = new Parse.Query(Product);
    
    try {
      const product = await query.get(productId);
      
      product.set('name', productData.name);
      product.set('description', productData.description);
      product.set('price', productData.price);
      product.set('imageUrl', productData.imageUrl);
      product.set('stock', productData.stock || 0);
      product.set('category', productData.category || 'general');
      product.set('hasSizes', productData.hasSizes || false);
      product.set('sizes', productData.sizes || []);
      product.set('hasSizeChart', productData.hasSizeChart || false);
      product.set('sizeChart', productData.sizeChart || []);
      
      await product.save();
      return product;
    } catch (error) {
      console.error('Error updating product:', error);
      throw error;
    }
  },

  // Delete a product (for admin use)
  async deleteProduct(productId) {
    const Product = Parse.Object.extend('Product');
    const query = new Parse.Query(Product);
    
    try {
      const product = await query.get(productId);
      await product.destroy();
      return { success: true };
    } catch (error) {
      console.error('Error deleting product:', error);
      throw error;
    }
  },
};

