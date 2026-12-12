import { useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { marketProducts } from "../assets/assets.js";

// Show the existing market categories and link to matching live listings.
const Market = () => {
  const [category, setCategory] = useState(marketProducts[1]);

  return (
    <div className="site-container page-shell">
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="page-title">Explore the market</h1>
          <p className="muted mt-3 max-w-xl text-lg">Choose a category to discover products and search current farmer listings.</p>
        </div>
        <Link to="/products" className="action action-primary">Browse all listings <FontAwesomeIcon icon={faArrowRight} /></Link>
      </header>

      <div className="mt-8 flex flex-wrap gap-2" aria-label="Market categories">
        {marketProducts.map((product) => (
          <button
            key={product.name}
            type="button"
            onClick={() => setCategory(product)}
            aria-pressed={category.name === product.name}
            className="action action-secondary aria-pressed:border-[#285b3e] aria-pressed:bg-[#eaf0df]"
          >
            <img className="size-5 object-contain" src={product.image} alt="" />
            {product.name}
          </button>
        ))}
      </div>

      <section className="panel mt-6 p-5 sm:p-8" aria-labelledby="market-selection">
        <h2 id="market-selection" className="section-title mb-5 text-3xl">{category.name}</h2>
        {category.items.length === 0 && (
          <div className="empty-state rounded-xl bg-[#f3f4eb]">
            <span className="icon-tile"><FontAwesomeIcon icon={faMagnifyingGlass} /></span>
            <p className="muted mt-3">No products to browse in this category yet.</p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {category.items.map((item) => (
            <Link
              key={item.name}
              to={{ pathname: "/products", search: new URLSearchParams({ q: item.name }).toString() }}
              className="flex min-w-0 flex-col items-center gap-3 rounded-xl border border-[#e0e4d7] bg-[#f5f6ee] p-4 text-center font-semibold hover:border-[#9caf96]"
            >
              <img src={item.image} alt="" className="aspect-square h-16 object-contain" loading="lazy" />
              <span className="wrap-anywhere">{item.name}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Market;
