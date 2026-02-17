import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import ToastContainer from "../components/ToastContainer.jsx";

const ToastContext = createContext({
  addToast: () => {},
});

let toastId = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback((toast) => {
    toastId += 1;
    const nextToast = { id: toastId, duration: 4000, ...toast };
    setToasts((prev) => [...prev, nextToast]);
    if (nextToast.duration) {
      setTimeout(() => removeToast(nextToast.id), nextToast.duration);
    }
  }, [removeToast]);

  const value = useMemo(() => ({ addToast }), [addToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
