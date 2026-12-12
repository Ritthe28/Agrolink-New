import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEnvelope, faPhone } from "@fortawesome/free-solid-svg-icons";
import { faFacebookF, faInstagram, faLinkedinIn, faTwitter, faYoutube } from "@fortawesome/free-brands-svg-icons";
import Brand from "./Brand.jsx";

const menuLinks = [
  { label: "Explore the market", path: "/market" },
  { label: "Browse products", path: "/products" },
  { label: "Saved listings", path: "/products?saved=1" },
  { label: "About AgroLink", path: "/about" }
];

const socialLinks = [
  { label: "Facebook", url: "https://facebook.com", icon: faFacebookF },
  { label: "Twitter", url: "https://twitter.com", icon: faTwitter },
  { label: "Instagram", url: "https://instagram.com", icon: faInstagram },
  { label: "YouTube", url: "https://youtube.com", icon: faYoutube },
  { label: "LinkedIn", url: "https://linkedin.com", icon: faLinkedinIn }
];

// Show marketplace links and contact details in the footer.
const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="site-container">
        <div className="grid gap-8 py-10 sm:grid-cols-2 sm:py-12 lg:grid-cols-[1.3fr_.8fr_1fr]">
          <div>
            <Brand />
            <p className="mt-4 max-w-64 text-sm leading-relaxed">A marketplace for farmers, buyers and delivery partners.</p>
          </div>
          <div>
            <h2 className="mb-3 font-semibold text-white">Explore</h2>
            <ul className="grid gap-2.5 text-sm">
              {menuLinks.map((link) => (
                <li key={link.path}><Link to={link.path} className="hover:underline hover:underline-offset-4">{link.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-3 font-semibold text-white">Contact</h2>
            <address className="grid gap-2.5 text-sm not-italic">
              <a href="tel:+917620691091" className="flex w-fit items-center gap-2.5 hover:underline"><FontAwesomeIcon icon={faPhone} /> +91-7620691091</a>
              <p className="flex items-center gap-2.5 wrap-anywhere"><FontAwesomeIcon icon={faEnvelope} /> sahilwankhede72@example.com</p>
            </address>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {socialLinks.map((link) => (
                <a key={link.label} href={link.url} aria-label={link.label} target="_blank" rel="noopener noreferrer" className="grid size-10 place-items-center rounded-lg border border-white/20 hover:bg-white/10">
                  <FontAwesomeIcon icon={link.icon} />
                </a>
              ))}
            </div>
          </div>
        </div>
        <p className="border-t border-white/20 py-4 text-sm">© {new Date().getFullYear()} AgroLink</p>
      </div>
    </footer>
  );
};

export default Footer;
