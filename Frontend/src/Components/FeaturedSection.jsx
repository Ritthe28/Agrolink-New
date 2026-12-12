import { useContext } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAppleWhole, faArrowRight, faBasketShopping, faCarrot, faLocationDot, faSeedling, faTruck, faWheatAwn } from "@fortawesome/free-solid-svg-icons";
import { AuthContext } from "../context/AuthContext.jsx";

const benefits = [
  { icon: faSeedling, label: "Direct from farmers", detail: "See the grower on each listing" },
  { icon: faLocationDot, label: "Browse by location", detail: "Find listings by district or state" },
  { icon: faTruck, label: "Cash on delivery", detail: "Pay when your order arrives" }
];

const categories = [
  { name: "Vegetables", id: "vegetable", icon: faCarrot },
  { name: "Fruit", id: "fruit", icon: faAppleWhole },
  { name: "Grains", id: "grain", icon: faWheatAwn },
  { name: "Other products", id: "other", icon: faBasketShopping }
];

// Guide visitors to live categories and the right page for selling produce.
const FeaturedSection = () => {
  const { user } = useContext(AuthContext);

  return (
    <div className="site-container">
      <ul className="home-benefits" aria-label="How the marketplace works">
        {benefits.map((benefit) => (
          <li key={benefit.label} className="home-benefit">
            <span className="icon-tile"><FontAwesomeIcon icon={benefit.icon} /></span>
            <div>
              <p className="font-semibold">{benefit.label}</p>
              <p className="muted text-sm">{benefit.detail}</p>
            </div>
          </li>
        ))}
      </ul>

      <section className="py-12 sm:py-16" aria-labelledby="browse-categories">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <h2 id="browse-categories" className="section-title">Shop by category</h2>
          <Link to="/products" className="text-link inline-flex items-center gap-2">View all listings <FontAwesomeIcon icon={faArrowRight} className="text-xs" /></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {categories.map((category) => (
            <Link to={"/products?category=" + category.id} key={category.id} className="category-card flex min-h-28 flex-col justify-between gap-4 sm:min-h-36">
              <span className="grid size-12 place-items-center rounded-xl bg-white/65 text-2xl"><FontAwesomeIcon icon={category.icon} /></span>
              <span className="flex items-center justify-between gap-2 font-semibold">{category.name}<FontAwesomeIcon icon={faArrowRight} className="shrink-0 text-xs" /></span>
            </Link>
          ))}
        </div>
      </section>

      {(!user || user.role === "farmer") && (
        <section className="mb-12 flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-[#eaf0df] p-6 sm:mb-16 sm:p-9" aria-labelledby="sell-on-agrolink">
          <div>
            <h2 id="sell-on-agrolink" className="section-title">Grow for your community.</h2>
            <p className="muted mt-2">Set your own prices and sell your produce directly to buyers.</p>
          </div>
          <Link to={user ? "/farmer/add-product" : "/signup?role=farmer"} className="action action-primary">
            {user ? "Add a listing" : "Join as a farmer"} <FontAwesomeIcon icon={faArrowRight} />
          </Link>
        </section>
      )}
    </div>
  );
};

export default FeaturedSection;
