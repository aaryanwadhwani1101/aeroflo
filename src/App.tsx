import { lazy, Suspense } from "react";
import { LandingPage } from "./components/LandingPage";
import { MethodsPage } from "./components/MethodsPage";
import { Portal } from "./components/Portal";

// The results page carries the study data, so it loads only when it is opened.
const ResearchPage = lazy(() => import("./components/ResearchPage").then(m => ({ default: m.ResearchPage })));

export default function App() {
  const path = window.location.pathname;
  if (path.startsWith("/portal")) return <Portal/>;
  if (path.replace(/\/$/, "") === "/methods") return <MethodsPage/>;
  if (path.replace(/\/$/, "") === "/research") return <Suspense fallback={<p className="page-loading" role="status">Loading results…</p>}><ResearchPage/></Suspense>;
  return <LandingPage/>;
}
