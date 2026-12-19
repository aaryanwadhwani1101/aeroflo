import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, BarChart3, Bookmark, BookOpen, Bot, Check, Link2, CircleHelp, FlaskConical, Gauge, Lightbulb, List, Map as MapIcon, MapPin, Menu, Plane, PlaneTakeoff, RotateCcw, Search, Settings, TriangleAlert, Volume2, VolumeX, X } from "lucide-react";
import { Assistant } from "./Assistant";
import { createAlertVoice, readMuted, saveMuted, type AlertSeverity } from "../alertVoice";
import { locations } from "../data/locations";
import { GROQ_API_KEYS_URL, isLocalDevelopment, VERCEL_ENVIRONMENT_SETTINGS_URL } from "../data/setup";
import type { Mode, ScenarioProposal } from "../types";

type Panel = "overview" | "flights" | "assistant" | "status" | "help";
type ZipView = "net" | "sfc" | "lab" | "exp" | "deg" | "alr";
type ZipAircraft = {
  id: string; callsign: string | null; latitude: number; longitude: number;
  altitudeM: null; groundSpeedMs: number | null; trackDeg: number | null;
  status: string; originAirport: string | null; destinationAirport: string | null;
  source: string; positionKind: "synthetic_demo";
};
type Zip2DSnapshot = {
  mode: Mode; mapView: string; selectedAirport: string; currentMinute: number;
  visibleCount: number; returnedCount: number; positionedCount: number;
  aircraft: ZipAircraft[]; altitudeAvailability: string;
  activeScenario: Array<{ id: string; name: string; startMinute: number; durationMinutes: number; restorationMinutes: number }>;
  assumptions: string[]; responseRanking?: ResponseRanking; analysisStatus?: string; focusAirport?: string; receivedAt: number;
};
type ResponseRanking = Array<{ response: string; selectionSeedChange: number; selectionSeedChangePct: number | null; verdict: string; recommended: boolean; tradeoffs: string[]; benefits?: string[];
  evaluation?: { seeds: number; verdict: string; decision: string; exploratory: boolean; noResponseScore: number; medianChange: number; medianChangePct: number | null; improved: number; worsened: number; unchanged: number; limitedSample: boolean; scoreWeights: string } | null }>;
// The live scenario's evaluated candidate, summarized by its evaluation-seed result (not the selection seed).
const RECOMMEND = ["response", "unclear", "none"] as const;
type Advice = { status: "none" | "running" | "done" | "cancelled" | "error"; best: { name: string; recommend: (typeof RECOMMEND)[number]; change: number; improved: number; n: number } | null };
const signedScore = (v: number) => v === 0 ? "0" : `${v > 0 ? "+" : "−"}${Math.abs(v).toLocaleString("en-US")}`;
const isCount = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 1000;
type ServerStatus = { server: string; ai: { configured: boolean; state: string; provider: string }; voice?: { configured: boolean; provider: string } };
type ProposalHandoff = {
  requestId: string;
  proposal: ScenarioProposal;
  startMinute: number;
};
type ProposalHandoffState = { key: string; status: "pending" | "loaded" | "error"; message: string };

function proposalKey(proposal: ScenarioProposal) {
  return JSON.stringify([proposal.locationId, proposal.eventType, proposal.durationMinutes, proposal.syntheticAircraftCount, proposal.description]);
}

const initialQuery = new URLSearchParams(window.location.search);
// The simulator always runs in simulation mode: it is a superset of the old
// synthetic demo and is the only mode that accepts assistant proposals.
const mode: Mode = "simulation";
const requestedPanel = initialQuery.get("panel");
const initialPanel: Panel = requestedPanel === "assistant" ? "assistant"
  : isLocalDevelopment() && (requestedPanel === "status" || requestedPanel === "help") ? requestedPanel : "overview";
