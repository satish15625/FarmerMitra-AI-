import { FormEvent, useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api/v1";

type Farm = {
  id: string;
  name: string;
  area: number;
  area_unit: string;
  soil_type?: string | null;
  irrigation_source?: string | null;
  village?: string | null;
  district?: string | null;
  state: string;
};
type Crop = { id: string; name: string; name_hi?: string | null; category?: string | null };
type Cycle = { id: string; crop_id: string; season: string; status: string };
type Profile = { village?: string | null; district?: string | null; state: string; preferred_units: string };
type Lang = "en" | "hi";

const copy = {
  en: {
    tagline: "Your farm, better managed.", welcome: "Welcome to FarmerMitra",
    subtitle: "Manage your fields and crop seasons in one simple place.",
    login: "Sign in", register: "Create account", fullName: "Full name", phone: "Mobile number",
    password: "Password", signIn: "Sign in", create: "Create account", switchLogin: "Already registered? Sign in",
    switchRegister: "New to FarmerMitra? Create an account", farms: "Your farms", addFarm: "Add a farm",
    farmName: "Farm name", area: "Area", unit: "Unit", village: "Village", add: "Save farm",
    noFarms: "No farms added yet. Add your first field to get started.",
    profile: "Farm profile", district: "District", state: "State", language: "Language",
    signOut: "Sign out", hectares: "Hectares", acre: "Acres", bigha: "Bigha",
    viewCrops: "Crop seasons", addCrop: "Add crop cycle", crop: "Crop", season: "Season",
    saveCycle: "Save crop cycle", noCycles: "No crop cycles recorded for this farm yet.",
    loading: "Loading your farm data…", error: "Something went wrong. Please try again.",
    required: "Please complete all required fields.", delete: "Delete", cancel: "Cancel",
    seasonPlaceholder: "e.g. Rabi 2026", saved: "Saved successfully.",
  },
  hi: {
    tagline: "आपका खेत, बेहतर प्रबंधन।", welcome: "फार्मरमित्र में आपका स्वागत है",
    subtitle: "अपने खेत और फसल के मौसम का प्रबंधन एक ही जगह करें।",
    login: "लॉग इन", register: "खाता बनाएं", fullName: "पूरा नाम", phone: "मोबाइल नंबर",
    password: "पासवर्ड", signIn: "लॉग इन करें", create: "खाता बनाएं", switchLogin: "पहले से खाता है? लॉग इन करें",
    switchRegister: "नए हैं? खाता बनाएं", farms: "आपके खेत", addFarm: "खेत जोड़ें",
    farmName: "खेत का नाम", area: "क्षेत्रफल", unit: "इकाई", village: "गाँव", add: "खेत सेव करें",
    noFarms: "अभी कोई खेत नहीं जोड़ा गया। शुरू करने के लिए अपना पहला खेत जोड़ें।",
    profile: "किसान प्रोफ़ाइल", district: "ज़िला", state: "राज्य", language: "भाषा",
    signOut: "लॉग आउट", hectares: "हेक्टेयर", acre: "एकड़", bigha: "बीघा",
    viewCrops: "फसल चक्र", addCrop: "फसल चक्र जोड़ें", crop: "फसल", season: "मौसम",
    saveCycle: "फसल चक्र सेव करें", noCycles: "इस खेत के लिए अभी कोई फसल चक्र दर्ज नहीं है।",
    loading: "खेत की जानकारी लोड हो रही है…", error: "कुछ गलत हुआ। कृपया फिर कोशिश करें।",
    required: "कृपया सभी ज़रूरी जानकारी भरें।", delete: "हटाएं", cancel: "रद्द करें",
    seasonPlaceholder: "जैसे रबी 2026", saved: "सफलतापूर्वक सेव हुआ।",
  },
} satisfies Record<Lang, Record<string, string>>;

async function request<T>(path: string, token?: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail ?? `Request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export default function App() {
  const [lang, setLang] = useState<Lang>("hi");
  const t = copy[lang];
  const [token, setToken] = useState(sessionStorage.getItem("fm_token") ?? "");
  const [mode, setMode] = useState<"login" | "register">("register");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [farms, setFarms] = useState<Farm[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [farmName, setFarmName] = useState("");
  const [area, setArea] = useState("1");
  const [unit, setUnit] = useState("acre");
  const [village, setVillage] = useState("");
  const [cropId, setCropId] = useState("");
  const [season, setSeason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadDashboard(activeToken: string) {
    const [farmData, cropData, profileData] = await Promise.all([
      request<Farm[]>("/farms", activeToken),
      request<Crop[]>("/crops", activeToken),
      request<Profile>("/farmers/me", activeToken),
    ]);
    setFarms(farmData);
    setCrops(cropData);
    setProfile(profileData);
  }

  useEffect(() => {
    if (!token) return;
    loadDashboard(token).catch((e: Error) => {
      setError(e.message);
      if (e.message.includes("401")) logout();
    });
  }, [token]);

  useEffect(() => {
    if (!token || !selectedFarm) {
      setCycles([]);
      return;
    }
    request<Cycle[]>(`/farms/${selectedFarm.id}/crop-cycles`, token)
      .then(setCycles)
      .catch((e: Error) => setError(e.message));
  }, [token, selectedFarm]);

  function logout() {
    sessionStorage.removeItem("fm_token");
    setToken("");
    setFarms([]);
    setSelectedFarm(null);
    setProfile(null);
  }

  async function handleAuth(event: FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const payload = mode === "register"
        ? { full_name: fullName, phone, password, preferred_language: lang }
        : { phone, password };
      const result = await request<{ access_token: string }>(
        `/auth/${mode === "register" ? "register" : "login"}`,
        undefined,
        { method: "POST", body: JSON.stringify(payload) },
      );
      sessionStorage.setItem("fm_token", result.access_token);
      setToken(result.access_token);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function addFarm(event: FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await request<Farm>("/farms", token, {
        method: "POST",
        body: JSON.stringify({ name: farmName, area: Number(area), area_unit: unit, village }),
      });
      setFarmName("");
      setVillage("");
      await loadDashboard(token);
      setNotice(t.saved);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function removeFarm(farm: Farm) {
    if (!window.confirm(`${t.delete} — ${farm.name}?`)) return;
    try {
      await request<void>(`/farms/${farm.id}`, token, { method: "DELETE" });
      if (selectedFarm?.id === farm.id) setSelectedFarm(null);
      await loadDashboard(token);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function addCycle(event: FormEvent) {
    event.preventDefault();
    if (!selectedFarm) return;
    try {
      await request<Cycle>(`/farms/${selectedFarm.id}/crop-cycles`, token, {
        method: "POST",
        body: JSON.stringify({ crop_id: cropId, season, status: "planned" }),
      });
      setSeason("");
      setCycles(await request<Cycle[]>(`/farms/${selectedFarm.id}/crop-cycles`, token));
      setNotice(t.saved);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const cropName = (id: string) => {
    const crop = crops.find((item) => item.id === id);
    return lang === "hi" ? crop?.name_hi || crop?.name : crop?.name;
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">फ</span><span>FarmerMitra <small>AI</small></span></a>
        <div className="top-actions">
          <span className="online-dot" />
          <button className="language" onClick={() => setLang(lang === "hi" ? "en" : "hi")}>{lang === "hi" ? "EN" : "हिंदी"}</button>
          {token && <button className="text-button" onClick={logout}>{t.signOut}</button>}
        </div>
      </header>

      {!token ? (
        <main className="auth-layout">
          <section className="hero-panel">
            <div className="eyebrow">FARMER FIRST · भारत के किसानों के लिए</div>
            <h1>{t.tagline}</h1>
            <p>{t.subtitle}</p>
            <div className="hero-art" aria-hidden="true"><span>🌾</span><span>🌱</span><span>☀️</span></div>
            <div className="hero-foot">Grow with confidence. Plan with clarity.</div>
          </section>
          <section className="auth-card">
            <div className="card-kicker">FARMERMITRA AI</div>
            <h2>{t.welcome}</h2>
            <p className="muted">{t.subtitle}</p>
            <div className="tabs">
              <button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>{t.register}</button>
              <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>{t.login}</button>
            </div>
            <form onSubmit={handleAuth} className="form-stack">
              {mode === "register" && <label>{t.fullName}<input value={fullName} onChange={(e) => setFullName(e.target.value)} required minLength={2} /></label>}
              <label>{t.phone}<input value={phone} onChange={(e) => setPhone(e.target.value)} required minLength={10} maxLength={20} inputMode="tel" /></label>
              <label>{t.password}<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} /></label>
              <button className="primary-button" disabled={busy}>{busy ? "…" : mode === "register" ? t.create : t.signIn}</button>
            </form>
            <p className="switch-mode" onClick={() => setMode(mode === "register" ? "login" : "register")}>{mode === "register" ? t.switchLogin : t.switchRegister}</p>
            {error && <p className="error">{error}</p>}
          </section>
        </main>
      ) : (
        <main className="dashboard">
          <section className="welcome-row">
            <div><div className="eyebrow">FARM OVERVIEW</div><h1>{t.farms}</h1><p className="muted">{profile?.village ? `${profile.village}, ${profile.district ?? profile.state}` : t.subtitle}</p></div>
            <div className="stat-card"><span>🌱</span><strong>{farms.length}</strong><small>{t.farms}</small></div>
          </section>
          {error && <div className="alert error">{error}</div>}
          {notice && <div className="alert success">{notice}<button onClick={() => setNotice("")}>×</button></div>}
          <div className="dashboard-grid">
            <section className="panel">
              <div className="panel-heading"><div><div className="eyebrow">MY LAND</div><h2>{t.farms}</h2></div><span className="count-pill">{farms.length}</span></div>
              {farms.length === 0 ? <div className="empty-state"><span>🌿</span><p>{t.noFarms}</p></div> : (
                <div className="farm-list">
                  {farms.map((farm) => <article className={selectedFarm?.id === farm.id ? "farm-card selected" : "farm-card"} key={farm.id}>
                    <button className="farm-main" onClick={() => setSelectedFarm(farm)}><span className="farm-icon">🌾</span><span><strong>{farm.name}</strong><small>{farm.village || farm.district || farm.state}</small></span><b>{farm.area} {farm.area_unit}</b></button>
                    <button className="delete-button" onClick={() => removeFarm(farm)} aria-label={t.delete}>×</button>
                  </article>)}
                </div>
              )}
            </section>
            <section className="panel">
              <div className="panel-heading"><div><div className="eyebrow">NEW FIELD</div><h2>{t.addFarm}</h2></div><span className="panel-icon">＋</span></div>
              <form className="form-stack" onSubmit={addFarm}>
                <label>{t.farmName}<input value={farmName} onChange={(e) => setFarmName(e.target.value)} required maxLength={120} /></label>
                <div className="form-row"><label>{t.area}<input type="number" min="0.01" step="0.01" value={area} onChange={(e) => setArea(e.target.value)} required /></label><label>{t.unit}<select value={unit} onChange={(e) => setUnit(e.target.value)}><option value="acre">{t.acre}</option><option value="hectare">{t.hectares}</option><option value="bigha">{t.bigha}</option></select></label></div>
                <label>{t.village}<input value={village} onChange={(e) => setVillage(e.target.value)} /></label>
                <button className="primary-button" disabled={busy}>{t.add}</button>
              </form>
            </section>
          </div>
          {selectedFarm && <section className="panel crop-panel">
            <div className="panel-heading"><div><div className="eyebrow">FIELD PLAN</div><h2>{selectedFarm.name} · {t.viewCrops}</h2></div><button className="text-button" onClick={() => setSelectedFarm(null)}>{t.cancel}</button></div>
            <div className="cycle-list">{cycles.length === 0 ? <p className="muted">{t.noCycles}</p> : cycles.map((cycle) => <div className="cycle-item" key={cycle.id}><span>🌱</span><strong>{cropName(cycle.crop_id) || "Crop"}</strong><small>{cycle.season}</small><em>{cycle.status}</em></div>)}</div>
            <form className="cycle-form" onSubmit={addCycle}>
              <label>{t.crop}<select value={cropId} onChange={(e) => setCropId(e.target.value)} required><option value="">—</option>{crops.map((crop) => <option value={crop.id} key={crop.id}>{lang === "hi" ? crop.name_hi || crop.name : crop.name}</option>)}</select></label>
              <label>{t.season}<input value={season} onChange={(e) => setSeason(e.target.value)} placeholder={t.seasonPlaceholder} required /></label>
              <button className="primary-button" disabled={!cropId || !season}>{t.saveCycle}</button>
            </form>
          </section>}
          <footer className="dashboard-footer">FarmerMitra AI <span>·</span> {t.tagline}</footer>
        </main>
      )}
    </div>
  );
}
