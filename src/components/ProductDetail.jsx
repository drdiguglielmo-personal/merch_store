import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ProductService } from '../services/productService';
import { useCart } from '../context/CartContext';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const data = await ProductService.getProductById(id);
        setProduct(data);
        setError(null);
      } catch (err) {
        setError('Product not found');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  useEffect(() => {
    // Set default size when product loads
    if (product && product.hasSizes && product.sizes && product.sizes.length > 0) {
      setSelectedSize(product.sizes[0]);
    }
  }, [product]);

  const handleAddToCart = () => {
    if (product) {
      if (product.hasSizes && !selectedSize) {
        alert('Please select a size');
        return;
      }
      addToCart(product, quantity, selectedSize);
      const sizeText = selectedSize ? ` (Size: ${selectedSize})` : '';
      alert(`Added ${quantity} ${product.name}${sizeText} to cart!`);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading product...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="error-container">
        <p>{error || 'Product not found'}</p>
        <button onClick={() => navigate('/')}>Back to Products</button>
      </div>
    );
  }

  return (
    <div className="product-detail">
      <button onClick={() => navigate('/')} className="back-button">
        ← Back to Products
      </button>
      <div className="product-detail-content">
        <div className="product-detail-image">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} />
          ) : (
            <img src="/NROTClogo.png" alt="ND Navy ROTC" className="placeholder-image" />
          )}
        </div>
        <div className="product-detail-info">
          <h1>{product.name}</h1>
          <p className="product-price">${product.price.toFixed(2)}</p>
          <p className="product-description">{product.description}</p>
          
          {product.hasSizeChart && product.sizeChart && product.sizeChart.length > 0 && (
            <div className="size-chart-section">
              <h3>Size Chart</h3>
              <table className="size-chart-table">
                <thead>
                  <tr>
                    <th>Size</th>
                    <th>Measurement</th>
                  </tr>
                </thead>
                <tbody>
                  {product.sizeChart.map((row, index) => (
                    <tr key={index}>
                      <td>{row.size}</td>
                      <td>{row.measurement}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {product.hasSizes && product.sizes && product.sizes.length > 0 && (
            <div className="size-selector">
              <label>Size: *</label>
              <div className="size-options">
                {product.sizes.map(size => (
                  <button
                    key={size}
                    type="button"
                    className={`size-option ${selectedSize === size ? 'selected' : ''}`}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="quantity-selector">
            <label>Quantity:</label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
            />
          </div>
          <button
            onClick={handleAddToCart}
            className="add-to-cart-btn large"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;