// ?experiment=first opens a guided first experiment: severe weather at the focus airport (JFK unless &focus= names
// another detailed airport), with the ranked responses in Impact.
const firstExperimentParam = initialQuery.get("experiment") === "first";
// ?tab= restores the view a link was copied from. Without it, simulation links open the lab and the others open the map.
const tabParam = initialQuery.get("tab");
const initialZipView: ZipView = firstExperimentParam ? "alr" : (["net", "sfc", "lab", "exp", "deg", "alr"] as const).find(v => v === tabParam) ?? (initialQuery.get("mode") === "simulation" ? "lab" : "net");
const viewLabel: Record<ZipView, string> = { net: "Network map", sfc: "Surface", lab: "What-if lab", exp: "Saved experiments", deg: "Degraded ops", alr: "Alerts & checks" };
const views: ZipView[] = ["net", "sfc", "lab", "exp", "deg", "alr"];
// The sidebar groups the five simulator views into four items: Degraded ops and
// Alerts & checks are two tabs of one "Impact" item, since both show a scenario's effects.
type NavItem = "net" | "sfc" | "lab" | "impact" | "exp";
const navGroups: Array<{ caption: string; items: NavItem[] }> = [
  { caption: "Explore", items: ["net", "sfc"] },
  { caption: "Simulate", items: ["lab", "impact", "exp"] },
];
const navLabel: Record<NavItem, string> = { net: "Network map", sfc: "Surface", lab: "What-if lab", impact: "Impact", exp: "Saved experiments" };
const navShort: Partial<Record<NavItem, string>> = { net: "Map", lab: "Lab", exp: "Saved" }; // phones
const navIcon: Record<NavItem, typeof MapIcon> = { net: MapIcon, sfc: PlaneTakeoff, lab: FlaskConical, impact: TriangleAlert, exp: Bookmark };
type ImpactView = "alr" | "deg";
const isImpact = (view: ZipView): view is ImpactView => view === "alr" || view === "deg";
const impactLabel: Record<ImpactView, string> = { alr: "Alerts & checks", deg: "Degraded ops" };
// Developer-only panels (server status, API key setup) are hidden on the public site.
const showDevPanels = isLocalDevelopment();
type AlertCounts = { critical: number; warning: number; total: number };
// Airports with a detailed profile (vendor/zip2d/profiles.js): runways from FAA airport data, synthetic flows and
// losses, and a surface view. The focus airport drives the surface view, queues, runways, scenarios and alerts.
// The other network airports are network-only: one synthetic hourly rate each.
const FOCUS_AIRPORTS = ["JFK", "LGA", "EWR", "LAX", "ORD", "DFW", "IAH", "DTW"] as const;
const NETWORK_AIRPORT_COUNT = locations.length;
type FocusAirport = (typeof FOCUS_AIRPORTS)[number];
type Place = (typeof locations)[number];
// Shareable links: ?scenario=weather,runway&focus=LGA reopens the same simulation.
const SCENARIO_ID = /^[a-z0-9_]{1,40}$/;
const sharedScenarioIds = (initialQuery.get("scenario") ?? "").split(",").filter(id => SCENARIO_ID.test(id)).slice(0, 8);
const sharedFocusParam = initialQuery.get("focus");
const sharedFocus = (FOCUS_AIRPORTS as readonly string[]).includes(sharedFocusParam ?? "") ? sharedFocusParam as FocusAirport : null;
// A link for an airport without a detailed model must not quietly run somewhere else.
const unsupportedFocus = sharedFocusParam && !sharedFocus ? sharedFocusParam.replace(/[^A-Za-z0-9 ]/g, "").slice(0, 12).toUpperCase() : null;
const linkNoticeAtStart = !unsupportedFocus ? null : `This link is for ${unsupportedFocus || "an unknown airport"}, which ${locations.some(place => place.id === unsupportedFocus) ? "is a network-only airport here, without runways or a detailed model" : "is not an airport in this model"}.${sharedScenarioIds.length || firstExperimentParam ? " Its scenario was not started." : ""} Choose one of the detailed airports instead: ${FOCUS_AIRPORTS.join(", ")}.`;
// ?setup= is the exact setup (parameters, timing, responses) and ?model= the model version that made it.
// The map validates both; here we only check the shape.
const SETUP = /^[A-Za-z0-9_-]{1,2000}$/, MODEL_VERSION = /^[0-9A-Za-z.\-]{1,20}$/;
const sharedSetupParam = initialQuery.get("setup"), sharedModelParam = initialQuery.get("model");
const sharedSetup = sharedSetupParam && SETUP.test(sharedSetupParam) ? sharedSetupParam : null;
const sharedModel = sharedModelParam && MODEL_VERSION.test(sharedModelParam) ? sharedModelParam : null;
function matchPlaces(list: Place[], query: string) {
  const value = query.trim().toLowerCase();
  if (!value) return [];
  const exact = list.filter(place => place.id.toLowerCase() === value || place.city.toLowerCase() === value);
  const partial = list.filter(place => !exact.includes(place) && `${place.id} ${place.city} ${place.name}`.toLowerCase().includes(value));
  return [...exact, ...partial];
}

