import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { orderApi } from "../api/orders";
import Navbar from "../components/layout/Navbar";
import Sidebar from "../components/layout/Sidebar";
import CreateOrderModal from "../components/ui/CreateOrderModal";

interface Order {
  id: number;
  customer_name: string;
  status: "open" | "paid" | "completed" | "cancelled";
  branch_id: number;
}

const Orders: React.FC = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editOrderId, setEditOrderId] = useState<number | null>(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await orderApi.getAllOrders();
      if (Array.isArray(res)) {
        setOrders(res);
      } else if (res?.success && Array.isArray(res.data)) {
        setOrders(res.data);
      } else {
        toast.error("Failed to sync order records properly.");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (
    id: number,
    nextStatus: "open" | "paid" | "completed" | "cancelled",
  ) => {
    try {
      await orderApi.updateOrderStatus(id, nextStatus);
      toast.success(`Order #${id} marked as ${nextStatus}`);
      fetchOrders();
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Could not update status.");
    }
  };

  const filteredOrders = orders.filter((order) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      order.customer_name?.toLowerCase().includes(searchLower) ||
      order.id.toString().includes(searchLower)
    );
  });

  const getStatusBadgeClass = (status: Order["status"]) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "paid":
        return "bg-blue-100 text-blue-800";
      case "open":
        return "bg-yellow-100 text-yellow-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-8 bg-gray-50">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition mb-4"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Dashboard
          </button>

          <div className="flex items-center justify-between mb-1">
            <h2 className="text-2xl font-bold text-gray-800">Orders Ledger</h2>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setEditOrderId(null);
                  setIsModalOpen(true);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded transition shadow-sm"
              >
                + Add POS Order
              </button>
            </div>
          </div>
          <p className="text-sm text-gray-500 mb-6">
            Monitor real-time active POS storefront orders and updates
          </p>

          <div className="w-full max-w-sm mb-6">
            <input
              type="text"
              placeholder="Filter by customer name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-gray-300 rounded text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition shadow-sm"
            />
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            {loading ? (
              <div className="p-6">
                <p className="text-sm text-gray-400">Loading orders...</p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="p-12 text-center text-gray-400 text-sm italic">
                No orders discovered matching the current filter criteria.
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-24">
                      Order ID
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Customer Name
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-36">
                      Status
                    </th>
                    <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-80">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 text-gray-700 font-mono">
                        #{order.id}
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-800">
                        {order.customer_name}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 text-xs font-semibold rounded-full capitalize ${getStatusBadgeClass(
                            order.status,
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {order.status === "open" && (
                          <>
                            <button
                              onClick={() => {
                                setEditOrderId(order.id);
                                setIsModalOpen(true);
                              }}
                              className="bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200 px-2.5 py-1 rounded text-xs font-medium transition"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() =>
                                handleStatusChange(order.id, "paid")
                              }
                              className="bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 px-2.5 py-1 rounded text-xs font-medium transition"
                            >
                              Mark Paid
                            </button>
                            <button
                              onClick={() =>
                                handleStatusChange(order.id, "completed")
                              }
                              className="bg-green-50 text-green-600 hover:bg-green-100 border border-green-200 px-2.5 py-1 rounded text-xs font-medium transition"
                            >
                              Mark Complete
                            </button>
                          </>
                        )}
                        {order.status === "paid" && (
                          <button
                            onClick={() =>
                              handleStatusChange(order.id, "completed")
                            }
                            className="bg-green-50 text-green-600 hover:bg-green-100 border border-green-200 px-2.5 py-1 rounded text-xs font-medium transition"
                          >
                            Mark Complete
                          </button>
                        )}
                        {order.status !== "completed" &&
                          order.status !== "cancelled" && (
                            <button
                              onClick={() =>
                                handleStatusChange(order.id, "cancelled")
                              }
                              className="text-gray-400 hover:text-red-600 px-2.5 py-1 rounded text-xs font-medium transition"
                            >
                              Cancel
                            </button>
                          )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </main>
      </div>

      <CreateOrderModal
        isOpen={isModalOpen}
        editOrderId={editOrderId}
        onClose={() => {
          setIsModalOpen(false);
          setEditOrderId(null);
        }}
        onSuccess={() => {
          setIsModalOpen(false);
          setEditOrderId(null);
          fetchOrders();
        }}
      />
    </div>
  );
};

export default Orders;
