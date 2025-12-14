import { createContext, useContext, useState, useEffect } from 'react';
import Parse from '../config/parse';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const currentUser = Parse.User.current();
    if (currentUser) {
      setUser(currentUser);
    }
    setLoading(false);
  }, []);

  const signUp = async (username, email, password) => {
    try {
      const user = new Parse.User();
      user.set('username', username);
      user.set('email', email);
      user.set('password', password);
      await user.signUp();
      setUser(user);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logIn = async (username, password) => {
    try {
      const user = await Parse.User.logIn(username, password);
      setUser(user);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logOut = async () => {
    try {
      await Parse.User.logOut();
      setUser(null);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const isAdmin = user ? user.get('isAdmin') === true : false;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signUp,
        logIn,
        logOut,
        isAuthenticated: !!user,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

