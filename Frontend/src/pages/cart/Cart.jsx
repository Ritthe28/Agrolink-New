import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faCartShopping, faLeaf, faMoneyBillWave } from "@fortawesome/free-solid-svg-icons";
import { toast } from "react-toastify";
import { getCart, removeFromCart, updateCartQuantity } from "../../services/cartService.js";
import { placeOrder } from "../../services/orderService.js";

const priceFormat = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

// Show the buyer's cart and submit cash-on-delivery orders.
const Cart = () => {
  const [cart, setCart] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  // Load the buyer's current cart.
  useEffect(() => {
    // Read the populated cart from the API response.
    const loadCart = async () => {
      try {
        const { data } = await getCart();
        setCart(data.cart);
      } catch (error) {
        setError(error.response?.data?.message || "Could not load your cart.");
      }
    };
    loadCart();
  }, []);

  // Place the order and open the buyer's order history.
  const handlePlaceOrder = async () => {
    setBusy(true);
    try {
      const { data } = await placeOrder();
      toast.success(data.message);
      navigate("/orders");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not place the order");
    } finally {
      setBusy(false);
    }
  };

  // Remove a product and show the updated cart.
  const handleRemove = async (productId) => {
    setBusy(true);
    try {
      const { data } = await removeFromCart(productId);
      setCart(data.cart);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not remove the product");
    } finally {
      setBusy(false);
    }
  };

  // Save the quantity entered for this item.
  const handleQuantityChange = async (event, productId) => {
    event.preventDefault();
    const quantity = Number(new FormData(event.currentTarget).get("quantity"));
    setBusy(true);
    try {
      const { data } = await updateCartQuantity(productId, quantity);
      setCart(data.cart);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update the quantity");
    } finally {
      setBusy(false);
    }
  };

  let total = 0;
  let unavailable = false;
  for (const item of cart?.items || []) {
    total += item.product.price * item.quantity;
    if (!item.product.isActive || item.quantity > item.product.quantityAvailable) unavailable = true;
  }

  return (
    <div className="site-container page-shell">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">My cart</h1>
          {cart && <p className="muted mt-2">{cart.items.length} {cart.items.length === 1 ? "listing" : "listings"} in your cart</p>}
        </div>
        <Link to="/products" className="text-link inline-flex items-center gap-2"><FontAwesomeIcon icon={faArrowLeft} /> Continue shopping</Link>
      </header>

      {error && <p role="alert" className="panel p-5 text-red-800">{error}</p>}
      {!error && !cart && <p role="status" className="panel p-5">Loading cart...</p>}
      {cart?.items.length === 0 && (
        <div className="panel empty-state">
          <span className="icon-tile"><FontAwesomeIcon icon={faCartShopping} /></span>
          <p className="mt-3 text-xl font-semibold">Your cart is empty</p>
          <Link to="/products" className="action action-primary mt-4">Browse produce</Link>
        </div>
      )}

      {cart?.items.length > 0 && (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <ul className="grid gap-3">
            {cart.items.map((item) => (
              <li key={item._id} className="panel flex flex-wrap items-center gap-4 p-4 sm:p-5">
                <div className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#eaf0df] text-[#608464] sm:size-20">
                  <FontAwesomeIcon icon={faLeaf} />
                  {item.product.images?.[0] && <img src={item.product.images[0]} alt="" onError={(event) => { event.currentTarget.hidden = true; }} className="absolute inset-0 size-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1 basis-36">
                  <h2 className="font-semibold wrap-anywhere text-[#163d2a]">{item.product.name}</h2>
                  <p className="muted text-sm">{priceFormat.format(item.product.price)} / {item.product.unit}</p>
                  {!item.product.isActive && <p className="text-sm text-red-800">This product is no longer available.</p>}
                  {item.product.isActive && item.quantity > item.product.quantityAvailable && (
                    <p className="text-sm text-red-800">Only {item.product.quantityAvailable} {item.product.unit} in stock.</p>
                  )}
                </div>

                {item.product.isActive && item.product.quantityAvailable >= 1 && (
                  <form key={item.quantity} onSubmit={(event) => handleQuantityChange(event, item.product._id)} className="flex items-end gap-2">
                    <label className="grid w-20 gap-1 text-xs font-semibold">
                      Quantity
                      <input type="number" name="quantity" min="1" max={item.product.quantityAvailable} step="any" defaultValue={item.quantity} required disabled={busy} className="control px-2" aria-label={"Quantity for " + item.product.name} />
                    </label>
                    <button type="submit" disabled={busy} className="action action-secondary px-3 text-sm">Update</button>
                  </form>
                )}

                <div className="ml-auto min-w-20 text-right">
                  <p className="font-semibold">{priceFormat.format(item.product.price * item.quantity)}</p>
                  <button type="button" onClick={() => handleRemove(item.product._id)} disabled={busy} aria-label={"Remove " + item.product.name} className="min-h-11 cursor-pointer text-sm font-semibold text-red-800 underline-offset-4 hover:underline disabled:opacity-60">
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <aside className="panel self-start p-5 lg:sticky lg:top-24" aria-labelledby="order-summary">
            <h2 id="order-summary" className="text-xl font-semibold text-[#163d2a]">Order summary</h2>
            <dl className="mt-5 flex justify-between gap-3 border-y border-[#e4e6da] py-3 font-semibold">
              <dt>Total</dt>
              <dd>{priceFormat.format(total)}</dd>
            </dl>
            <p className="muted mt-4 flex items-center gap-2 text-sm"><FontAwesomeIcon icon={faMoneyBillWave} /> Cash on delivery</p>
            {unavailable && <p className="mt-3 text-sm text-red-800">Update or remove unavailable items to place your order.</p>}
            <button type="button" onClick={handlePlaceOrder} disabled={busy || unavailable} className="action action-primary mt-4 w-full">
              Place order
            </button>
          </aside>
        </div>
      )}
    </div>
  );
};

export default Cart;
