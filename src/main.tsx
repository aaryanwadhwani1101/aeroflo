import React from "react";
import { createRoot } from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import App from "./App";
import "./styles.css";

// Vercel Web Analytics: anonymous page-view counts, no cookies. It only reports on the deployed site.
createRoot(document.getElementById("root")!).render(<React.StrictMode><App/><Analytics/></React.StrictMode>);
