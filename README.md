# Merch Store

A modern e-commerce application for browsing and purchasing merchandise, built with React and Back4App.

## Features

- 🔐 User authentication (Login/Register) - Required to access the app
- 👑 Admin Panel - Superuser role to add products from the frontend
- 📸 Cloudinary Integration - Upload and manage product images
- 🛍️ Browse products with a beautiful, responsive UI
- 🔍 View detailed product information
- 🛒 Add items to shopping cart
- 💳 Complete checkout process
- 📦 Order management with Back4App database

## Tech Stack

- **Frontend**: React 18 with Vite
- **Routing**: React Router DOM
- **Backend**: Back4App (Parse SDK)
- **Styling**: CSS3 with modern design

## Setup Instructions

### 1. Install Dependencies

```bash
cd merch_store
npm install
```

### 2. Configure Back4App

1. Create a Back4App account at [back4app.com](https://www.back4app.com)
2. Create a new app in your Back4App dashboard
3. Get your Application ID and JavaScript Key from the app settings
4. Create a `.env` file in the `merch_store` directory:

```env
VITE_PARSE_APPLICATION_ID=your_application_id_here
VITE_PARSE_JAVASCRIPT_KEY=your_javascript_key_here
VITE_PARSE_SERVER_URL=https://parseapi.back4app.com/
VITE_CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_upload_preset_name
```

Alternatively, you can edit `src/config/parse.js` and `src/config/cloudinary.js` directly with your credentials.

### 3. Configure Cloudinary (for Image Uploads)

1. Create a free account at [cloudinary.com](https://cloudinary.com)
2. Go to your Cloudinary Dashboard
3. Copy your **Cloud Name** (found in the dashboard)
4. Create an **Upload Preset**:
   - Go to Settings → Upload
   - Click "Add upload preset"
   - Set it to "Unsigned" (for client-side uploads)
   - Save the preset name
5. Add your Cloudinary credentials to your `.env` file (see step 2)

### 4. Set Up Admin User

1. Register a user account through the app (or create one in Back4App dashboard)
2. In Back4App dashboard, go to **Core** → **Browser** → **_User** class
3. Find your user record and click to edit it
4. Add a new column: `isAdmin` (Boolean)
5. Set the value to `true` for your user account
6. Save the changes

Now you'll have access to the Admin Panel!

### 5. Set Up Back4App Database Schema

**Note:** Back4App automatically creates a `_User` class for authentication, so you don't need to create it manually.

In your Back4App dashboard, create the following Parse Classes:

#### Product Class
- `name` (String) - Product name
- `description` (String) - Product description
- `price` (Number) - Product price
- `imageUrl` (String) - URL to product image
- `stock` (Number) - Available stock quantity
- `category` (String) - Product category (optional)

#### Order Class
- `items` (Array) - Array of order items
- `totalAmount` (Number) - Total order amount
- `customerName` (String) - Customer's full name
- `customerEmail` (String) - Customer's email
- `shippingAddress` (String) - Shipping address
- `status` (String) - Order status (default: "pending")

### 4. Add Sample Products

You can add products through the Back4App dashboard or use the Parse SDK. Here's an example of how to add a product programmatically:

```javascript
const Product = Parse.Object.extend('Product');
const product = new Product();
product.set('name', 'Cool T-Shirt');
product.set('description', 'A really cool t-shirt');
product.set('price', 29.99);
product.set('imageUrl', 'https://example.com/image.jpg');
product.set('stock', 50);
product.set('category', 'apparel');
await product.save();
```

### 6. Set Up Back4App Security (Class-Level Permissions)

To ensure only admins can create/update products:

1. In Back4App dashboard, go to **Core** → **Browser** → **Product** class
2. Click on **Security** tab
3. Under **Class-Level Permissions (CLP)**:
   - **Create**: Set to "Only authenticated users" (or use Cloud Code for admin-only)
   - **Update**: Set to "Only authenticated users" (or use Cloud Code for admin-only)
   - **Read**: Set to "Public" (so all users can view products)
   - **Delete**: Set to "Only authenticated users" (or use Cloud Code for admin-only)

**Note:** For stricter security, you can use Cloud Code to check the `isAdmin` field before allowing create/update/delete operations.

### 7. Run the Application

```bash
npm start
```

Or alternatively:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Project Structure

```
merch_store/
├── src/
│   ├── components/       # React components
│   │   ├── ProductList.jsx
│   │   ├── ProductDetail.jsx
│   │   ├── Cart.jsx
│   │   ├── Checkout.jsx
│   │   ├── OrderSuccess.jsx
│   │   ├── Navbar.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── AdminPanel.jsx
│   │   └── ImageUpload.jsx
│   ├── context/          # React context
│   │   ├── CartContext.jsx
│   │   └── AuthContext.jsx
│   ├── services/         # API services
│   │   ├── productService.js
│   │   └── orderService.js
│   ├── config/          # Configuration
│   │   ├── parse.js
│   │   └── cloudinary.js
│   ├── App.jsx          # Main app component
│   └── main.jsx         # Entry point
├── package.json
└── vite.config.js
```

## Usage

### For Regular Users:
1. **Register/Login**: First-time users must register, existing users can login
2. **Browse Products**: View all available products on the home page (requires login)
3. **View Details**: Click on any product to see more information
4. **Add to Cart**: Add items to your shopping cart
5. **Checkout**: Proceed to checkout and enter your shipping information
6. **Place Order**: Complete your purchase - orders are saved to Back4App
7. **Logout**: Click the logout button in the navbar when done

### For Admin Users:
1. **Login** with your admin account
2. **Access Admin Panel**: Click "Admin Panel" in the navbar (only visible to admins)
3. **Add Products**: 
   - Fill in product details (name, description, price, stock, category)
   - Upload product image using Cloudinary (drag & drop or click to select)
   - Click "Create Product" to save to Back4App
4. Products will immediately appear in the store for all users

## Development

- `npm start` - Start development server (or `npm run dev`)
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Notes

- The shopping cart is stored in localStorage, so it persists across page refreshes
- Make sure your Back4App app has proper security settings configured
- For production, consider adding payment processing integration
- Image URLs should be publicly accessible
