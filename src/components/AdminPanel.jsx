import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ProductService } from '../services/productService';
import ImageUpload from './ImageUpload';
import './AdminPanel.css';

const AdminPanel = () => {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [editingProductId, setEditingProductId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    imageUrl: '',
    hasSizes: false,
    sizes: '',
    hasSizeChart: false,
    sizeChart: [{ size: '', measurement: '' }],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoadingProducts(true);
        const data = await ProductService.getAllProducts();
        setProducts(data);
      } catch (err) {
        console.error('Error fetching products:', err);
      } finally {
        setLoadingProducts(false);
      }
    };

    if (isAdmin) {
      fetchProducts();
    }
  }, [isAdmin]);

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      imageUrl: '',
      hasSizes: false,
      sizes: '',
      hasSizeChart: false,
      sizeChart: [{ size: '', measurement: '' }],
    });
    setEditingProductId(null);
  };

  const handleEdit = (product) => {
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      imageUrl: product.imageUrl || '',
      hasSizes: product.hasSizes || false,
      sizes: product.sizes ? product.sizes.join(', ') : '',
      hasSizeChart: product.hasSizeChart || false,
      sizeChart: product.sizeChart && product.sizeChart.length > 0 
        ? product.sizeChart 
        : [{ size: '', measurement: '' }],
    });
    setEditingProductId(product.id);
    setError('');
    setSuccess('');
    // Scroll to form
    document.querySelector('.admin-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      await ProductService.deleteProduct(productId);
      setProducts(products.filter(p => p.id !== productId));
      setSuccess('Product deleted successfully!');
      if (editingProductId === productId) {
        resetForm();
      }
    } catch (err) {
      setError('Failed to delete product. Please try again.');
      console.error('Error deleting product:', err);
    }
  };

  if (!isAdmin) {
    return (
      <div className="admin-panel">
        <div className="access-denied">
          <h2>Access Denied</h2>
          <p>You do not have permission to access this page.</p>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
    setError('');
    setSuccess('');
  };

  const handleSizeChartChange = (index, field, value) => {
    const newSizeChart = [...formData.sizeChart];
    newSizeChart[index] = { ...newSizeChart[index], [field]: value };
    setFormData({ ...formData, sizeChart: newSizeChart });
  };

  const addSizeChartRow = () => {
    setFormData({
      ...formData,
      sizeChart: [...formData.sizeChart, { size: '', measurement: '' }],
    });
  };

  const removeSizeChartRow = (index) => {
    if (formData.sizeChart.length > 1) {
      const newSizeChart = formData.sizeChart.filter((_, i) => i !== index);
      setFormData({ ...formData, sizeChart: newSizeChart });
    }
  };

  const handleImageUpload = (imageUrl) => {
    setFormData({
      ...formData,
      imageUrl,
    });
    setSuccess('Image uploaded successfully!');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    // Validation
    if (!formData.name || !formData.description || !formData.price || !formData.imageUrl) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    if (isNaN(parseFloat(formData.price)) || parseFloat(formData.price) <= 0) {
      setError('Price must be a positive number');
      setLoading(false);
      return;
    }

    try {
      // Parse sizes if hasSizes is true
      let sizesArray = [];
      if (formData.hasSizes && formData.sizes.trim()) {
        sizesArray = formData.sizes
          .split(',')
          .map(size => size.trim())
          .filter(size => size.length > 0);
      }

      // Process size chart
      let sizeChartArray = [];
      if (formData.hasSizeChart && formData.sizeChart.length > 0) {
        sizeChartArray = formData.sizeChart
          .filter(row => row.size.trim() && row.measurement.trim())
          .map(row => ({
            size: row.size.trim(),
            measurement: row.measurement.trim(),
          }));
      }

      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        stock: 0, // Default stock value
        category: 'general', // Default category
        imageUrl: formData.imageUrl,
        hasSizes: formData.hasSizes,
        sizes: sizesArray,
        hasSizeChart: formData.hasSizeChart,
        sizeChart: sizeChartArray,
      };

      if (editingProductId) {
        // Update existing product
        await ProductService.updateProduct(editingProductId, productData);
        setSuccess('Product updated successfully!');
        // Refresh products list
        const updatedProducts = await ProductService.getAllProducts();
        setProducts(updatedProducts);
      } else {
        // Create new product
        await ProductService.createProduct(productData);
        setSuccess('Product created successfully!');
        // Refresh products list
        const updatedProducts = await ProductService.getAllProducts();
        setProducts(updatedProducts);
      }
      
      // Reset form
      resetForm();
    } catch (err) {
      setError(err.message || 'Failed to create product. Please check your Back4App permissions.');
      console.error('Error creating product:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel-container">
        <h1>Admin Panel</h1>
        
        {/* Products List */}
        <div className="products-list-section">
          <h2>Existing Products</h2>
          {loadingProducts ? (
            <p>Loading products...</p>
          ) : products.length === 0 ? (
            <p className="no-products">No products yet. Create your first product below!</p>
          ) : (
            <div className="products-table">
              <table>
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Sizes</th>
                    <th>Size Chart</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(product => (
                    <tr key={product.id}>
                      <td>
                        {product.imageUrl ? (
                          <img src={product.imageUrl} alt={product.name} className="product-thumbnail" />
                        ) : (
                          <img src="/NROTClogo.png" alt="ND Navy ROTC" className="product-thumbnail" />
                        )}
                      </td>
                      <td>{product.name}</td>
                      <td>${product.price.toFixed(2)}</td>
                      <td>
                        {product.hasSizes && product.sizes.length > 0
                          ? product.sizes.join(', ')
                          : 'N/A'}
                      </td>
                      <td>
                        {product.hasSizeChart ? (
                          <span className="has-size-chart">✓ Yes</span>
                        ) : (
                          <span className="no-size-chart">No</span>
                        )}
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            onClick={() => handleEdit(product)}
                            className="edit-btn"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="delete-btn"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Add/Edit Product Form */}
        <div className="form-section">
          <h2>{editingProductId ? 'Edit Product' : 'Add New Product'}</h2>
          <p className="admin-description">
            {editingProductId
              ? 'Update the product information below. Click "Cancel" to start a new product.'
              : 'Use this form to add new products to the store. Make sure to upload an image using Cloudinary.'}
          </p>

        <form onSubmit={handleSubmit} className="admin-form">
          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          <div className="form-group">
            <label htmlFor="name">Product Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Enter product name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows="4"
              placeholder="Enter product description"
            />
          </div>

          <div className="form-group">
            <label htmlFor="price">Price ($) *</label>
            <input
              type="number"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleChange}
              required
              min="0"
              step="0.01"
              placeholder="0.00"
            />
          </div>

          <div className="form-group">
            <label>Product Image *</label>
            <ImageUpload
              onImageUpload={handleImageUpload}
              currentImageUrl={formData.imageUrl}
            />
            {formData.imageUrl && (
              <small className="image-url-hint">
                ✓ Image uploaded: {formData.imageUrl.substring(0, 50)}...
              </small>
            )}
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="hasSizes"
                checked={formData.hasSizes}
                onChange={handleChange}
              />
              <span>This product has sizes (e.g., S, M, L, XL)</span>
            </label>
          </div>

          {formData.hasSizes && (
            <div className="form-group">
              <label htmlFor="sizes">Available Sizes *</label>
              <input
                type="text"
                id="sizes"
                name="sizes"
                value={formData.sizes}
                onChange={handleChange}
                required={formData.hasSizes}
                placeholder="S, M, L, XL (comma-separated)"
              />
              <small>Enter sizes separated by commas (e.g., "S, M, L, XL" or "Small, Medium, Large")</small>
            </div>
          )}

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="hasSizeChart"
                checked={formData.hasSizeChart}
                onChange={handleChange}
              />
              <span>This product has a size chart</span>
            </label>
          </div>

          {formData.hasSizeChart && (
            <div className="form-group">
              <label>Size Chart *</label>
              <div className="size-chart-builder">
                <div className="size-chart-header">
                  <span>Size</span>
                  <span>Measurement</span>
                  <span>Action</span>
                </div>
                {formData.sizeChart.map((row, index) => (
                  <div key={index} className="size-chart-row">
                    <input
                      type="text"
                      placeholder="e.g., S, M, L"
                      value={row.size}
                      onChange={(e) => handleSizeChartChange(index, 'size', e.target.value)}
                    />
                    <input
                      type="text"
                      placeholder="e.g., Chest: 36\, Length: 28\"
                      value={row.measurement}
                      onChange={(e) => handleSizeChartChange(index, 'measurement', e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => removeSizeChartRow(index)}
                      className="remove-row-btn"
                      disabled={formData.sizeChart.length === 1}
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addSizeChartRow}
                  className="add-row-btn"
                >
                  + Add Row
                </button>
              </div>
              <small>Add rows to create your size chart. Each row represents a size and its measurements.</small>
            </div>
          )}

          <div className="form-actions">
            <button type="submit" disabled={loading} className="submit-button">
              {loading
                ? editingProductId
                  ? 'Updating Product...'
                  : 'Creating Product...'
                : editingProductId
                  ? 'Update Product'
                  : 'Create Product'}
            </button>
            {editingProductId && (
              <button
                type="button"
                onClick={resetForm}
                className="cancel-button"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;

