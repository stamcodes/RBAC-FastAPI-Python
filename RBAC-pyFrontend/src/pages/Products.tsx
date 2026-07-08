import { useEffect, useState } from "react";
import { useAuth } from "../context/authContext";
import {
  getAllProducts,
  createProduct,
  updateProduct,
  getProductVariants,
  updateProductVariant,
  toggleVariantActive,
} from "../api/products";
import type { Product, ProductVariant } from "../types";
import Navbar from "../components/layout/Navbar";
import Sidebar from "../components/layout/Sidebar";
import Table from "../components/ui/Table";
import Toggle from "../components/ui/Toggle";
import AddVariantModal from "../components/ui/Modal";

interface ToastState {
  show: boolean;
  message: string;
  type: "success" | "error";
}

interface ExtendedVariant extends ProductVariant {
  is_active: boolean;
}

interface ProductWithQty extends Product {
  totalQty: number;
}

const Products = () => {
  const { token } = useAuth();
  const [products, setProducts] = useState<ProductWithQty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<ExtendedVariant[]>([]);
  const [loadingVariants, setLoadingVariants] = useState(false);

  // Unified Create/Edit Product Modal State
  const [showProductModal, setShowProductModal] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [savingProduct, setSavingProduct] = useState(false);

  // Inline Row Modification State (variant drawer)
  const [editingRowId, setEditingRowId] = useState<number | null>(null);
  const [editSku, setEditSku] = useState("");
  const [editVariantPrice, setEditVariantPrice] = useState("");
  const [editStock, setEditStock] = useState("");

  const [addVariantTarget, setAddVariantTarget] = useState<Product | null>(
    null,
  );

  const [toast, setToast] = useState<ToastState>({
    show: false,
    message: "",
    type: "success",
  });

  const showToastNotification = (
    message: string,
    type: "success" | "error",
  ) => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast((prev) => ({ ...prev, show: false })), 4000);
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      const res = await getAllProducts(token!);
      const data: Product[] = Array.isArray(res) ? res : (res.data ?? []);

      const withQty = await Promise.all(
        data.map(async (p) => {
          try {
            const vRes = await getProductVariants(token!, p.id);
            const vData: ProductVariant[] = Array.isArray(vRes)
              ? vRes
              : (vRes.data ?? []);
            const totalQty = vData.reduce(
              (sum, v) => sum + (Number(v.stock_quantity) || 0),
              0,
            );
            return { ...p, totalQty };
          } catch {
            return { ...p, totalQty: 0 };
          }
        }),
      );

      // Keep row order stable across refetches
      withQty.sort((a, b) => a.id - b.id);
      setProducts(withQty);
    } catch (err) {
      setError("Failed to fetch product library records.");
    } finally {
      setLoading(false);
    }
  };

  const loadVariantsForProduct = async (product: Product) => {
    try {
      setLoadingVariants(true);
      const res = await getProductVariants(token!, product.id);
      const data = Array.isArray(res) ? res : (res.data ?? []);
      setVariants(
        data.map((v: any) => ({
          ...v,
          is_active: v.is_active !== false,
        })),
      );
    } catch (err) {
      showToastNotification("Failed to load inventory skus.", "error");
    } finally {
      setLoadingVariants(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadProducts();
    }
  }, [token]);

  const openCreateModal = () => {
    setModalMode("create");
    setEditingProductId(null);
    setFormName("");
    setFormDescription("");
    setFormPrice("");
    setShowProductModal(true);
  };

  const openEditModal = (product: Product) => {
    setModalMode("edit");
    setEditingProductId(product.id);
    setFormName(product.name);
    setFormDescription(product.description ?? "");
    setFormPrice(product.price.toString());
    setShowProductModal(true);
  };

  const handleSaveProduct = async () => {
    if (!formName || !formPrice) {
      showToastNotification("Name and price values are required.", "error");
      return;
    }
    try {
      setSavingProduct(true);
      if (modalMode === "create") {
        await createProduct(
          token!,
          formName,
          formDescription,
          parseFloat(formPrice),
          true,
        );
        showToastNotification("Product created successfully", "success");
      } else if (editingProductId !== null) {
        await updateProduct(token!, editingProductId, {
          name: formName,
          description: formDescription,
          price: parseFloat(formPrice),
        });
        showToastNotification("Product updated successfully.", "success");
      }
      setShowProductModal(false);
      loadProducts();
    } catch (err) {
      showToastNotification(
        modalMode === "create"
          ? "Failed to commit new product configuration."
          : "Failed to update product.",
        "error",
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleProductActive = async (product: ProductWithQty) => {
    try {
      await updateProduct(token!, product.id, {
        is_active: !product.is_active,
      });
      showToastNotification(
        `Product successfully ${product.is_active ? "deactivated" : "activated"}!`,
        "success",
      );
      // Update in place so the row keeps its position instead of a full reload/reorder
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, is_active: !p.is_active } : p,
        ),
      );
    } catch (err) {
      showToastNotification("Failed to update product status.", "error");
    }
  };

  const startEditingRow = (variant: ExtendedVariant) => {
    setEditingRowId(variant.id);
    setEditSku(variant.sku);
    setEditVariantPrice(variant.price.toString());
    setEditStock(variant.stock_quantity.toString());
  };

  const saveRowModification = async (variantId: number) => {
    try {
      await updateProductVariant(token!, variantId, {
        sku: editSku,
        price: parseFloat(editVariantPrice),
        stock_quantity: parseInt(editStock),
      });
      showToastNotification("Sku inventory adjusted successfully.", "success");
      setEditingRowId(null);
      if (selectedProduct) loadVariantsForProduct(selectedProduct);
      loadProducts();
    } catch (err) {
      showToastNotification("Failed to update specified variant row.", "error");
    }
  };

  const handleToggleActive = async (variant: ExtendedVariant) => {
    try {
      await toggleVariantActive(token!, variant.id, variant.is_active);
      showToastNotification("Status updated smoothly", "success");
      if (selectedProduct) loadVariantsForProduct(selectedProduct);
    } catch (err) {
      showToastNotification(
        "Failed to swap operational status flags.",
        "error",
      );
    }
  };

  const productColumns = [
    { header: "ID", accessor: (row: ProductWithQty) => row.id },
    {
      header: "Product Title",
      accessor: (row: ProductWithQty) => (
        <span className={row.is_active ? "" : "text-gray-400"}>{row.name}</span>
      ),
    },
    {
      header: "Price ($)",
      accessor: (row: ProductWithQty) => `$${Number(row.price).toFixed(2)}`,
    },
    {
      header: "Qty",
      accessor: (row: ProductWithQty) => row.totalQty,
    },
    {
      header: "Actions",
      accessor: (row: ProductWithQty) => (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => openEditModal(row)}
            className="text-xs text-blue-600 hover:underline font-medium border border-blue-200 px-2 py-1 rounded hover:bg-blue-50"
          >
            Edit
          </button>
          <button
            onClick={() => {
              setSelectedProduct(row);
              loadVariantsForProduct(row);
            }}
            className="text-xs text-gray-600 hover:underline font-medium border border-gray-200 px-2 py-1 rounded hover:bg-gray-50"
          >
            Edit Variants
          </button>
          <button
            onClick={() => handleToggleProductActive(row)}
            className={`text-xs font-medium border px-2 py-1 rounded transition ${
              row.is_active
                ? "text-red-600 border-red-200 hover:bg-red-50"
                : "text-emerald-600 border-emerald-200 hover:bg-emerald-50"
            }`}
          >
            {row.is_active ? "Deactivate" : "Activate"}
          </button>
          <button
            onClick={() => setAddVariantTarget(row)}
            className="text-xs text-white bg-blue-600 hover:bg-blue-700 font-medium px-2 py-1 rounded"
          >
            + Add Variant
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-8 bg-gray-50 relative">
          {toast.show && (
            <div
              className={`fixed top-6 right-6 z-50 px-4 py-2.5 rounded shadow-md text-white text-sm font-medium transition duration-300 ${
                toast.type === "success" ? "bg-emerald-600" : "bg-red-600"
              }`}
            >
              {toast.message}
            </div>
          )}

          <div className="flex items-center justify-between mb-1">
            <h2 className="text-2xl font-bold text-gray-800">Products</h2>
            <button
              onClick={openCreateModal}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded transition"
            >
              + New Product
            </button>
          </div>
          <p className="text-sm text-gray-500 mb-8">
            Manage your master list of platform catalog inventory
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded px-4 py-3 mb-6">
              {error}
            </div>
          )}

          {loading ? (
            <p className="text-sm text-gray-400">Loading catalog items...</p>
          ) : (
            <Table columns={productColumns} data={products} />
          )}

          {/* Manage Variants Sidebar Drawer View overlay */}
          {selectedProduct && (
            <div className="fixed inset-0 bg-black/30 backdrop-blur-xs flex justify-end z-40 animate-fadeIn">
              <div className="bg-white h-full w-full max-w-2xl shadow-xl p-8 flex flex-col">
                <div className="flex justify-between items-start border-b border-gray-100 pb-4 mb-6 flex-shrink-0">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">
                      {selectedProduct.name}
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Inventory Variant SKUs Mapping Matrix
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedProduct(null);
                      setVariants([]);
                      setEditingRowId(null);
                    }}
                    className="text-gray-400 hover:text-gray-600 transition p-1"
                  >
                    ✕
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto pr-1">
                  {loadingVariants ? (
                    <p className="text-sm text-gray-400">Fetching skus...</p>
                  ) : variants.length === 0 ? (
                    <div className="text-center py-12 border border-dashed border-gray-200 rounded-lg">
                      <p className="text-sm text-gray-400 italic">
                        No localized variants match this product declaration
                        yet.
                      </p>
                    </div>
                  ) : (
                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider border-b border-gray-200">
                          <tr>
                            <th className="text-left px-4 py-2.5 font-semibold w-32">
                              SKU
                            </th>
                            <th className="text-left px-4 py-2.5 font-semibold w-24">
                              Price
                            </th>
                            <th className="text-left px-4 py-2.5 font-semibold w-24">
                              Stock
                            </th>
                            <th className="text-center px-4 py-2.5 font-semibold w-20">
                              Active
                            </th>
                            <th className="text-right px-4 py-2.5 font-semibold w-28">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {variants.map((v) => {
                            const isEditing = editingRowId === v.id;
                            return (
                              <tr
                                key={v.id}
                                className="hover:bg-gray-50 transition"
                              >
                                <td className="px-4 py-3 font-mono text-xs">
                                  {isEditing ? (
                                    <input
                                      type="text"
                                      value={editSku}
                                      onChange={(e) =>
                                        setEditSku(e.target.value)
                                      }
                                      className="border border-gray-300 rounded px-1.5 py-0.5 text-xs w-full font-mono focus:outline-blue-500"
                                    />
                                  ) : (
                                    v.sku
                                  )}
                                </td>
                                <td className="px-4 py-3 text-gray-700">
                                  {isEditing ? (
                                    <input
                                      type="number"
                                      value={editVariantPrice}
                                      onChange={(e) =>
                                        setEditVariantPrice(e.target.value)
                                      }
                                      className="border border-gray-300 rounded px-1.5 py-0.5 text-xs w-full focus:outline-blue-500"
                                    />
                                  ) : (
                                    `$${Number(v.price).toFixed(2)}`
                                  )}
                                </td>
                                <td className="px-4 py-3 text-gray-700">
                                  {isEditing ? (
                                    <input
                                      type="number"
                                      value={editStock}
                                      onChange={(e) =>
                                        setEditStock(e.target.value)
                                      }
                                      className="border border-gray-300 rounded px-1.5 py-0.5 text-xs w-full focus:outline-blue-500"
                                    />
                                  ) : (
                                    v.stock_quantity
                                  )}
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <div className="flex justify-center">
                                    <Toggle
                                      checked={v.is_active}
                                      onChange={() => handleToggleActive(v)}
                                    />
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <div className="flex justify-end gap-2">
                                    {isEditing ? (
                                      <>
                                        <button
                                          onClick={() =>
                                            saveRowModification(v.id)
                                          }
                                          className="text-xs text-emerald-600 hover:underline font-medium"
                                        >
                                          Save
                                        </button>
                                        <button
                                          onClick={() => setEditingRowId(null)}
                                          className="text-xs text-gray-400 hover:underline font-medium"
                                        >
                                          Cancel
                                        </button>
                                      </>
                                    ) : (
                                      <button
                                        onClick={() => startEditingRow(v)}
                                        className="text-xs text-blue-600 hover:underline font-medium"
                                      >
                                        Edit
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="flex justify-end pt-4 border-t border-gray-100 flex-shrink-0 mt-4">
                  <button
                    onClick={() => {
                      setSelectedProduct(null);
                      setVariants([]);
                      setEditingRowId(null);
                    }}
                    className="px-4 py-2 text-sm rounded border border-gray-300 text-gray-600 hover:bg-gray-50 transition"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Unified Create / Edit Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md animate-scaleUp">
            <h3 className="text-lg font-bold text-gray-800 mb-6">
              {modalMode === "create" ? "Create New Product" : "Edit Product"}
            </h3>
            <div className="flex flex-col gap-4 mb-6">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
                  Product Title
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Wireless Mouse"
                  className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Optional product context details..."
                  className="border border-gray-300 rounded px-3 py-2 text-sm h-20 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">
                  Base Cost ($)
                </label>
                <input
                  type="number"
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  placeholder="29.99"
                  className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowProductModal(false)}
                className="px-4 py-2 text-sm rounded border border-gray-300 text-gray-600 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProduct}
                disabled={savingProduct}
                className={`px-4 py-2 text-sm rounded bg-blue-600 hover:bg-blue-700 text-white font-medium transition ${
                  savingProduct ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {savingProduct
                  ? "Saving..."
                  : modalMode === "create"
                    ? "Create Product"
                    : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      <AddVariantModal
        isOpen={addVariantTarget !== null}
        product={addVariantTarget}
        token={token}
        onClose={() => setAddVariantTarget(null)}
        onSuccess={(msg) => {
          showToastNotification(msg, "success");
          if (selectedProduct) loadVariantsForProduct(selectedProduct);
          loadProducts();
        }}
        onError={(msg) => showToastNotification(msg, "error")}
      />
    </div>
  );
};

export default Products;
