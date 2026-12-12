import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { signupUser } from "../../services/authService.js";
import AuthLayout from "../../Components/AuthLayout.jsx";

// Display the signup form and let users choose their marketplace role.
const Signup = () => {
  const [loading, setLoading] = useState(false);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const selectedRole = params.get("role");
  const defaultRole = ["farmer", "consumer", "seller", "delivery"].includes(selectedRole) ? selectedRole : "farmer";

  // Register the account and send the user to the login page.
  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    try {
      const { data } = await signupUser({
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        password: form.get("password"),
        role: form.get("role")
      });
      toast.success(data.message);
      navigate("/login", { state });
    } catch (error) {
      toast.error(error.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account">
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="grid gap-1.5 text-sm font-semibold">
          Full Name
          <input name="name" autoComplete="name" required className="control" />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Email
          <input name="email" type="email" autoComplete="email" required className="control" />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Phone Number
          <input name="phone" type="tel" autoComplete="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} title="Enter 10 digits" required className="control" />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Password
          <input name="password" type="password" autoComplete="new-password" minLength={6} required className="control" />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Register As
          <select name="role" defaultValue={defaultRole} className="control">
            <option value="farmer">Farmer</option>
            <option value="consumer">Consumer</option>
            <option value="seller">Local Seller</option>
            <option value="delivery">Delivery Person</option>
          </select>
        </label>
        <button type="submit" disabled={loading} className="action action-primary w-full">
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>
      <p className="muted mt-6 text-sm">
        Already have an account? <Link to="/login" state={state} className="text-link">Sign in</Link>
      </p>
    </AuthLayout>
  );
};

export default Signup;
