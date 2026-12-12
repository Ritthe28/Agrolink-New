import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { deleteProduct, getMyProducts } from "../../services/productService.js";

// List the farmer's active products with edit and delete actions.
const FarmerProducts = () => {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState("");

  // Load products for the signed-in farmer.
  useEffect(() => {
    // Read the product list from the API.
    const loadProducts = async () => {
      try {
        const { data } = await getMyProducts();
        setProducts(data.products);
      } catch (error) {
        setError(error.response?.data?.message || "Could not load your products.");
      }
    };
    loadProducts();
  }, []);

  // Delete the selected listing after the farmer confirms.
  const handleDelete = async (product) => {
    if (!window.confirm("Remove " + product.name + " from the marketplace?")) return;

    setDeleting(product._id);
    try {
      const { data } = await deleteProduct(product._id);
      setProducts(products.filter((entry) => entry._id !== data.product._id));
      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete the product");
    } finally {
      setDeleting("");
    }
  };

  return (
    <div className="site-container page-shell">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">My Products</h1>
        <Link to="/farmer/add-product" className="action action-primary">Add Product</Link>
      </div>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {!error && products === null && <p>Loading products...</p>}
      {products?.length === 0 && <p className="panel empty-state">You haven’t added any products yet.</p>}

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products?.map((product) => (
          <div key={product._id} className="panel min-w-0 p-5">
            {product.images?.[0] && (
              <img src={product.images[0]} alt={product.name} className="h-44 w-full rounded-lg object-cover" />
            )}
            <h2 className="mt-2 font-semibold">{product.name}</h2>
            <p className="muted">₹{product.price} / {product.unit}</p>
            <p className="muted">{product.quantityAvailable} {product.unit} in stock</p>
            <Link to={"/farmer/products/" + product._id + "/edit"} className="action action-primary mt-4 w-full">
              Edit
            </Link>
            <button
              type="button"
              onClick={() => handleDelete(product)}
              disabled={Boolean(deleting)}
              className="action action-secondary mt-2 w-full text-red-800"
            >
              {deleting === product._id ? "Deleting..." : "Delete"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FarmerProducts;
