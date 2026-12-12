import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { createProduct, getMyProducts, updateProduct } from "../../services/productService.js";

const locationFields = { village: "Village", district: "District", state: "State" };

// Let farmers create a listing or edit one they already own.
const AddProduct = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [savedProduct, setSavedProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const product = productId ? savedProduct : null;
  const inputClass = "control mt-1";

  // Load the farmer's existing product before showing the edit form.
  useEffect(() => {
    if (!productId) return;

    // Find the listing in the farmer's product list.
    const loadProduct = async () => {
      setLoadError("");
      try {
        const { data } = await getMyProducts();
        const match = data.products.find((entry) => entry._id === productId);
        if (match) setSavedProduct(match);
        else setLoadError("Product not found.");
      } catch (error) {
        setLoadError(error.response?.data?.message || "Could not load this product.");
      }
    };
    loadProduct();
  }, [productId]);

  // Send the product fields and the selected image to the API.
  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (!form.get("image")?.size) form.delete("image");
    for (const field of Object.keys(locationFields)) {
      const name = "location[" + field + "]";
      const value = form.get(name).trim();
      if (value === (product?.location?.[field] || "")) form.delete(name);
      else form.set(name, value);
    }
    if (productId && Number(form.get("quantityAvailable")) === product.quantityAvailable) {
      form.delete("quantityAvailable");
    }
    setLoading(true);
    try {
      const response = productId ? await updateProduct(productId, form) : await createProduct(form);
      toast.success(response.data.message);
      navigate("/farmer/products");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save the product");
    } finally {
      setLoading(false);
    }
  };

  if (productId && loadError) {
    return (
      <div className="site-container page-shell">
        <p role="alert" className="text-red-700">{loadError}</p>
        <Link to="/farmer/products" className="text-link mt-4 inline-block">Back to My Products</Link>
      </div>
    );
  }
  if (productId && product?._id !== productId) {
    return <p className="site-container page-shell">Loading product...</p>;
  }

  return (
    <div className="site-container page-shell">
      <div className="panel mx-auto max-w-2xl p-5 sm:p-8">
        <h1 className="section-title mb-6">
          {productId ? "Edit Product" : "Add New Product"}
        </h1>
        <form key={productId || "new"} onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm font-semibold">
            Product name
            <input name="name" defaultValue={product?.name} required className={inputClass} />
          </label>
          <label className="block text-sm font-semibold">
            Description
            <textarea name="description" defaultValue={product?.description} className={inputClass} />
          </label>
          <label className="block text-sm font-semibold">
            Category
            <select name="category" defaultValue={product?.category || "vegetable"} className={inputClass}>
              <option value="vegetable">Vegetable</option>
              <option value="fruit">Fruit</option>
              <option value="grain">Grain</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label className="block text-sm font-semibold">
            Price
            <input type="number" name="price" defaultValue={product?.price} min="0" step="any" required className={inputClass} />
          </label>
          <label className="block text-sm font-semibold">
            Quantity available
            <input type="number" name="quantityAvailable" defaultValue={product?.quantityAvailable} min="0" step="any" required className={inputClass} />
          </label>
          <label className="block text-sm font-semibold">
            Unit
            <select name="unit" defaultValue={product?.unit || "kg"} className={inputClass}>
              <option value="kg">Kg</option>
              <option value="gram">Gram</option>
              <option value="piece">Piece</option>
            </select>
          </label>
          <fieldset className="rounded-lg border border-gray-300 p-3">
            <legend className="px-1 font-semibold">Farm location (optional)</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {Object.entries(locationFields).map(([field, label]) => (
                <label key={field}>
                  {label}
                  <input name={"location[" + field + "]"} defaultValue={product?.location?.[field]} className={inputClass} />
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block text-sm font-semibold">
            {product?.images?.[0] ? "Replace image (optional)" : "Product image (optional)"}
            <input type="file" name="image" accept=".jpg,.jpeg,.png" className="mt-1 block w-full" />
          </label>
          <button type="submit" disabled={loading} className="action action-primary w-full">
            {loading ? "Saving..." : "Save Product"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;
