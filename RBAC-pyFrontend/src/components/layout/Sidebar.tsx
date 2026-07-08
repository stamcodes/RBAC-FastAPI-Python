import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../context/authContext";
import { canAccess } from "../../utils/permissions";

const links = [
  { label: "Dashboard", path: "/dashboard" },
  { label: "Orders Ledger", path: "/orders" },
  { label: "Users", path: "/users" },
  { label: "Roles", path: "/roles" },
  { label: "Branches", path: "/branches" },
];

const LockIcon = () => (
  <svg
    className="w-3.5 h-3.5 text-gray-500"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
    />
  </svg>
);

const denyToast = () => toast.error("Sorry, you are not allowed to access it");

const Sidebar = () => {
  const location = useLocation();
  const { user } = useAuth();
  const roleId = user?.role_id;

  const [isProductsOpen, setIsProductsOpen] = useState(
    location.pathname.startsWith("/products"),
  );

  const productsAllowed = canAccess("/products", roleId);

  return (
    <aside className="w-56 min-h-screen bg-gray-800 text-white flex flex-col py-6 px-4 gap-1">
      {links.map((link) => {
        const allowed = canAccess(link.path, roleId);

        if (!allowed) {
          return (
            <button
              key={link.path}
              type="button"
              onClick={denyToast}
              className="flex items-center justify-between px-4 py-2 rounded text-sm font-medium text-gray-600 cursor-not-allowed text-left"
            >
              <span>{link.label}</span>
              <LockIcon />
            </button>
          );
        }

        return (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `px-4 py-2 rounded text-sm font-medium transition ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-gray-300 hover:bg-gray-700"
              }`
            }
          >
            {link.label}
          </NavLink>
        );
      })}

      {/* Collapsible Products Menu Option */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between rounded hover:bg-gray-700 transition pr-2">
          {productsAllowed ? (
            <NavLink
              to="/products"
              end
              className={() =>
                `flex-1 px-4 py-2 text-sm font-medium transition text-left ${
                  location.pathname === "/products"
                    ? "text-blue-400 font-semibold"
                    : "text-gray-300"
                }`
              }
            >
              Products
            </NavLink>
          ) : (
            <button
              type="button"
              onClick={denyToast}
              className="flex-1 flex items-center justify-between px-4 py-2 text-sm font-medium text-gray-600 cursor-not-allowed text-left"
            >
              <span>Products</span>
              <LockIcon />
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setIsProductsOpen(!isProductsOpen);
            }}
            className="p-1 text-gray-400 hover:text-white rounded transition focus:outline-none"
          >
            <svg
              className={`w-4 h-4 transform transition-transform duration-200 ${
                isProductsOpen ? "rotate-180" : ""
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>

        {isProductsOpen && (
          <div className="pl-6 flex flex-col gap-1 mt-0.5 mb-1 border-l border-gray-700 ml-4 animate-fadeIn">
            {[
              { label: "Categories", path: "/products/categories" },
              { label: "Variations", path: "/products/variations" },
            ].map((sub) => {
              const allowed = canAccess(sub.path, roleId);

              if (!allowed) {
                return (
                  <button
                    key={sub.path}
                    type="button"
                    onClick={denyToast}
                    className="flex items-center justify-between py-1.5 px-3 rounded text-xs font-medium text-gray-600 cursor-not-allowed text-left"
                  >
                    <span>{sub.label}</span>
                    <LockIcon />
                  </button>
                );
              }

              return (
                <NavLink
                  key={sub.path}
                  to={sub.path}
                  className={({ isActive }) =>
                    `py-1.5 px-3 rounded text-xs font-medium transition ${
                      isActive
                        ? "text-blue-400 bg-gray-700/50"
                        : "text-gray-400 hover:text-white hover:bg-gray-700/20"
                    }`
                  }
                >
                  {sub.label}
                </NavLink>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
