import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";

// Show the account details returned by AgroLink.
const Profile = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // Clear the account and return to the login page.
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="site-container page-shell">
      <div className="panel mx-auto max-w-lg p-5 sm:p-8">
        <h1 className="section-title mb-6">My profile</h1>

        <div className="grid gap-3 rounded-xl border border-[#e4e6da] p-4 wrap-anywhere">
          <p><strong>Name</strong> {user.name}</p>
          <p><strong>Email</strong> {user.email}</p>
          <p><strong>Phone</strong> {user.phone}</p>
          <p><strong>Role</strong> <span className="capitalize text-green-700">{user.role}</span></p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {user.role !== "admin" && <Link
            to={"/" + user.role + "/dashboard"}
            className="action action-primary"
          >
            Open Dashboard
          </Link>}
          <button
            type="button"
            onClick={handleLogout}
            className="action action-secondary"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