export function Portal() {
  const [zipView, setZipView] = useState<ZipView>(initialZipView);
  const [impactTab, setImpactTab] = useState<ImpactView>("alr");
  useEffect(() => { if (isImpact(zipView)) setImpactTab(zipView); }, [zipView]);
  const [panel, setPanel] = useState<Panel>(initialPanel);
  const [searchText, setSearchText] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [focusAirport, setFocusAirport] = useState<FocusAirport>(sharedFocus ?? "JFK");
  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null);
  const [snapshot, setSnapshot] = useState<Zip2DSnapshot | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [proposalHandoff, setProposalHandoff] = useState<ProposalHandoffState | null>(null);
  const [alerts, setAlerts] = useState<AlertCounts>({ critical: 0, warning: 0, total: 0 });
  const [scenarioNames, setScenarioNames] = useState<string[]>([]);
  const [advice, setAdvice] = useState<Advice>({ status: "none", best: null });
  const [scenarioIds, setScenarioIds] = useState<string[]>([]);
  const [scenarioSetup, setScenarioSetup] = useState<{ setup: string; model: string } | null>(null);
  // Leave the address bar alone until the map has reported its scenario, so a reload during start-up keeps a shared link.
  const [mapReported, setMapReported] = useState(false);
  const [linkState, setLinkState] = useState<"idle" | "copied" | "failed">("idle");
  const [linkNotice, setLinkNotice] = useState<string | null>(linkNoticeAtStart);
  const [savedCount, setSavedCount] = useState(0);
  const [muted, setMuted] = useState(readMuted);
  const mutedRef = useRef(muted);
  const serverVoiceRef = useRef(false);
  const voiceRef = useRef<ReturnType<typeof createAlertVoice> | null>(null);
  voiceRef.current ??= createAlertVoice({ useServerVoice: () => serverVoiceRef.current, isMuted: () => mutedRef.current });
  const zipFrameRef = useRef<HTMLIFrameElement>(null);
  const zipFrameReadyRef = useRef(false);
  const focusRef = useRef<FocusAirport>(sharedFocus ?? "JFK"); // the selected airport, readable inside the message listener
  // Phones: everything except the airport and the four views lives in a menu that opens from the top bar.
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null), guideButtonRef = useRef<HTMLButtonElement>(null);
  const pendingProposalRef = useRef<ProposalHandoff | null>(null);

  // Search only appears where it does something: the network map (pan to any modeled
  // airport) and the surface view (switch between the detailed airports, which have surface layouts).
  const searchScope: "network" | "surface" | null = zipView === "net" ? "network" : zipView === "sfc" ? "surface" : null;
  const searchable = useMemo(() => searchScope === "surface" ? locations.filter(place => (FOCUS_AIRPORTS as readonly string[]).includes(place.id)) : locations, [searchScope]);
  const searchMatches = useMemo(() => matchPlaces(searchable, searchText).slice(0, 6), [searchable, searchText]);
  useEffect(() => { setSearchText(""); setSearchOpen(false); setSearchError(null); }, [zipView]);

  useEffect(() => { serverVoiceRef.current = Boolean(serverStatus?.voice?.configured); }, [serverStatus]);
  useEffect(() => () => voiceRef.current?.stop(), []);

  useEffect(() => {
    fetch("/api/status").then(response => response.json()).then(setServerStatus).catch(() => setServerStatus(null));
  }, []);

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== zipFrameRef.current?.contentWindow) return;
      if (event.data?.type === "airspace-zip-proposal-result") {
        const pending = pendingProposalRef.current;
        if (!pending || event.data.requestId !== pending.requestId) return;
        const key = proposalKey(pending.proposal);
        const loaded = event.data.status === "loaded";
        setProposalHandoff({
          key,
          status: loaded ? "loaded" : "error",
          message: loaded
            ? `The ${pending.proposal.eventType.replaceAll("_", " ")} proposal for ${pending.proposal.locationId} is in the Simulation stack. Review its assumptions and settings before running it.`
            : "The proposal could not be added to the Simulation stack. Check that its location and event are supported, then try again.",
        });
        pendingProposalRef.current = null;
        return;
      }
      if (event.data?.type === "airspace-zip-view-changed" && views.includes(event.data.view)) {
        setZipView(event.data.view);
        return;
      }
      if (event.data?.type === "airspace-zip-alerts") {
        const count = (value: unknown) => Number.isInteger(value) && (value as number) >= 0 ? value as number : 0;
        setAlerts({ critical: count(event.data.critical), warning: count(event.data.warning), total: count(event.data.total) });
        return;
      }
      if (event.data?.type === "airspace-zip-experiments") { setSavedCount(isCount(event.data.count) ? event.data.count : 0); return; }
      if (event.data?.type === "airspace-zip-link-result") {
        const { how, unknown, model, current } = event.data, skipped = (Array.isArray(unknown) ? unknown : []).filter((id): id is string => typeof id === "string" && SCENARIO_ID.test(id));
        const parts = [
          how === "defaults" ? "This link's exact settings could not be read, so its scenario was loaded with default severity, timing and no responses. Results will not match the sender's." : "",
          how === "none" ? "This link's scenario could not be read, so nothing was started." : "",
          skipped.length ? `This version has no scenario called ${skipped.join(", ")}, so it was left out.` : "",
          typeof model === "string" && MODEL_VERSION.test(model) ? `This link was made with model ${model}. This site runs model ${current}, which can give different numbers for the same setup, so do not expect them to match.` : "",
        ].filter(Boolean);
        setLinkNotice(parts.length ? parts.join(" ") : null);
        return;
      }
      if (event.data?.type === "airspace-zip-alert-raised") {
        const sev = event.data.sev as AlertSeverity;
        if (["critical", "warning", "watch", "info"].includes(sev) && typeof event.data.title === "string" && Number.isInteger(event.data.id)) {
          voiceRef.current?.announce({ id: event.data.id, sev, title: event.data.title.slice(0, 200) });
        }
        return;
      }
      if (event.data?.type === "airspace-zip-focus-changed" && FOCUS_AIRPORTS.includes(event.data.id)) {
        if (event.data.id !== focusRef.current) { focusRef.current = event.data.id; clearAirportState(); }
        setFocusAirport(event.data.id);
        return;
      }
      // Results name the airport they belong to. One still on its way from the previous airport is ignored.
      const belongsTo = event.data?.type === "airspace-zip-snapshot" ? event.data.focusAirport : ["airspace-zip-advice", "airspace-zip-scenario"].includes(event.data?.type) ? event.data.focus : focusRef.current;
      if (belongsTo !== focusRef.current) return;
      if (event.data?.type === "airspace-zip-advice" && ["none", "running", "done", "cancelled", "error"].includes(event.data.status)) {
        const best = event.data.best;
        const ok = best && typeof best.name === "string" && RECOMMEND.includes(best.recommend) && Number.isFinite(best.change) && isCount(best.improved) && isCount(best.n) && best.n > 0;
        setAdvice({ status: event.data.status, best: ok ? { name: best.name.slice(0, 120), recommend: best.recommend, change: best.change, improved: best.improved, n: best.n } : null });
        return;
      }
      if (event.data?.type === "airspace-zip-dialog-closed") { // give focus back to the button that opened the dialog
        const button = guideButtonRef.current; (button?.offsetParent ? button : menuButtonRef.current)?.focus();
        return;
      }
      if (event.data?.type === "airspace-zip-scenario" && Array.isArray(event.data.names)) {
        setScenarioNames(event.data.names.filter((name: unknown): name is string => typeof name === "string").slice(0, 6));
        const ids: unknown[] = Array.isArray(event.data.ids) ? event.data.ids : [];
        setScenarioIds(ids.filter((id): id is string => typeof id === "string" && SCENARIO_ID.test(id)).slice(0, 8));
        const { setup, model } = event.data;
        setScenarioSetup(typeof setup === "string" && SETUP.test(setup) && typeof model === "string" && MODEL_VERSION.test(model) ? { setup, model } : null);
        if (zipFrameReadyRef.current) setMapReported(true); // ignore the empty report the map sends while starting up
        return;
      }
      if (event.data?.type === "airspace-zip-selected" && (typeof event.data.id === "string" || event.data.id === null)) {
        setSelectedId(event.data.id);
      }
      const data = event.data;
      if (data?.type !== "airspace-zip-snapshot" || data.dataKind !== "synthetic_model"
        || (data.mode !== "demo" && data.mode !== "simulation")
        || !Number.isFinite(data.currentMinute) || !Number.isInteger(data.visibleCount)
        || !Number.isInteger(data.returnedCount) || !Number.isInteger(data.positionedCount)
        || !Array.isArray(data.aircraft) || data.aircraft.length > 60
        || !data.aircraft.every((plane: ZipAircraft) => typeof plane.id === "string"
          && Number.isFinite(plane.latitude) && plane.latitude >= -90 && plane.latitude <= 90
          && Number.isFinite(plane.longitude) && plane.longitude >= -180 && plane.longitude <= 180
          && (plane.groundSpeedMs === null || Number.isFinite(plane.groundSpeedMs)))
        || !Array.isArray(data.activeScenario) || !Array.isArray(data.assumptions)) return;
      setSnapshot({ ...data, receivedAt: Date.now() } as Zip2DSnapshot);
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);

  // Keep the address bar in sync so the current scenario can be shared as a link.
  useEffect(() => {
    if (!mapReported) return;
    const url = new URL(window.location.href);
    if (scenarioIds.length) url.searchParams.set("scenario", scenarioIds.join(","));
    else url.searchParams.delete("scenario");
    // A running scenario is a simulation, so a link must not still say it is the plain traffic demo.
    if (scenarioNames.length) url.searchParams.set("mode", "simulation");
    if (scenarioIds.length) url.searchParams.set("tab", zipView); else url.searchParams.delete("tab");
    if (scenarioIds.length || focusAirport !== "JFK") url.searchParams.set("focus", focusAirport);
    else url.searchParams.delete("focus");
    if (scenarioIds.length && scenarioSetup) { url.searchParams.set("setup", scenarioSetup.setup); url.searchParams.set("model", scenarioSetup.model); }
    else { url.searchParams.delete("setup"); url.searchParams.delete("model"); }
    url.searchParams.delete("experiment"); // the guided walkthrough runs once; shared links open the plain setup
    url.search = url.searchParams.toString().replace(/%2C/g, ","); // keep "weather,runway" readable
    if (url.href !== window.location.href) window.history.replaceState(null, "", url);
  }, [mapReported, scenarioIds, scenarioNames, scenarioSetup, focusAirport, zipView]);
  async function copyScenarioLink() {
    try { await navigator.clipboard.writeText(window.location.href); setLinkState("copied"); setTimeout(() => setLinkState("idle"), 2500); }
    catch { setLinkState("failed"); } // the link is then shown in a box to copy by hand
  }

  function showView(view: ZipView) {
    setMenuOpen(false);
    setZipView(view);
    setPanel("overview");
    zipFrameRef.current?.contentWindow?.postMessage({ type: "airspace-zip-view", view }, window.location.origin);
  }
  function toggleMuted() {
    const next = !muted;
    setMuted(next); mutedRef.current = next; saveMuted(next);
    if (next) voiceRef.current?.stop();
    else voiceRef.current?.announce({ id: 0, sev: "info", title: "Voice alerts on" });
  }
  function resetToStart() {
    setMenuOpen(false);
    voiceRef.current?.stop();
    zipFrameRef.current?.contentWindow?.postMessage({ type: "airspace-zip-reset" }, window.location.origin);
  }
  function startFirstExperiment() {
    voiceRef.current?.stop();
    zipFrameRef.current?.contentWindow?.postMessage({ type: "airspace-zip-load-scenarios", ids: ["weather"], focus: focusAirport, first: true }, window.location.origin);
    showView("alr");
  }
  function openGuide() {
    setMenuOpen(false);
    zipFrameRef.current?.contentWindow?.postMessage({ type: "airspace-zip-guide" }, window.location.origin);
  }
  /* The map starts fresh at a new airport, so nothing from the old one (scenario, result, alerts, flights, the assistant's
     data) may stay next to the new name. */
  function clearAirportState() {
    setScenarioNames([]); setScenarioIds([]); setScenarioSetup(null); setAdvice({ status: "none", best: null });
    setSnapshot(null); setSelectedId(null); setAlerts({ critical: 0, warning: 0, total: 0 }); voiceRef.current?.stop();
  }
  function chooseFocusAirport(id: FocusAirport) {
    if (id === focusAirport) return;
    focusRef.current = id; setFocusAirport(id); setLinkNotice(null); setLinkState("idle"); clearAirportState();
    zipFrameRef.current?.contentWindow?.postMessage({ type: "airspace-zip-set-focus", id }, window.location.origin);
  }
  function chooseLocation(place: Place) {
    setSearchText(""); setSearchOpen(false); setSearchError(null);
    if (searchScope === "surface") { chooseFocusAirport(place.id as FocusAirport); return; }
    zipFrameRef.current?.contentWindow?.postMessage({ type: "airspace-zip-focus", id: place.id, latitude: place.lat, longitude: place.lon }, window.location.origin);
  }
  function submitSearch(event: FormEvent) {
    event.preventDefault();
    const place = searchMatches[0];
    if (!place) {
      setSearchOpen(false);
      setSearchError(searchScope === "surface"
        ? `Detailed surface models exist for ${FOCUS_AIRPORTS.join(", ")}. Use the Network map to find other airports.`
        : "No modeled airport matches that. Try a code like ATL or a city like Denver.");
      return;
    }
    chooseLocation(place);
  }
  function go(panelName: Panel) {
    setMenuOpen(false);
    if (panelName === panel) { setPanel("overview"); return; }
    if (panelName === "flights") { showView("net"); setPanel("flights"); return; }
    setPanel(panelName);
  }
  function runProposal(proposal: ScenarioProposal) {
    const handoff: ProposalHandoff = {
      requestId: `proposal-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      proposal,
      startMinute: snapshot?.mode === "simulation" ? Math.max(0, Math.floor(snapshot.currentMinute)) : 0,
    };
    pendingProposalRef.current = handoff;
    setProposalHandoff({ key: proposalKey(proposal), status: "pending", message: "Adding the reviewed proposal to the Simulation stack…" });
    showView("lab"); setPanel("assistant");
    if (zipFrameReadyRef.current) {
      zipFrameRef.current?.contentWindow?.postMessage({ type: "airspace-zip-scenario-proposal", ...handoff }, window.location.origin);
    }
  }
  function selectFlight(id: string) {
    setSelectedId(id); setPanel("flights");
    zipFrameRef.current?.contentWindow?.postMessage({ type: "airspace-zip-focus-aircraft", id }, window.location.origin);
  }

  const selected = snapshot?.aircraft.find(plane => plane.id === selectedId) ?? null;
  const aiContext = {
    mode, view: "us", location: `${focusAirport} (focus airport) · U.S. network`, focusAirport, sourceTimestamp: null,
    dataState: "ZIP 2D synthetic model", visibleCount: snapshot?.visibleCount ?? 0,
    returnedCount: snapshot?.returnedCount ?? 0, positionedCount: snapshot?.positionedCount ?? 0,
    selectedAircraftId: selectedId, selectedAirport: snapshot?.selectedAirport ?? focusAirport,
    mapView: snapshot?.mapView ?? zipView, modelMinute: snapshot?.currentMinute ?? null,
    altitudeAvailability: snapshot?.altitudeAvailability ?? "not modeled by the ZIP simulation engine",
    activeScenario: snapshot?.activeScenario ?? [], assumptions: snapshot?.assumptions ?? [],
    analysisStatus: snapshot?.analysisStatus ?? null, responseRanking: snapshot?.responseRanking ?? [],
    aircraft: snapshot?.aircraft.slice(0, 30) ?? [],
  };
  const updatedAt = snapshot?.receivedAt ? new Date(snapshot.receivedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "Waiting for map data";

  const stateText = scenarioNames.length ? `${scenarioNames.join(" + ")} at ${focusAirport}` : `No scenario at ${focusAirport}`;

  return <div className="portal">
    <aside className={`portal-sidebar ${menuOpen ? "menu-open" : ""}`} onKeyDown={event => { if (event.key === "Escape" && menuOpen) { setMenuOpen(false); menuButtonRef.current?.focus(); } }}>
      <div className="sidebar-top">
        <a className="portal-brand" href="/"><span className="brand-glyph"><Plane size={20} fill="currentColor"/></span><span>AeroFlo</span></a>
        <label className="focus-select"><span>Focus airport</span>
          <select aria-label="Focus airport (detailed model)" value={focusAirport} onChange={event => chooseFocusAirport(event.target.value as FocusAirport)}>
            {FOCUS_AIRPORTS.map(id => <option key={id} value={id}>{id}</option>)}
          </select>
        </label>
        <button ref={menuButtonRef} className="menu-button" aria-expanded={menuOpen} aria-controls="portal-menu" onClick={() => setMenuOpen(open => !open)}>{menuOpen ? <X size={18}/> : <Menu size={18}/>}<span>Menu</span></button>
      </div>
      <div className="mobile-state">{scenarioNames.length ? <b>Simulation</b> : <b>Demo traffic</b>} · {stateText} · synthetic</div>
      <div className="sidebar-caption">Focus airport · detailed model</div>
      <div className="focus-switch" role="radiogroup" aria-label="Focus airport (detailed model)">
        {FOCUS_AIRPORTS.map(id => <button key={id} role="radio" aria-checked={focusAirport === id} className={focusAirport === id ? "on" : ""} onClick={() => chooseFocusAirport(id)}
          title={`Focus the queue, runways, surface view, scenarios and alerts on ${id}`}>{id}</button>)}
      </div>
      <div className="focus-note" title="Detailed airports have FAA runway layouts with synthetic flows, losses and surface items. Network-only airports are one synthetic hourly rate each.">
        {FOCUS_AIRPORTS.length} detailed · {NETWORK_AIRPORT_COUNT - FOCUS_AIRPORTS.length} network-only
      </div>
      {navGroups.map(group => <div key={group.caption} className="nav-group">
        <div className="sidebar-caption">{group.caption}</div>
        <nav aria-label={`${group.caption} views`}>
          {group.items.map(item => {
            const Icon = navIcon[item];
            const active = item === "impact" ? isImpact(zipView) : zipView === item;
            const badge = item === "impact" && alerts.total > 0;
            return <button key={item} className={active ? "active" : ""} aria-current={active ? "page" : undefined} onClick={() => showView(item === "impact" ? impactTab : item)}>
              <Icon size={16}/><span className={`nav-text ${navShort[item] ? "nav-long" : ""}`}>{navLabel[item]}</span>{navShort[item] && <span className="nav-text nav-short" aria-hidden="true">{navShort[item]}</span>}
              {item === "exp" && savedCount > 0 && <span className="nav-badge count" role="img" aria-label={`${savedCount} saved`}>{savedCount}</span>}
              {badge && <span className={`nav-badge ${alerts.critical ? "critical" : alerts.warning ? "warning" : "info"}`} role="img" aria-label={`${alerts.total} active alerts`}>{alerts.critical || alerts.warning || alerts.total}</span>}
            </button>;
          })}
        </nav>
      </div>)}
      <div id="portal-menu" className="sidebar-menu">
      <div className="sidebar-caption">Tools</div>
      <nav aria-label="Tools">
        <button className={panel === "flights" ? "active" : ""} aria-pressed={panel === "flights"} onClick={() => go("flights")}><List size={16}/><span className="nav-text">Flights</span></button>
        <button className={panel === "assistant" ? "active" : ""} aria-pressed={panel === "assistant"} onClick={() => go("assistant")}><Bot size={16}/><span className="nav-text">AI assistant</span></button>
        {showDevPanels && <button className={panel === "status" ? "active" : ""} aria-pressed={panel === "status"} onClick={() => go("status")}><Gauge size={16}/><span className="nav-text">Data status</span></button>}
      </nav>
      <div className="sidebar-status" aria-live="polite">
        <span className="sidebar-status-label">{scenarioNames.length ? "Simulation running" : "Synthetic traffic demo"}</span>
        <strong>{scenarioNames.length ? stateText : "Baseline, no scenario"}</strong>
        {scenarioNames.length > 0 && advice.status !== "none" && <button className="advice-link" onClick={() => showView("alr")} title="See the full result in Impact">
          <Lightbulb size={14}/>
          {advice.status === "running" ? <span>Testing responses…</span>
            : advice.status === "cancelled" || advice.status === "error" ? <span>Analysis stopped · open Impact to run it again</span>
            : advice.best ? <span>{advice.best.recommend === "response" ? <>Recommended in the model: <b>{advice.best.name}</b></> : advice.best.recommend === "unclear" ? <>No clear recommendation. Candidate: <b>{advice.best.name}</b></> : <>No response preferred. Closest: <b>{advice.best.name}</b></>} · median {signedScore(advice.best.change)} weighted flight-min, {advice.best.improved} of {advice.best.n} seeds improved</span>
            : <span>No response preferred: none changed the score</span>}
        </button>}
        {scenarioNames.length === 0 && <button className="first-run" onClick={startFirstExperiment} title="Choose an airport and a problem, then follow the result step by step">
          <FlaskConical size={14}/><span><b>Run your first experiment</b><small>A guided run in about a minute</small></span>
        </button>}
        <button className="reset-button" onClick={resetToStart} title="Clear every scenario and advisory response and restart the clock at minute 0. Saved experiments are kept.">
          <RotateCcw size={14}/><span>Reset to start</span>
        </button>
        {scenarioIds.length > 0 && <button className="reset-button share-button" onClick={copyScenarioLink} title="Copy a link that opens this scenario">
          {linkState === "copied" ? <Check size={14}/> : <Link2 size={14}/>}<span>{linkState === "copied" ? "Link copied" : "Copy scenario link"}</span>
        </button>}
        {linkState === "failed" && scenarioIds.length > 0 && <label className="link-manual"><span role="alert">This browser blocked copying. Select the link and copy it:</span><input readOnly value={window.location.href} onFocus={event => event.target.select()}/></label>}
        {scenarioNames.length > 0 && scenarioIds.length === 0 && <span className="link-none">Custom and AI-proposed scenarios can't go in a link. Save the experiment and export it instead.</span>}
        <span className="sidebar-advisory" title="AeroFlo never issues clearances, directs aircraft or activates procedures.">Advisory only · synthetic traffic</span>
        <button className={`voice-toggle ${muted ? "muted" : ""}`} aria-pressed={!muted} onClick={toggleMuted}
          title={muted ? "Alerts are silent. Click to have new alerts read aloud." : "New alerts are read aloud. Click to mute."}>
          {muted ? <VolumeX size={15}/> : <Volume2 size={15}/>}
          <span>{muted ? "Voice alerts muted" : "Voice alerts on"}</span>
        </button>
      </div>
      <div className="sidebar-bottom">
        <button ref={guideButtonRef} onClick={openGuide}><CircleHelp size={16}/> How it works</button>
        <a href="/methods" target="_blank" rel="noopener"><BookOpen size={16}/> Methods & limitations</a>
        <a href="/research" target="_blank" rel="noopener"><BarChart3 size={16}/> Research results</a>
        {showDevPanels && <button className={panel === "help" ? "active" : ""} onClick={() => go("help")}><Settings size={16}/> Setup & help</button>}
        <a href="/"><ArrowLeft size={16}/> Landing page</a>
      </div>
      </div>
    </aside>
    <div className={`portal-main ${searchScope || isImpact(zipView) ? "" : "no-header"}`}>
      {isImpact(zipView) && <header className="portal-header impact-header">
        <div className="impact-tabs" role="tablist" aria-label="Impact views">
          {(["alr", "deg"] as const).map(view => <button key={view} type="button" role="tab" aria-selected={zipView === view} className={zipView === view ? "on" : ""} onClick={() => showView(view)}>{impactLabel[view]}</button>)}
        </div>
        {scenarioNames.length
          ? <span className="header-context">Impact of <strong>{scenarioNames.join(" + ")}</strong></span>
          : <span className="header-context impact-empty">No scenario running, so everything is normal. <button type="button" className="text-button" onClick={() => showView("lab")}>Start one in the What-if lab →</button></span>}
      </header>}
      {searchScope && <header className="portal-header">
        <form className="portal-search" role="search" onSubmit={submitSearch}
          onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setSearchOpen(false); }}
          onKeyDown={event => { if (event.key === "Escape") setSearchOpen(false); }}>
          <Search size={18}/>
          <input aria-label={searchScope === "surface" ? "Switch surface airport" : "Search airports on the map"} autoComplete="off"
            placeholder={searchScope === "surface" ? `Switch airport · ${FOCUS_AIRPORTS.length} detailed airports` : `Search ${NETWORK_AIRPORT_COUNT} airports · ATL, Denver…`}
            value={searchText} onFocus={() => setSearchOpen(true)} onChange={event => { setSearchText(event.target.value); setSearchOpen(true); setSearchError(null); }}/>
          <button type="submit" aria-label={searchScope === "surface" ? "Switch airport" : "Show on map"}><ArrowRight size={17}/></button>
          {searchOpen && searchText.trim() && <div className="search-menu">{searchMatches.length
            ? searchMatches.map(place => <button key={place.id} type="button" onClick={() => chooseLocation(place)}><MapPin size={16}/><span><strong>{place.id}</strong> {place.name}<small>{place.city}{searchScope === "surface" && place.id === focusAirport ? " · showing now" : ""}</small></span></button>)
            : <div className="search-empty">{searchScope === "surface" ? `Detailed surface models exist for ${FOCUS_AIRPORTS.join(", ")}.` : "No modeled airport matches."}</div>}</div>}
        </form>
        {searchScope === "surface" && <span className="header-context">Showing <strong>{focusAirport}</strong> surface</span>}
      </header>}
      {searchError && <div className="search-error" role="alert">{searchError}<button onClick={() => setSearchError(null)} aria-label="Dismiss search error"><X size={15}/></button></div>}
      {linkNotice && <div className="link-notice" role="alert"><TriangleAlert size={16}/><p>{linkNotice}</p><button onClick={() => setLinkNotice(null)} aria-label="Dismiss notice about this link"><X size={15}/></button></div>}
      <iframe ref={zipFrameRef} className="zip2d-frame" title={`${viewLabel[zipView]}, ${zipView === "net" ? "U.S. network with" : "for"} focus airport ${focusAirport}: ${scenarioNames.length ? "simulation running" : "no scenario"}, synthetic traffic`} src={`/zip2d/airspace.html?mode=${mode}&embed=1#${zipView}`} onLoad={() => {
        zipFrameReadyRef.current = true;
        zipFrameRef.current?.contentWindow?.postMessage({ type: "airspace-zip-view", view: zipView }, window.location.origin);
        const pending = pendingProposalRef.current;
        if (pending) zipFrameRef.current?.contentWindow?.postMessage({ type: "airspace-zip-scenario-proposal", ...pending }, window.location.origin);
        if (unsupportedFocus !== null) return; // nothing is started for an airport that has no detailed model
        if (firstExperimentParam) zipFrameRef.current?.contentWindow?.postMessage({ type: "airspace-zip-load-scenarios", ids: ["weather"], focus: sharedFocus ?? "JFK", first: true }, window.location.origin);
        else if (sharedScenarioIds.length || sharedFocus) zipFrameRef.current?.contentWindow?.postMessage({ type: "airspace-zip-load-scenarios", ids: sharedScenarioIds, focus: sharedFocus, setup: sharedSetup, setupGiven: sharedSetupParam !== null, model: sharedModel }, window.location.origin);
      }}/>
      {panel !== "overview" && <aside className={`portal-drawer ${panel === "assistant" ? "portal-drawer-assistant" : ""}`} aria-label={`${panel} panel`}>
        {panel === "assistant" ? <Assistant
          configured={Boolean(serverStatus?.ai.configured)}
          providerState={serverStatus?.ai.state ?? "unverified"}
          context={aiContext}
          focusAirport={focusAirport}
          scenarioName={scenarioNames.join(" + ") || null}
          onFocusAirport={id => { if ((FOCUS_AIRPORTS as readonly string[]).includes(id)) chooseFocusAirport(id as FocusAirport); }}
          canFocus={id => (FOCUS_AIRPORTS as readonly string[]).includes(id)}
          proposalHandoff={proposalHandoff}
          onRunProposal={runProposal}
          onProviderChange={state => setServerStatus(previous => previous ? { ...previous, ai: { ...previous.ai, state } } : previous)}
          onClose={() => setPanel("overview")}
        /> : <>
          <div className="inspector-top"><span className="eyeline">{panel === "status" ? "DATA STATUS" : panel === "help" ? "SETUP & HELP" : "FLIGHT RECORDS"}</span><button onClick={() => setPanel("overview")} aria-label="Close panel">Close</button></div>
          {panel === "flights" ? <FlightList aircraft={snapshot?.aircraft ?? []} selectedId={selectedId} onSelect={selectFlight} selected={selected}/>
            : panel === "status" ? <div className="panel-content"><div className="panel-heading"><div><span className="eyeline">2D MODEL HEALTH</span><h2>Source status</h2></div></div><p className="panel-intro">The U.S. 2D workspace runs its bundled model locally in your browser.</p><div className="status-table"><StatusRow label="Map" value={snapshot ? "Loaded · U.S. 2D" : "Loading"} good={Boolean(snapshot)}/><StatusRow label="Traffic" value={snapshot ? "Synthetic model" : "Waiting for iframe"} good={Boolean(snapshot)}/><StatusRow label="Voice alerts" value={muted ? "Muted" : serverStatus?.voice?.configured ? "ElevenLabs voice" : "Browser voice (no ElevenLabs key)"} good={!muted && Boolean(serverStatus?.voice?.configured)}/><StatusRow label="AI provider" value={serverStatus?.ai.configured ? serverStatus.ai.state === "working" ? "Checked · working" : "Configured · unverified" : "Not configured"} good={serverStatus?.ai.state === "working"}/></div><div className="detail-list"><Detail label="Last model update" value={updatedAt}/><Detail label="View" value={viewLabel[zipView]}/><Detail label="Aircraft in view" value={String(snapshot?.visibleCount ?? 0)}/><Detail label="Model time" value={snapshot ? `${Math.floor(snapshot.currentMinute)} min` : "Unavailable"}/><Detail label="Active scenario events" value={String(snapshot?.activeScenario.length ?? 0)}/></div><p className="microcopy">Flight records and scenario outcomes in this map are model-generated. Coverage and route positions are illustrative.</p></div>
            : <div className="panel-content"><div className="panel-heading"><div><span className="eyeline">{isLocalDevelopment() ? "LOCAL SETUP" : "VERCEL SETUP"}</span><h2>Setup & help</h2></div></div><p className="panel-intro">The 2D map does not require a map token. Configure the optional AI provider on the server.</p>{isLocalDevelopment() ? <><div className="help-step"><span>01</span><div><strong>Install and start</strong><code>npm install<br/>npm run dev</code></div></div><div className="help-step"><span>02</span><div><strong>Enable AI if wanted</strong><p><a href={GROQ_API_KEYS_URL} target="_blank" rel="noreferrer">Create a Groq API key</a>. Put it in your local <code>.env.local</code> file.</p><code>GROQ_API_KEY=your_groq_api_key</code><p>Restart the server. Keep this key server-side; do not paste it into this page or chat.</p></div></div><div className="help-step"><span>03</span><div><strong>Spoken alerts if wanted</strong><p>Put an ElevenLabs key in the same <code>.env.local</code> file and restart. Without it, alerts use the browser's built-in voice.</p><code>ELEVENLABS_API_KEY=your_elevenlabs_key</code></div></div></> : <><div className="help-step"><span>01</span><div><strong>Open environment settings</strong><p>Add server variables for Production, then create a new deployment.</p><a className="text-button setup-link" href={VERCEL_ENVIRONMENT_SETTINGS_URL} target="_blank" rel="noreferrer">Open Vercel environment settings</a></div></div><div className="help-step"><span>02</span><div><strong>Optional AI assistant</strong><p><a href={GROQ_API_KEYS_URL} target="_blank" rel="noreferrer">Create a Groq API key</a>, then add it as <code>GROQ_API_KEY</code>. Keep it server-only.</p></div></div><div className="help-step"><span>03</span><div><strong>Optional spoken alerts</strong><p>Add an ElevenLabs key as <code>ELEVENLABS_API_KEY</code>. Without it, alerts use the browser's built-in voice.</p></div></div></>}<p className="microcopy">More details and service terms are in the project README.</p></div>}
        </>}
      </aside>}
    </div>
  </div>;
}

