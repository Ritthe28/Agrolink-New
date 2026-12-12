import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";

// Keep the navigation and footer around the current page.
const Layout = ({ children }) => {
  const { pathname } = useLocation();

  // Start at the top when opening a different page.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-white focus:p-3">Skip to content</a>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="grow outline-none">{children}</main>
      <Footer />
    </div>
  );
};

export default Layout;
