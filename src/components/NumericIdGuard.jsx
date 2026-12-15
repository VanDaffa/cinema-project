import { useParams } from "react-router-dom";
import NotFound from "../pages/NotFound";

// Hanya mengizinkan bilangan bulat positif (minimal 1 digit, tidak diawali 0)
const POSITIVE_INT_REGEX = /^[1-9]\d{0,11}$/;

export default function NumericIdGuard({ paramName = "id", children }) {
  const params = useParams();
  const rawValue = params[paramName];

  if (!rawValue || !POSITIVE_INT_REGEX.test(rawValue)) {
    return <NotFound />;
  }

  return children;
}