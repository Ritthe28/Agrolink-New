import { faBasketShopping, faPlus, faReceipt } from "@fortawesome/free-solid-svg-icons";
import DashboardMenu from "../../Components/DashboardMenu.jsx";

const links = [
  { path: "/farmer/products", title: "My products", detail: "Manage your listings and available stock.", icon: faBasketShopping },
  { path: "/farmer/orders", title: "Orders", detail: "View orders for your products.", icon: faReceipt },
  { path: "/farmer/add-product", title: "Add product", detail: "List produce in the marketplace.", icon: faPlus }
];

// Open the farmer's listings, incoming orders and product form.
const FarmerDashboard = () => {
  return <DashboardMenu title="Farmer dashboard" links={links} />;
};

export default FarmerDashboard;
