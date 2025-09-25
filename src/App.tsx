import React, { useEffect, useState } from "react";

const KA = {
  app: "Hazard Monitor 2",
  home: "მთავარი გვერდი",
  login: "შესვლა",
  register: "რეგისტრაცია",
  forgot: "პაროლის აღდგენა",
  email: "ელ-ფოსტა",
  password: "პაროლი",
  fullname: "სახელი და გვარი",
  create: "ანგარიშის შექმნა",
  logout: "გასვლა",
  bluetooth: "ბლუთუზი",
  connect: "მოკი — შესერთება",
  connected: "დაკავშირებულია (მოკი)",
  disconnected: "გათიშულია",
  status: "სტატუსი",
  alerts: "გაფრთხილებები",
  settings: "პარამეტრები",
};

const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((e || "").trim());
const pwOk = (p: string) => typeof p === "string" && p.trim().length >= 6;
const nameOk = (s: string) => typeof s === "string" && s.trim().length >= 2;

type User = { email: string; name?: string } | null;
type Band = "WATCH" | "WARN" | "DANGER";
type Evt = { id: string; ts: Date; band: Band; text: string };

export default function App() {
  const [route, setRoute] = useState<"login" | "register" | "forgot" | "app">("login");
  const [user, setUser] = useState<User>(null);
  const [tab, setTab] = useState<"home" | "alerts" | "settings">("home");

  const [connected, setConnected] = useState(false);
  const [risk, setRisk] = useState(8);
  const [events, setEvents] = useState<Evt[]>([]);

  useEffect(() => {
    if (!connected) return;
    const id = setInterval(() => setRisk((r) => Math.min(100, r + Math.round(Math.random() * 4))), 1400);
    return () => clearInterval(id);
  }, [connected]);

  const addEvent = (band: Band, text: string) =>
    setEvents((e) => [{ id: Math.random().toString(36).slice(2, 9), ts: new Date(), band, text }, ...e].slice(0, 30));

  const onMockConnect = () => {
    if (connected) return;
    setConnected(true);
    addEvent("WATCH", "EHM-GE-001 დაკავშირებულია (მოკი)");
  };

  const onLogout = () => {
    setUser(null);
    setRoute("login");
    setConnected(false);
    setRisk(8);
    setEvents([]);
  };

  if (!user) {
    if (route === "login")
      return (
        <Auth
          type="login"
          onOK={(u) => {
            setUser(u);
            setRoute("app");
          }}
          toReg={() => setRoute("register")}
          toForgot={() => setRoute("forgot")}
        />
      );
    if (route === "register")
      return (
        <Auth
          type="register"
          onOK={(u) => {
            setUser(u);
            setRoute("app");
          }}
          toLogin={() => setRoute("login")}
        />
      );
    if (route === "forgot") return <Auth type="forgot" onOK={() => setRoute("login")} toLogin={() => setRoute("login")} />;
  }

  return (
    <div className="page">
      <header className="navTop">
        <div className="brand">
          <div className="dot" />
          <span>HAZARD MONITOR 2</span>
        </div>
        <button className="btn ghost" onClick={onLogout}>
          {KA.logout}
        </button>
      </header>

      <main className="wrap">
        {tab === "home" && (
          <section className="hero">
            <div className="heroLeft">
              <Gauge risk={risk} />
              <div className="meta">
                <div className="metric">
                  <span>α trend</span>
                  <b>{(risk / 10).toFixed(1)}°/სთ</b>
                </div>
                <div className="metric">
                  <span>Rain</span>
                  <b>{risk > 60 ? "HEAVY" : risk > 30 ? "LIGHT" : "DRY"}</b>
                </div>
                <div className="metric">
                  <span>Battery</span>
                  <b>{Math.max(20, 100 - Math.round(risk * 0.5))}%</b>
                </div>
              </div>
            </div>
            <div className="grid">
              <div className="card">
                <h3>{KA.bluetooth}</h3>
                <p className="muted">{connected ? KA.connected : KA.disconnected}</p>
                {!connected && (
                  <button className="btn primary" onClick={onMockConnect}>
                    {KA.connect}
                  </button>
                )}
                {connected && <div className="badge live">LIVE</div>}
              </div>
              <div className="card">
                <h3>{KA.status}</h3>
                <p className="muted">აქ გაჩნდება α/წვიმა/ბატარეა და რისკის ცვლილება (რეალურ BLE-ზე).</p>
              </div>
            </div>
          </section>
        )}

        {tab === "alerts" && (
          <section className="panel">
            <h3>{KA.alerts}</h3>
            <Alerts events={events} />
          </section>
        )}

        {tab === "settings" && (
          <section className="panel">
            <h3>{KA.settings}</h3>
            <div className="card">
              <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
                <div>
                  <label className="lbl">Appearance</label>
                  <div className="metric">
                    <span>Theme</span>
                    <b>Dark — Auto</b>
                  </div>
                </div>
                <div>
                  <label className="lbl">Language</label>
                  <div className="metric">
                    <span>UI</span>
                    <b>KA / EN</b>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="navBottom">
        <button className={`tab ${tab === "home" ? "a" : ""}`} onClick={() => setTab("home")}>
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="currentColor" d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
          </svg>
          <span>{KA.home}</span>
        </button>
        <button className={`tab ${tab === "alerts" ? "a" : ""}`} onClick={() => setTab("alerts")}>
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="currentColor" d="M12 22c1.1 0 2-.9 2-2h-4a2 2 0 0 0 2 2m6-6v-5a6 6 0 0 0-5-5.91V4a1 1 0 0 0-2 0v1.09A6 6 0 0 0 6 11v5l-2 2v1h16v-1z" />
          </svg>
          <span>{KA.alerts}</span>
        </button>
        <button className={`tab ${tab === "settings" ? "a" : ""}`} onClick={() => setTab("settings")}>
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M12 8a4 4 0 1 1 0 8a4 4 0 0 1 0-8m8.14 3a6.94 6.94 0 0 1 .06 1l1.72 1.35a.5.5 0 0 1 .11.66l-1.63 2.83a.5.5 0 0 1-.61.22l-2-.8a6.97 6.97 0 0 1-.86.5l-.3 2.1a.5.5 0 0 1-.5.42h-3.26a.5.5 0 0 1-.5-.42l-.3-2.1a6.97 6.97 0 0 1-.86-.5l-2 .8a.5.5 0 0 1-.61-.22l-1.63-2.83a.5.5 0 0 1 .11-.66L3.8 12a6.94 6.94 0 0 1 .06-1L2.14 9.65a.5.5 0 0 1-.11-.66L3.66 6.16a.5.5 0 0 1 .61-.22l2 .8c.27-.19.56-.36.86-.5l.3-2.1A.5.5 0 0 1 8 4h3.26a.5.5 0 0 1 .5.42l.3 2.1c.3.14.59.31.86.5l2-.8a.5.5 0 0 1 .61.22l1.63 2.83a.5.5 0 0 1-.11.66z"
            />
          </svg>
          <span>{KA.settings}</span>
        </button>
      </footer>
    </div>
  );
}

/* --- pieces --- */
function Gauge({ risk }: { risk: number }) {
  const band = risk < 25 ? "ok" : risk < 50 ? "watch" : risk < 75 ? "warn" : "danger";
  const label = band === "ok" ? "OK" : band === "watch" ? "WATCH" : band === "warn" ? "WARN" : "DANGER";
  const pct = Math.max(0, Math.min(100, risk));
  const sweep = (pct / 100) * 280;
  const color = band === "ok" ? "#00E5A0" : band === "watch" ? "#33A1FD" : band === "warn" ? "#FFB020" : "#FF5D5D";
  return (
    <div className="gaugeWrap">
      <svg viewBox="0 0 200 120" className="gsvg">
        <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="#1E293B" strokeWidth="18" strokeLinecap="round" />
        <path
          d="M20 100 A80 80 0 0 1 180 100"
          fill="none"
          stroke={color}
          strokeWidth="18"
          strokeLinecap="round"
          strokeDasharray="280"
          strokeDashoffset={`${280 - sweep}`}
        />
      </svg>
      <div className="center">
        <div className="riskNum">{risk}</div>
        <div className={`band ${band}`}>{label}</div>
      </div>
    </div>
  );
}

function Alerts({ events }: { events: Evt[] }) {
  if (events.length === 0) return <div className="empty">არ არის მოვლენები</div>;
  return (
    <div className="alist">
      {events.map((e) => (
        <div className={`alert ${e.band.toLowerCase()}`} key={e.id}>
          <div className="aTop">
            <span className="pill">{e.band}</span>
            <span className="time">{e.ts.toLocaleTimeString()}</span>
          </div>
          <div className="aText">{e.text}</div>
        </div>
      ))}
    </div>
  );
}

function Auth({
  type,
  onOK,
  toReg,
  toForgot,
  toLogin,
}: {
  type: "login" | "register" | "forgot";
  onOK: (u?: any) => void;
  toReg?: () => void;
  toForgot?: () => void;
  toLogin?: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState("");

  const submit = () => {
    if (type === "login") {
      if (!emailOk(email)) return setErr("ელ-ფოსტა არასწორია");
      if (!pwOk(password)) return setErr("პაროლი მინ. 6 სიმბოლო");
      setErr("");
      onOK({ email });
    } else if (type === "register") {
      if (!nameOk(name)) return setErr("შეიყვანეთ ვალიდური სახელი");
      if (!emailOk(email)) return setErr("ელ-ფოსტა არასწორია");
      if (!pwOk(password)) return setErr("პაროლი მინ. 6 სიმბოლო");
      setErr("");
      onOK({ name, email });
    } else {
      if (!emailOk(email)) return setErr("ელ-ფოსტა არასწორია");
      setErr("");
      alert("ბმული გაგზავნილია (დემო)");
      onOK();
    }
  };

  return (
    <div className="authPage">
      <div className="stars" />
      <div className="panelA">
        <div className="logo">HM2</div>
        <div className="title">{KA.app}</div>
        <div className="muted">ადრეული გაფრთხილების მობილური პლატფორმა</div>
      </div>
      <div className="panelB card">
        <div className="tabs">
          <button className={`t ${type === "login" ? "a" : ""}`} onClick={() => (toLogin ? toLogin() : null)}>
            {KA.login}
          </button>
          <button className={`t ${type === "register" ? "a" : ""}`} onClick={() => (toReg ? toReg() : null)}>
            {KA.register}
          </button>
          <button className={`t ${type === "forgot" ? "a" : ""}`} onClick={() => (toForgot ? toForgot() : null)}>
            {KA.forgot}
          </button>
        </div>
        <div className="form">
          {type === "register" && (
            <label className="lbl">
              <div className="lblc">{KA.fullname}</div>
              <input className="in" value={name} onChange={(e) => setName(e.target.value)} placeholder="მაგ: ანა გიორგაძე" />
            </label>
          )}
          {(type === "login" || type === "register" || type === "forgot") && (
            <label className="lbl">
              <div className="lblc">{KA.email}</div>
              <input className="in" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" type="email" />
            </label>
          )}
          {(type === "login" || type === "register") && (
            <label className="lbl">
              <div className="lblc">{KA.password}</div>
              <input className="in" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" type="password" />
            </label>
          )}
          {err && <div className="err mt">{err}</div>}
          <button className="btn primary mt" onClick={submit}>
            {type === "login" ? KA.login : type === "register" ? KA.create : "ბმულის გაგზავნა"}
          </button>
        </div>
      </div>
    </div>
  );
}
