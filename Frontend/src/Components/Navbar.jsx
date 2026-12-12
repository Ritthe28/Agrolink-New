import { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faBookmark, faCartShopping, faUser, faXmark } from "@fortawesome/free-solid-svg-icons";
import { AuthContext } from "../context/AuthContext.jsx";
import Brand from "./Brand.jsx";

const links = [
  { label: "Home", path: "/" },
  { label: "Market", path: "/market" },
  { label: "Products", path: "/products" },
  { label: "About", path: "/about" }
];

// Show marketplace navigation and actions for the signed-in role.
const Navbar = () => {
  const [isMenu, setIsMenu] = useState(false);
  const toggle = useRef(null);
  const { user, logout } = useContext(AuthContext);
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const savedPage = pathname === "/products" && new URLSearchParams(search).get("saved") === "1";
  const buyer = user?.role === "consumer" || user?.role === "seller";
  const dashboard = user && user.role !== "admin" ? "/" + user.role + "/dashboard" : null;

  // Close the mobile menu after following a link.
  const closeMenu = () => {
    setIsMenu(false);
  };

  // Close the mobile menu on Escape and return focus to its button.
  useEffect(() => {
    if (!isMenu) return;

    // Dismiss the menu even when focus has moved outside the navigation.
    const handleMenuKey = (event) => {
      if (event.key === "Escape") {
        setIsMenu(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener("keydown", handleMenuKey);
    return () => document.removeEventListener("keydown", handleMenuKey);
  }, [isMenu]);

  // End the current session and open the sign-in page.
  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/login");
  };

  return (
    <header className="site-header">
      <nav className="site-container header-row" aria-label="Main navigation">
        <Brand onClick={closeMenu} />
        <button ref={toggle} type="button" aria-label={isMenu ? "Close menu" : "Open menu"} aria-expanded={isMenu} aria-controls="navigation-links" className="action action-secondary menu-toggle p-0" onClick={() => setIsMenu(!isMenu)}>
          <FontAwesomeIcon icon={isMenu ? faXmark : faBars} />
        </button>
        <div id="navigation-links" className="nav-panel" data-open={isMenu}>
          <div className="nav-links">
            {links.map((link) => (
              <Link key={link.path} to={link.path} onClick={closeMenu} className="nav-link" aria-current={pathname === link.path && !savedPage ? "page" : undefined}>
                {link.label}
              </Link>
            ))}
          </div>
          <div className="nav-actions">
            <Link to="/products?saved=1" onClick={closeMenu} className="nav-link" aria-current={savedPage ? "page" : undefined}>
              <FontAwesomeIcon icon={faBookmark} /> Saved
            </Link>
            {buyer && (
              <Link to="/cart" onClick={closeMenu} className="nav-link" aria-current={pathname === "/cart" ? "page" : undefined}>
                <FontAwesomeIcon icon={faCartShopping} /> Cart
              </Link>
            )}
            {user ? (
              <>
                {user.role === "farmer" && <Link to="/farmer/add-product" onClick={closeMenu} className="nav-link">Add Product</Link>}
                {dashboard && <Link to={dashboard} onClick={closeMenu} className="nav-link" aria-current={pathname === dashboard ? "page" : undefined}>Dashboard</Link>}
                <Link to="/profile" onClick={closeMenu} className="nav-link" aria-current={pathname === "/profile" ? "page" : undefined}><FontAwesomeIcon icon={faUser} /> Profile</Link>
                <button type="button" onClick={handleLogout} className="action action-secondary">Sign out</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={closeMenu} className="nav-link" aria-current={pathname === "/login" ? "page" : undefined}>Sign in</Link>
                <Link to="/signup" onClick={closeMenu} className="action action-primary">Join AgroLink</Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
