import { LandingPage } from "./components/LandingPage";
import { MethodsPage } from "./components/MethodsPage";
import { Portal } from "./components/Portal";

export default function App() {
  const path = window.location.pathname;
  if (path.startsWith("/portal")) return <Portal/>;
  if (path.replace(/\/$/, "") === "/methods") return <MethodsPage/>;
  return <LandingPage/>;
}
