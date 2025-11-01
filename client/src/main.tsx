import { createRoot } from "react-dom/client";
import App from "./App";
import "@uppy/core/dist/style.min.css";
import "@uppy/dashboard/dist/style.min.css";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
