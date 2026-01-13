import React, { createContext, useState, useCallback } from 'react';

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  const updateUserProfile = useCallback((profile) => {
    setUserProfile(profile);
  }, []);

  const value = {
    userProfile,
    loading,
    setLoading,
    updateUserProfile,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};
