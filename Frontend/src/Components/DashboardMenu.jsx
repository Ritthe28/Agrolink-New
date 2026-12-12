import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faBasketShopping, faCartShopping, faReceipt } from "@fortawesome/free-solid-svg-icons";

const buyerLinks = [
  { path: "/products", title: "Browse produce", detail: "Find fresh products from farmers.", icon: faBasketShopping },
  { path: "/cart", title: "My cart", detail: "Review items and place an order.", icon: faCartShopping },
  { path: "/orders", title: "My orders", detail: "Check payment and delivery status.", icon: faReceipt }
];

// Present dashboard shortcuts as large, accessible links.
const DashboardMenu = ({ title, links = buyerLinks }) => {
  return (
    <div className="site-container page-shell">
      <h1 className="page-title mb-7">{title}</h1>
      <div className="grid gap-4 md:grid-cols-3">
        {links.map((link) => (
          <Link to={link.path} key={link.path} className="panel group flex min-w-0 flex-col p-5 transition hover:border-[#9bb098] sm:p-6">
            <div className="flex items-center justify-between">
              <span className="icon-tile"><FontAwesomeIcon icon={link.icon} /></span>
              <FontAwesomeIcon icon={faArrowRight} className="muted text-sm group-hover:text-[#163d2a]" />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-[#163d2a]">{link.title}</h2>
            <p className="muted mt-1 text-sm">{link.detail}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default DashboardMenu;
