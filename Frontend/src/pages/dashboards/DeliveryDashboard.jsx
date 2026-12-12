import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../../services/api.js";

// Show the customer and products in a delivery order.
const OrderDetails = ({ order }) => {
  return (
    <>
      <p className="font-semibold">Order {order._id}</p>
      <p>Customer {order.user?.name || "Unavailable"}</p>
      <p>Total ₹{order.totalAmount.toFixed(2)}</p>
      <ul className="my-2 text-sm">
        {order.items.map((item) => (
          <li key={item._id}>{item.product?.name || "Unavailable product"} × {item.quantity}</li>
        ))}
      </ul>
    </>
  );
};

// Let delivery partners accept orders and update their progress.
const DeliveryDashboard = () => {
  const [availableOrders, setAvailableOrders] = useState(null);
  const [myOrders, setMyOrders] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Load available orders and the current user's assigned orders.
  useEffect(() => {
    // Read both order lists from the API.
    const loadOrders = async () => {
      try {
        const available = await api.get("/delivery/orders");
        const assigned = await api.get("/delivery/my");
        setAvailableOrders(available.data.orders);
        setMyOrders(assigned.data.orders);
      } catch (error) {
        setError(error.response?.data?.message || "Could not load deliveries.");
      }
    };
    loadOrders();
  }, []);

  // Accept an available order and move it to the user's deliveries.
  const acceptOrder = async (orderId) => {
    setBusy(true);
    try {
      const { data } = await api.post("/delivery/accept/" + orderId, {});
      setAvailableOrders(availableOrders.filter((order) => order._id !== orderId));
      setMyOrders([data.order, ...myOrders]);
    } catch (error) {
      if (error.response?.status === 409) {
        setAvailableOrders(availableOrders.filter((order) => order._id !== orderId));
      }
      toast.error(error.response?.data?.message || "Could not accept the delivery");
    } finally {
      setBusy(false);
    }
  };

  // Update the status of an assigned delivery.
  const updateStatus = async (orderId, status) => {
    setBusy(true);
    try {
      const { data } = await api.put("/delivery/status/" + orderId, { status });
      setMyOrders(myOrders.map((order) => order._id === orderId ? data.order : order));
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update the delivery");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="site-container page-shell">
      <h1 className="page-title mb-7">Delivery Dashboard</h1>
      {error && <p role="alert" className="mb-6 text-red-700">{error}</p>}
      {!error && availableOrders === null && <p>Loading deliveries...</p>}

      {availableOrders && (
        <>
          <h2 className="section-title mb-4 text-3xl">Available Deliveries</h2>
          {availableOrders.length === 0 && <p className="panel mb-8 p-5">No available deliveries.</p>}
          <div className="mb-10 grid gap-4 md:grid-cols-2">
            {availableOrders.map((order) => (
              <div key={order._id} className="panel space-y-2 p-5 wrap-anywhere">
                <OrderDetails order={order} />
                <button
                  type="button"
                  onClick={() => acceptOrder(order._id)}
                  disabled={busy}
                  className="action action-primary mt-2"
                >
                  Accept Delivery
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {myOrders && (
        <>
          <h2 className="section-title mb-4 text-3xl">My Deliveries</h2>
          {myOrders.length === 0 && <p className="panel mb-5 p-5">No assigned deliveries.</p>}
          <div className="grid gap-4 md:grid-cols-2">
            {myOrders.map((order) => (
              <div key={order._id} className="panel space-y-2 p-5 wrap-anywhere">
                <OrderDetails order={order} />
                <p>Status <span className="status-chip" data-status={order.orderStatus}>{order.orderStatus}</span></p>
                <p>Payment <span className="status-chip" data-status={order.paymentStatus}>{order.paymentStatus}</span></p>
                {order.orderStatus === "assigned" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(order._id, "picked")}
                    disabled={busy}
                    className="action action-primary mt-2"
                  >
                    Mark Picked Up
                  </button>
                )}
                {order.orderStatus === "picked" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(order._id, "delivered")}
                    disabled={busy}
                    className="action action-primary mt-2"
                  >
                    Mark Delivered
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default DeliveryDashboard;
