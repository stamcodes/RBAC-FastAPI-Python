import { useEffect, useState, useMemo } from "react";
import { useAuth } from "../context/authContext";
import { getAllProducts, getProductVariants } from "../api/products";
import {
  getAllCategories,
  createCategory,
  assignCategoryToProduct,
  removeCategoryFromProduct,
} from "../api/categories";
import type { Product, ProductVariant } from "../types";
import Navbar from "../components/layout/Navbar";
import Sidebar from "../components/layout/Sidebar";
import Table from "../components/ui/Table";

interface ToastState {
  show: boolean;
  message: string;
  type: "success" | "error";
}

const CategoryFilteredProducts = () => {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [allCategories, setAllCategories] = useState<
    { id: number; name: string }[]
  >([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);

  // Row and category mapping action states
  const [searchInputs, setSearchInputs] = useState<Record<number, string>>({});
  const [pendingUpdates, setPendingUpdates] = useState<Record<number, boolean>>(
    {},
  );
  const [openCategoryDropdown, setOpenCategoryDropdown] = useState<
    number | null
  >(null);
  const [toast, setToast] = useState<ToastState>({
    show: false,
    message: "",
    type: "success",
  });

  // Complete Variants Module States
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [variantsLoading, setVariantsLoading] = useState(false);

  // New Global Category Modal State
  const [showCreateCategoryModal, setShowCreateCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);

  useEffect(() => {
    if (token) {
      loadInitialData();
    }
  }, [token]);

  const showToastNotification = (
    message: string,
    type: "success" | "error" = "success",
  ) => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 4000);
  };

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const prodRes = await getAllProducts(token!);
      setProducts(prodRes.data ?? prodRes ?? []);
      await fetchCategories();
    } catch (err) {
      showToastNotification("Failed to fetch page data elements.", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const catData = await getAllCategories(token!);
      setAllCategories(catData.data ?? catData ?? []);
    } catch (err) {
      showToastNotification("Failed to fetch backend categories.", "error");
    }
  };

  const handleCreateCategoryDB = async () => {
    if (!newCategoryName.trim()) {
      showToastNotification("Category name cannot be empty.", "error");
      return;
    }
    try {
      setCreatingCategory(true);
      await createCategory(token!, newCategoryName.trim(), "");
      showToastNotification("Category successfully saved to database!");
      setNewCategoryName("");
      setShowCreateCategoryModal(false);
      await fetchCategories();
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || "Failed to create category.";
      showToastNotification(errMsg, "error");
    } finally {
      setCreatingCategory(false);
    }
  };

  const handleAddCategory = async (productId: number, categoryId: number) => {
    try {
      await assignCategoryToProduct(token!, productId, categoryId);
      setPendingUpdates((prev) => ({ ...prev, [productId]: true }));
      const prodRes = await getAllProducts(token!);
      setProducts(prodRes.data ?? prodRes ?? []);
    } catch (err) {
      showToastNotification(
        "Network failure adding product category assignment.",
        "error",
      );
    } finally {
      setOpenCategoryDropdown(null);
    }
  };

  const handleRemoveCategory = async (
    productId: number,
    categoryId: number,
  ) => {
    try {
      await removeCategoryFromProduct(token!, productId, categoryId);
      const prodRes = await getAllProducts(token!);
      setProducts(prodRes.data ?? prodRes ?? []);
      showToastNotification("Category removed from product.", "success");
    } catch (err) {
      showToastNotification("Failed to remove category.", "error");
    }
  };

  const handleSaveUpdate = async (productId: number) => {
    try {
      const prodRes = await getAllProducts(token!);
      const freshProducts: Product[] = prodRes.data ?? prodRes ?? [];
      const stillExists = freshProducts.some(
        (p) => Number(p.id) === Number(productId),
      );
      if (stillExists) {
        setProducts(freshProducts);
        showToastNotification("Database successfully updated!", "success");
        setPendingUpdates((prev) => ({ ...prev, [productId]: false }));
      } else {
        showToastNotification("Error changing product categories.", "error");
      }
    } catch (e) {
      showToastNotification("Failed to finalize update check.", "error");
    }
  };

  const handleOpenVariants = async (product: Product) => {
    setSelectedProduct(product);
    setVariantsLoading(true);
    try {
      const res = await getProductVariants(token!, product.id);
      // FIX: Changed from (res.data ?? []) to handle raw responses correctly
      setVariants(res.data ?? res ?? []);
    } catch (err) {
      showToastNotification("Failed to load variants.", "error");
    } finally {
      setVariantsLoading(false);
    }
  };

  const filteredProducts = products.filter((product) => {
    if (selectedCategoryId === "ALL") return true;
    const assigned: any[] = product.categories ?? [];
    return assigned.some(
      (cat) =>
        Number(cat?.id ?? cat?.category_id) === Number(selectedCategoryId),
    );
  });

  const columns = useMemo(
    () => [
      { header: "ID", accessor: "id" as keyof Product },
      { header: "Name", accessor: "name" as keyof Product },
      {
        header: "Category",
        accessor: (row: Product) => {
          const assigned: any[] = row.categories ?? [];
          const currentSearchTerm = searchInputs[row.id] ?? "";
          const availableToAdd = allCategories.filter((c) => {
            const isNotAssigned = !assigned.some(
              (a) => Number(a?.id ?? a?.category_id) === Number(c.id),
            );
            return (
              isNotAssigned &&
              c.name.toLowerCase().includes(currentSearchTerm.toLowerCase())
            );
          });
          return (
            <div className="flex flex-wrap items-center gap-2 relative">
              {assigned.map((cat) => {
                const catId = cat?.id ?? cat?.category_id;
                const catName =
                  cat?.name ||
                  allCategories.find((c) => Number(c.id) === Number(catId))
                    ?.name ||
                  `Cat #${catId}`;
                return (
                  <span
                    key={catId}
                    className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 text-xs font-medium px-2 py-0.5 rounded-full"
                  >
                    {catName}
                    <button
                      onClick={() => handleRemoveCategory(row.id, catId)}
                      className="text-blue-400 hover:text-red-500 transition ml-0.5 font-bold"
                    >
                      ×
                    </button>
                  </span>
                );
              })}
              <div className="relative flex items-center gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSearchInputs((prev) => ({ ...prev, [row.id]: "" }));
                    setOpenCategoryDropdown(
                      openCategoryDropdown === row.id ? null : row.id,
                    );
                  }}
                  className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 hover:bg-blue-600 hover:text-white text-gray-600 text-xs font-bold transition"
                >
                  +
                </button>
                {pendingUpdates[row.id] && (
                  <button
                    onClick={() => handleSaveUpdate(row.id)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded shadow transition animate-pulse"
                  >
                    Update
                  </button>
                )}
                {openCategoryDropdown === row.id && (
                  <div
                    className="absolute z-50 top-6 left-0 bg-white border border-gray-200 rounded shadow-xl min-w-[200px] p-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="text"
                      value={currentSearchTerm}
                      autoFocus
                      placeholder="Type category name..."
                      onChange={(e) =>
                        setSearchInputs((prev) => ({
                          ...prev,
                          [row.id]: e.target.value,
                        }))
                      }
                      className="w-full text-xs px-2 py-1.5 border border-gray-300 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {availableToAdd.length === 0 ? (
                      <div className="text-xs text-gray-400 p-1">
                        All categories assigned
                      </div>
                    ) : (
                      availableToAdd.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => handleAddCategory(row.id, cat.id)}
                          className="w-full h-full text-left px-2 py-1.5 text-xs text-gray-700 hover:bg-blue-50 hover:text-blue-700 rounded transition"
                        >
                          {cat.name}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        },
      },
      {
        header: "Price",
        accessor: (row: Product) => {
          const parsed = parseFloat(row.price);
          return isNaN(parsed) ? "$0.00" : `$${parsed.toFixed(2)}`;
        },
      },
      {
        header: "Variants",
        accessor: (row: Product) => (
          <button
            onClick={() => handleOpenVariants(row)}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium transition"
          >
            View Variants
          </button>
        ),
      },
    ],
    [allCategories, searchInputs, openCategoryDropdown, pendingUpdates],
  );

  const variantColumns = useMemo(
    () => [
      { header: "ID", accessor: "id" as keyof ProductVariant },
      { header: "SKU", accessor: "sku" as keyof ProductVariant },
      {
        header: "Price",
        accessor: (row: ProductVariant) => {
          const parsed = parseFloat(row.price);
          return isNaN(parsed) ? "$0.00" : `$${parsed.toFixed(2)}`;
        },
      },
      { header: "Stock", accessor: "stock_quantity" as keyof ProductVariant },
      {
        header: "Options",
        accessor: (row: ProductVariant) =>
          row.options && row.options.length > 0
            ? row.options.map((o: any) => `${o.type}: ${o.value}`).join(", ")
            : "—",
      },
    ],
    [],
  );

  return (
    <div
      className="flex flex-col min-h-screen relative"
      onClick={() => setOpenCategoryDropdown(null)}
    >
      <Navbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6 bg-gray-50">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Categories Filter and assign products
              </h1>
              <p className="text-sm text-gray-500">
                Filter and manage catalog items
              </p>
            </div>

            <div className="flex items-center gap-3 bg-white px-4 py-2 border border-gray-200 rounded-lg shadow-sm">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Filter:
              </span>
              <select
                id="categoryFilter"
                value={selectedCategoryId}
                onChange={(e) => setSelectedCategoryId(e.target.value)}
                className="bg-transparent text-sm font-medium text-gray-700 focus:outline-none cursor-pointer pr-4"
              >
                <option value="ALL">All Categories</option>
                {allCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setShowCreateCategoryModal(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow transition"
            >
              + Add New Category Option
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12 text-sm text-gray-500 font-medium">
              Loading catalog contents...
            </div>
          ) : (
            <div onClick={(e) => e.stopPropagation()}>
              {filteredProducts.length === 0 ? (
                <div className="flex items-center justify-center py-12 text-sm text-gray-500 border border-dashed border-gray-200 rounded-xl bg-white">
                  No products matched to this criteria context.
                </div>
              ) : (
                <Table columns={columns} data={filteredProducts} />
              )}
            </div>
          )}
        </main>
      </div>

      {/* Toast Notification Container */}
      {toast.show && (
        <div
          className={`fixed bottom-5 right-5 z-[999] flex items-center gap-3 bg-gray-900 text-white text-sm px-5 py-3 rounded-lg shadow-2xl border-l-4 ${
            toast.type === "error" ? "border-red-500" : "border-emerald-500"
          } transition-all duration-300 transform translate-y-0 animate-bounce`}
        >
          {toast.message}
        </div>
      )}

      {/* Create Category Global Modal */}
      {showCreateCategoryModal && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md transform transition-all">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Add New Category Option
            </h3>
            <input
              type="text"
              placeholder="Category Name"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              className="w-full text-sm px-3 py-2 border border-gray-300 rounded mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowCreateCategoryModal(false);
                  setNewCategoryName("");
                }}
                className="px-3 py-1.5 text-xs rounded border border-gray-300 text-gray-600 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateCategoryDB}
                disabled={creatingCategory}
                className="px-3 py-1.5 text-xs rounded bg-blue-600 hover:bg-blue-700 text-white font-medium transition disabled:bg-blue-400"
              >
                {creatingCategory ? "Creating..." : "Save Category"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Variants Overlay View */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-4xl max-h-[85vh] flex flex-col transform transition-all">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">
                Variants for {selectedProduct.name}
              </h3>
              <button
                onClick={() => setSelectedProduct(null)}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold transition"
              >
                ×
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4">
              {variantsLoading ? (
                <div className="text-center py-8 text-sm text-gray-500">
                  Loading product variants...
                </div>
              ) : variants.length === 0 ? (
                <div className="text-center py-8 text-sm text-gray-500">
                  No variants available for this product.
                </div>
              ) : (
                <Table columns={variantColumns} data={variants} />
              )}
            </div>

            <div className="flex justify-end pt-4 border-t border-gray-100">
              <button
                onClick={() => setSelectedProduct(null)}
                className="px-4 py-2 text-sm font-medium text-white bg-gray-800 hover:bg-gray-900 rounded transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryFilteredProducts;
