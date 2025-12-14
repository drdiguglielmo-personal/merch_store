import { useState, useEffect } from 'react';
import { ProductService } from '../services/productService';
import ProductCard from './ProductCard';
import './ProductList.css';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const data = await ProductService.getAllProducts();
        setProducts(data);
        setError(null);
      } catch (err) {
        setError('Failed to load products. Please check your Back4App configuration.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading products...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <p>{error}</p>
        <p className="error-hint">
          Make sure you've configured your Back4App credentials in src/config/parse.js
        </p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="empty-container">
        <p>No products available. Add products to your Back4App database.</p>
      </div>
    );
  }

  return (
    <div className="product-list">
      <h1>Our Merchandise</h1>
      <div className="products-grid">
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default ProductList;

