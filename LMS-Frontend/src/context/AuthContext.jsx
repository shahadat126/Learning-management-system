
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import api from "../services/api";

// Create Authentication Context
const AuthContext = createContext(null);

// Authentication Provider
export function AuthProvider({ children }) {

  // Previously logged-in user from sessionStorage
  const [user, setUser] = useState(() => {
    try {
      const savedUser = sessionStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      sessionStorage.removeItem("user");
      return null;
    }
  });

  // Login function
  const login = async (username, password) => {

    const response = await api.post("users/login/", {
      username,
      password,
    });

    const { access, refresh, user } = response.data;

    if (!access || !refresh || !user) {
      throw new Error("Invalid login response from server.");
    }

    sessionStorage.setItem("access", access);
    sessionStorage.setItem("refresh", refresh);
    sessionStorage.setItem("user", JSON.stringify(user));

    setUser(user);

    return user;
  };

  // Update logged-in user information
  const updateUser = (updatedData) => {

    const updatedUser = {
      ...user,
      ...updatedData,
    };

    sessionStorage.setItem(
      "user",
      JSON.stringify(updatedUser)
    );

    setUser(updatedUser);
  };

  // Logout function
  const logout = async () => {

    const refreshToken = sessionStorage.getItem("refresh");

    try {
      if (refreshToken) {
        await api.post("users/logout/", {
          refresh: refreshToken,
        });
      }

    } catch (error) {
      console.error(
        "Backend Logout Error:",
        error.response?.data || error.message
      );

    } finally {
      sessionStorage.removeItem("access");
      sessionStorage.removeItem("refresh");
      sessionStorage.removeItem("user");

      setUser(null);
    }
  };

  // Clear user state if token refresh fails
  useEffect(() => {

    const handleAuthLogout = () => {
      sessionStorage.removeItem("access");
      sessionStorage.removeItem("refresh");
      sessionStorage.removeItem("user");

      setUser(null);
    };

    window.addEventListener("auth:logout", handleAuthLogout);

    return () => {
      window.removeEventListener("auth:logout", handleAuthLogout);
    };

  }, []);

  // Authentication status
  const isAuthenticated = Boolean(
    user && sessionStorage.getItem("access")
  );

  // Share authentication data
  const value = {
    user,
    isAuthenticated,
    login,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook
export function useAuth() {

  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
