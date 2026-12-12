import { useState } from "react";
import { ToastContainer } from "react-toastify";
import { AuthContext } from "./context/AuthContext.jsx";
import AppRoutes from "./routes/AppRoutes.jsx";

// Restore a saved session when the app opens.
const getSavedUser = () => {
  try {
    const savedUser = JSON.parse(localStorage.getItem("user"));
    const id = savedUser?.id || savedUser?._id;
    if (localStorage.getItem("token") && id && savedUser.role) {
      const { name, email, phone, role } = savedUser;
      return { id, name, email, phone, role };
    }
  } catch {
    return null;
  }
  return null;
};

// Provide one sign-in state for all AgroLink pages.
const App = () => {
  const [user, setUser] = useState(getSavedUser);

  // Save the account and token returned by the API.
  const login = (token, account) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(account));
    setUser(account);
  };

  // Remove the current session from the browser.
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <AppRoutes />
      <ToastContainer position="bottom-right" limit={2} />
    </AuthContext.Provider>
  );
};

export default App;
