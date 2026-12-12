import { useContext } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { AuthContext } from "../context/AuthContext.jsx";
import harvest from "../assets/farm-harvest.jpg";

// Introduce the marketplace and show the next action for the visitor.
const HeroSection = () => {
  const { user } = useContext(AuthContext);
  let secondary = { label: "Sell your harvest", path: "/signup?role=farmer" };
  if (user?.role === "farmer") secondary = { label: "List your produce", path: "/farmer/add-product" };
  else if (user) secondary = { label: "Explore the market", path: "/market" };

  return (
    <section className="site-container home-hero">
      <div>
        <h1 className="hero-title">Good food starts <em>at the farm.</em></h1>
        <p className="muted mt-6 max-w-md text-lg leading-relaxed sm:text-xl">
          Shop fresh vegetables, fruit and grains directly from farmers, or list your own harvest on AgroLink.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/products" className="action action-primary px-5">Browse produce <FontAwesomeIcon icon={faArrowRight} /></Link>
          <Link to={secondary.path} className="action action-secondary px-5">{secondary.label}</Link>
        </div>
      </div>
      <img src={harvest} className="hero-image" alt="Farmer sorting freshly harvested vegetables into a wooden crate" width="1448" height="1086" fetchPriority="high" />
    </section>
  );
};

export default HeroSection;
