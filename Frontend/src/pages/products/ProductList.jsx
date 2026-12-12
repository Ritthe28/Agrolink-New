import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBookmark, faCartShopping, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { toast } from "react-toastify";
import { AuthContext } from "../../context/AuthContext.jsx";
import { addToCart } from "../../services/cartService.js";
import { getAllProducts } from "../../services/productService.js";
import ProductCard from "./ProductCard.jsx";

const categories = { vegetable: "Vegetables", fruit: "Fruit", grain: "Grains", other: "Other" };
const savedKey = "agrolink.savedProducts";
const getRegion = (location) => [location?.district, location?.state].filter(Boolean).join(", ");

const getSaved = () => {
  try {
    const ids = JSON.parse(localStorage.getItem(savedKey));
    return new Set(Array.isArray(ids) ? ids.filter((id) => typeof id === "string") : []);
  } catch {
    return new Set();
  }
};

const ProductList = () => {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [adding, setAdding] = useState("");
  const [saved, setSaved] = useState(getSaved);
  const [params, setParams] = useSearchParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const canBuy = !user || ["consumer", "seller"].includes(user.role);

  const query = params.get("q") || "";
  const category = params.get("category") || "";
  const region = params.get("region") || "";
  const sort = params.get("sort") || "";
  const inStock = params.get("inStock") === "1";
  const savedOnly = params.get("saved") === "1";

  useEffect(() => {
    let active = true;
    getAllProducts()
      .then(({ data }) => {
        if (active) setProducts(data.products);
      })
      .catch((error) => {
        if (active) setError(error.response?.data?.message || "Could not load products.");
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  useEffect(() => {
    const syncSaved = (event) => {
      if (event.key === savedKey || event.key === null) setSaved(getSaved());
    };
    window.addEventListener("storage", syncSaved);
    return () => window.removeEventListener("storage", syncSaved);
  }, []);

  const setFilter = (name, value, replace = false) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace, preventScrollReset: true });
  };

  const toggleSaved = (id) => {
    const next = new Set(saved);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    try {
      localStorage.setItem(savedKey, JSON.stringify([...next]));
      setSaved(next);
    } catch {
      toast.error("Your browser could not save this listing.");
    }
  };


  const handleAddToCart = async (event, productId) => {
    event.preventDefault();
    if (!user) {
      navigate("/login", { state: { marketplaceSearch: params.toString() } });
      return;
    }

    const quantity = Number(new FormData(event.currentTarget).get("quantity"));
    setAdding(productId);
    try {
      await addToCart(productId, quantity);
      toast.success("Product added to cart");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not add the product to your cart");
    } finally {
      setAdding("");
    }
  };

  const regions = [...new Set((products ?? []).map((product) => getRegion(product.location)).filter(Boolean))].sort();
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = (products ?? []).filter((product) => {
    const searchable = [product.name, product.description, product.farmer?.name, product.location?.village, getRegion(product.location)]
      .join(" ").toLowerCase();

    return (!category || product.category === category)
      && (!region || getRegion(product.location) === region)
      && (!inStock || product.quantityAvailable >= 1)
      && (!savedOnly || saved.has(product._id))
      && words.every((word) => searchable.includes(word));
  });

  if (sort === "price-low") results.sort((a, b) => a.price - b.price);
  if (sort === "price-high") results.sort((a, b) => b.price - a.price);

  let emptyMessage = "No listings match these filters.";
  if (products?.length === 0) emptyMessage = "No products have been listed yet.";
  if (savedOnly && saved.size === 0) emptyMessage = "Use a listing's bookmark button to save it here.";

  const hasFilters = Boolean(query || category || region || sort || inStock || savedOnly);

  // Reset the catalog to all listings.
  const clearFilters = () => {
    setParams({}, { preventScrollReset: true });
  };

  // Request the listings again after a failed load.
  const retryProducts = () => {
    setError("");
    setAttempt(attempt + 1);
  };

  return (
    <div>
      <header className="bg-[#163d2a] text-white">
        <div className="site-container flex flex-wrap items-end justify-between gap-5 py-9 sm:py-12">
          <div>
            <h1 className="page-title text-white">{savedOnly ? "Saved listings" : "Fresh produce"}</h1>
            <p className="mt-3 max-w-lg text-lg text-[#e3eadf]">{savedOnly ? "Find the products you bookmarked on this browser." : "Find products by name, grower or location."}</p>
          </div>
          {user && canBuy && <Link to="/cart" className="action action-secondary"><FontAwesomeIcon icon={faCartShopping} /> View cart</Link>}
        </div>
      </header>

      <div className="site-container page-shell pt-6">
        <section aria-label="Filter products" className="panel p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1.15fr_1.15fr]">
            <label className="grid gap-1.5 text-sm font-semibold">
              Search products
              <span className="relative">
                <FontAwesomeIcon icon={faMagnifyingGlass} className="muted pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
                <input type="search" value={query} onChange={(event) => setFilter("q", event.target.value, true)} placeholder="Product, farm, or location" className="control pl-9" />
              </span>
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">
              Category
              <select value={category} onChange={(event) => setFilter("category", event.target.value)} className="control">
                <option value="">All categories</option>
                {Object.entries(categories).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">
              Farm location
              <select value={region} onChange={(event) => setFilter("region", event.target.value)} className="control">
                <option value="">All locations</option>
                {region && !regions.includes(region) && <option value={region}>{region}</option>}
                {regions.map((label) => <option key={label} value={label}>{label}</option>)}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">
              Sort by
              <select value={sort} onChange={(event) => setFilter("sort", event.target.value)} className="control">
                <option value="">Newest</option>
                <option value="price-low">Price, low to high</option>
                <option value="price-high">Price, high to low</option>
              </select>
            </label>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#e4e6da] pt-3 text-sm">
            <label className="flex min-h-11 cursor-pointer items-center gap-2">
              <input type="checkbox" checked={inStock} onChange={(event) => setFilter("inStock", event.target.checked ? "1" : "")} className="size-4 accent-[#285b3e]" />
              In stock only
            </label>
            <button type="button" aria-pressed={savedOnly} onClick={() => setFilter("saved", savedOnly ? "" : "1")} className="action action-secondary aria-pressed:border-[#285b3e] aria-pressed:bg-[#eaf0df]">
              <FontAwesomeIcon icon={faBookmark} /> Saved only
            </button>
            {hasFilters && <button type="button" onClick={clearFilters} className="text-link min-h-11 cursor-pointer">Clear filters</button>}
          </div>
        </section>

        {error && (
          <div className="panel empty-state mt-6">
            <p role="alert" className="text-red-800">{error}</p>
            <button type="button" onClick={retryProducts} className="action action-secondary mt-3">Try again</button>
          </div>
        )}

        {!error && products === null && (
          <>
            <p role="status" className="sr-only">Loading products...</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
              {[1, 2, 3].map((tile) => <div key={tile} className="panel h-64 bg-[#eaf0df] motion-safe:animate-pulse" />)}
            </div>
          </>
        )}

        {products && (
          <div className="mt-6">
            <p role="status" className="muted mb-4 text-sm font-semibold">{results.length} {results.length === 1 ? "listing" : "listings"}</p>
            {results.length === 0 ? (
              <div className="panel empty-state">
                <span className="icon-tile"><FontAwesomeIcon icon={savedOnly ? faBookmark : faMagnifyingGlass} /></span>
                <p className="mt-3 text-lg font-semibold">{emptyMessage}</p>
                {hasFilters && <button type="button" onClick={clearFilters} className="action action-secondary mt-4">Browse all listings</button>}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                {results.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    category={categories[product.category]}
                    saved={saved.has(product._id)}
                    canBuy={canBuy}
                    adding={adding}
                    onToggleSaved={toggleSaved}
                    onAdd={handleAddToCart}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductList;
