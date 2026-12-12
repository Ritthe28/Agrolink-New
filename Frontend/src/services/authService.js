import api from "./api.js";

// Register a new account.
export const signupUser = (data) => {
  return api.post("/users/signup", data);
};

// Sign in with an email address and password.
export const loginUser = (data) => {
  return api.post("/users/login", data);
};
