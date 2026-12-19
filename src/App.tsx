import { lazy, Suspense } from "react";
import { LandingPage } from "./components/LandingPage";
import { MethodsPage } from "./components/MethodsPage";
import { Portal } from "./components/Portal";

// These pages carry the study data, so they load only when they are opened.
const AboutPage = lazy(() => import("./components/AboutPage").then(m => ({ default: m.AboutPage })));
const ResearchPage = lazy(() => import("./components/ResearchPage").then(m => ({ default: m.ResearchPage })));

export default function App() {
  const path = window.location.pathname;
  if (path.startsWith("/portal")) return <Portal/>;
  if (path.replace(/\/$/, "") === "/methods") return <MethodsPage/>;
  if (path.replace(/\/$/, "") === "/research") return <Suspense fallback={<p className="page-loading" role="status">Loading results…</p>}><ResearchPage/></Suspense>;
  if (path.replace(/\/$/, "") === "/about") return <Suspense fallback={<p className="page-loading" role="status">Loading…</p>}><AboutPage/></Suspense>;
  return <LandingPage/>;
}
