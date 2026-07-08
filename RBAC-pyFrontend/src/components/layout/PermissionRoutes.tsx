import { useEffect, useRef } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../context/authContext";
import { canAccess } from "../../utils/permissions";
import type { ReactNode } from "react";

interface Props {
  path: string;
  children: ReactNode;
}

const PermissionRoute = ({ path, children }: Props) => {
  const { user } = useAuth();
  const allowed = canAccess(path, user?.role_id);
  const hasWarned = useRef(false);

  useEffect(() => {
    if (!allowed && !hasWarned.current) {
      toast.error("Sorry, you are not allowed to access it");
      hasWarned.current = true;
    }
  }, [allowed]);

  if (!allowed) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

export default PermissionRoute;
