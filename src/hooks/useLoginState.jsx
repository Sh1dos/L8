import { useState, useEffect } from 'react';

const useLoginState = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedLoginState = localStorage.getItem('isLoggedIn');
    const savedUser = localStorage.getItem('user');
    
    if (savedLoginState === 'true' && savedUser) {
      setIsLoggedIn(true);
      const parsedUser = JSON.parse(savedUser);
      setUser({
        ...parsedUser,
        role: parsedUser.role || 'user'
      });
    }
  }, []);

  const login = (userData) => {
    const userWithRole = {
      ...userData,
      role: userData.role || 'user' 
    };
    setIsLoggedIn(true);
    setUser(userWithRole);
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('user', JSON.stringify(userWithRole));
  };

  const logout = () => {
    setIsLoggedIn(false);
    setUser(null);
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('user');
  };

  return {
    isLoggedIn,
    user,
    login,
    logout
  };
};

export default useLoginState;