import { createRoot } from "react-dom/client";
import AppRouter from "./routes/AppRouter";
import "./styles.css";
import "./admin.css";
import "./routes/routes.css";
import "./routes/editorial.css";

createRoot(document.getElementById("root")).render(<AppRouter />);