function Detail({ label, value }: { label: string; value: string }) { return <div className="detail-row"><dt>{label}</dt><dd>{value}</dd></div>; }
function StatusRow({ label, value, good }: { label: string; value: string; good: boolean }) { return <div className="status-row"><span>{label}</span><strong><i className={`status-dot ${good ? "good" : "amber"}`}/>{value}</strong></div>; }
function FlightList({ aircraft, selectedId, onSelect, selected }: { aircraft: ZipAircraft[]; selectedId: string | null; onSelect: (id: string) => void; selected: ZipAircraft | null }) {
  const [filter, setFilter] = useState("");
  const list = aircraft.filter(plane => `${plane.callsign ?? ""} ${plane.id} ${plane.originAirport ?? ""} ${plane.destinationAirport ?? ""}`.toLowerCase().includes(filter.toLowerCase()));
  return <div className="panel-content"><div className="panel-heading"><div><span className="eyeline">CURRENT MODEL VIEW</span><h2>Flights</h2></div></div><p className="panel-intro">{aircraft.length} positioned records in the latest model snapshot.</p><div className="flight-filter"><Search size={16}/><input aria-label="Filter flights" placeholder="Filter by callsign, ID or airport" value={filter} onChange={event => setFilter(event.target.value)}/></div><div className="flight-list">{list.length ? list.map(plane => <button className={selectedId === plane.id ? "active" : ""} key={plane.id} onClick={() => onSelect(plane.id)}><Plane size={17}/><span><strong>{plane.callsign ?? plane.id.toUpperCase()}</strong><small>{plane.originAirport ?? "Unavailable"} → {plane.destinationAirport ?? "Unavailable"}</small></span><span className="flight-alt">{plane.status}</span></button>) : <div className="flight-empty">{aircraft.length ? "No records match that filter." : "Waiting for the 2D model snapshot."}</div>}</div>{selected && <div className="detail-list"><Detail label="Position" value={`${selected.latitude.toFixed(3)}°, ${selected.longitude.toFixed(3)}°`}/><Detail label="Ground speed" value={selected.groundSpeedMs === null ? "Unavailable" : `${Math.round(selected.groundSpeedMs * 1.94384)} kt`}/><Detail label="Track" value={selected.trackDeg === null ? "Unavailable" : `${Math.round(selected.trackDeg)}°`}/><Detail label="Source" value={selected.source}/><Detail label="Data type" value="Synthetic model position"/></div>}</div>;
}
