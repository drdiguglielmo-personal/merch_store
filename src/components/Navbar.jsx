import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './Navbar.css';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logOut } = useAuth();
  const { getTotalItems } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logOut();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <img src="/NROTClogo.png" alt="ND NROTC" className="navbar-logo-img" />
          <h1>ND NROTC Ship Store</h1>
        </Link>
        <div className="navbar-links">
          {isAuthenticated ? (
            <>
              <Link to="/">Products</Link>
              <Link to="/cart" className="cart-link">
                Cart ({getTotalItems()})
              </Link>
              {isAdmin && (
                <Link to="/admin" className="admin-link">
                  Admin Panel
                </Link>
              )}
              <span className="user-info">Welcome, {user?.get('username')}</span>
              <button onClick={handleLogout} className="logout-btn">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

