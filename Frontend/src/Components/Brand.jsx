import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSeedling } from "@fortawesome/free-solid-svg-icons";

// Link the AgroLink wordmark to the homepage.
const Brand = ({ onClick }) => {
  return (
    <Link to="/" onClick={onClick} className="brand" aria-label="AgroLink home">
      <span className="brand-mark"><FontAwesomeIcon icon={faSeedling} /></span>
      <span>AgroLink</span>
    </Link>
  );
};

export default Brand;
