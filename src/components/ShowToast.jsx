import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const notify = (message, type = "info") =>
  toast(message, {
    position: "top-right",
    autoClose: 5000,
    type: type,
    theme: "colored",
  });

export function ShowToastContainer() {
  return <ToastContainer />;
}
