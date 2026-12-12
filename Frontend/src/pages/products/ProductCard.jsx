import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBookmark, faCartShopping, faLeaf, faLocationDot } from "@fortawesome/free-solid-svg-icons";

const priceFormat = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

// Show the listing, save button and purchase controls for one product.
const ProductCard = ({ product, category, saved, canBuy, adding, onToggleSaved, onAdd }) => {
  const { _id: id, name, farmer, location, price, unit, quantityAvailable, description, images } = product;
  const farmLocation = [location?.village, location?.district, location?.state].filter(Boolean).join(", ");
  const available = quantityAvailable >= 1;

  return (
    <article className="panel flex min-w-0 flex-col overflow-hidden">
      <div className="relative isolate grid h-44 place-items-center overflow-hidden bg-linear-to-br from-[#e9efdf] to-[#dce8d4] sm:h-48">
        <FontAwesomeIcon icon={faLeaf} className="text-5xl text-[#608464]" />
        {images?.[0] && (
          <img src={images[0]} alt={name} loading="lazy" onError={(event) => { event.currentTarget.hidden = true; }} className="absolute inset-0 h-full w-full object-cover" />
        )}
        <span className="absolute top-3 left-3 rounded-full bg-[#fffefa] px-3 py-1 text-xs font-semibold text-[#285b3e]">{category || "Produce"}</span>
        <button type="button" aria-label={"Save " + name} aria-pressed={saved} onClick={() => onToggleSaved(id)} className="action action-secondary absolute top-3 right-3 size-11 p-0 aria-pressed:border-[#285b3e] aria-pressed:bg-[#285b3e] aria-pressed:text-white">
          <FontAwesomeIcon icon={faBookmark} />
        </button>
      </div>
      <div className="flex grow flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 className="text-xl font-semibold wrap-anywhere text-[#163d2a]">{name}</h2>
          <p className={available ? "text-xs font-semibold text-[#285b3e]" : "text-xs font-semibold text-red-800"}>
            {available ? quantityAvailable + " " + unit + " available" : "Out of stock"}
          </p>
        </div>
        {farmer?.name && <p className="muted mt-1 text-sm wrap-anywhere">{farmer.name}</p>}
        {farmLocation && <p className="muted mt-1 flex items-baseline gap-1.5 text-sm wrap-anywhere"><FontAwesomeIcon icon={faLocationDot} className="shrink-0" /> {farmLocation}</p>}
        {description && <p className="mt-3 text-sm leading-relaxed wrap-anywhere">{description}</p>}
        <div className="mt-auto pt-4">
          <div className="border-t border-[#e4e6da] pt-3">
            <p className="text-xl font-semibold text-[#163d2a]">{priceFormat.format(price)} <span className="muted text-sm font-normal">/ {unit}</span></p>
            {canBuy && available && (
              <form onSubmit={(event) => onAdd(event, id)} className="mt-3 flex items-end gap-2">
                <label className="grid w-16 shrink-0 gap-1 text-xs font-semibold sm:w-[4.5rem]">
                  Qty
                  <input
                    aria-label={"Quantity for " + name}
                    className="control px-2"
                    type="number"
                    name="quantity"
                    defaultValue={1}
                    required
                    min={1}
                    max={quantityAvailable}
                    step="any"
                    disabled={Boolean(adding)}
                  />
                </label>
                <button type="submit" disabled={Boolean(adding)} className="action action-primary grow px-2 text-sm">
                  <FontAwesomeIcon icon={faCartShopping} />
                  {adding === id ? "Adding..." : "Add to cart"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
