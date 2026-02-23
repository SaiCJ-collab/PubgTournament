import { useState, useEffect } from "react";

// ── Set this to your actual registration deadline ──
const REGISTRATION_DEADLINE = new Date("2025-03-15T23:59:59");

const TEAM_CODENAMES = [
  "Iron Wolves","Shadow Vipers","Ghost Reapers","Steel Phantoms","Death Ravens",
  "Dark Hunters","Neon Jackals","Crimson Hawks","Void Stalkers","Blood Eagles",
  "Storm Foxes","Cold Cobras","Silent Tigers","Wild Bisons","Frost Bears",
  "Blaze Panthers","Night Falcons","Sand Sharks","Thunder Lynx","Red Dingoes",
];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Smartly split N players into squads of 4, using squads of 3 for remainder
function smartBuildTeams(playerNames) {
  const shuffled = shuffle(playerNames);
  const n = shuffled.length;
  if (n < 3) return [];

  // Find max squads-of-4 such that remainder is divisible by 3
  let best = null;
  for (let a = Math.floor(n / 4); a >= 0; a--) {
    const rem = n - 4 * a;
    if (rem % 3 === 0) { best = { fours: a, threes: rem / 3 }; break; }
  }
  if (!best) best = { fours: 0, threes: Math.floor(n / 3) };

  const squads = [];
  let idx = 0;
  let nameIdx = 0;

  for (let i = 0; i < best.fours; i++) {
    squads.push({ id: squads.length + 1, name: TEAM_CODENAMES[nameIdx++ % TEAM_CODENAMES.length], players: shuffled.slice(idx, idx + 4), kills: 0, points: 0, status: "registered" });
    idx += 4;
  }
  for (let i = 0; i < best.threes; i++) {
    squads.push({ id: squads.length + 1, name: TEAM_CODENAMES[nameIdx++ % TEAM_CODENAMES.length], players: shuffled.slice(idx, idx + 3), kills: 0, points: 0, status: "registered" });
    idx += 3;
  }
  return squads;
}

function getTeamPreview(n) {
  if (n < 3) return null;
  let best = null;
  for (let a = Math.floor(n / 4); a >= 0; a--) {
    const rem = n - 4 * a;
    if (rem % 3 === 0) { best = { fours: a, threes: rem / 3 }; break; }
  }
  if (!best) best = { fours: 0, threes: Math.floor(n / 3) };
  return best;
}

const samplePlayers = [
  { id: 1, username: "ArclightX", pubgId: "ArclightX#4521", registeredAt: "2025-03-01" },
  { id: 2, username: "NightWolf99", pubgId: "NightWolf99#1337", registeredAt: "2025-03-02" },
  { id: 3, username: "ShadowByte", pubgId: "ShadowByte#8820", registeredAt: "2025-03-02" },
  { id: 4, username: "DarkPulse", pubgId: "DarkPulse#3310", registeredAt: "2025-03-03" },
  { id: 5, username: "VenomStrike", pubgId: "VenomStrike#7744", registeredAt: "2025-03-03" },
  { id: 6, username: "IronGhost", pubgId: "IronGhost#9901", registeredAt: "2025-03-04" },
  { id: 7, username: "BlitzKrieg", pubgId: "BlitzKrieg#2255", registeredAt: "2025-03-04" },
  { id: 8, username: "ColdBlood", pubgId: "ColdBlood#6612", registeredAt: "2025-03-05" },
  { id: 9, username: "GhostRecon", pubgId: "GhostRecon#0099", registeredAt: "2025-03-05" },
  { id: 10, username: "SilentKill", pubgId: "SilentKill#5533", registeredAt: "2025-03-06" },
  { id: 11, username: "RavenClaw", pubgId: "RavenClaw#4477", registeredAt: "2025-03-07" },
  { id: 12, username: "ViperFang", pubgId: "ViperFang#3388", registeredAt: "2025-03-08" },
  { id: 13, username: "HunterX", pubgId: "HunterX#1122", registeredAt: "2025-03-08" },
];

const liveMatches = [
  { id: 1, map: "Erangel", phase: "Zone 5", alive: 12, time: "32:14", status: "LIVE" },
  { id: 2, map: "Miramar", phase: "Ended", alive: 0, time: "45:22", status: "ENDED" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("players");
  const [players, setPlayers] = useState(samplePlayers);
  const [teams, setTeams] = useState([]);
  const [teamsGenerated, setTeamsGenerated] = useState(false);
  const [showRegModal, setShowRegModal] = useState(false);
  const [regForm, setRegForm] = useState({ username: "", pubgId: "" });
  const [regSuccess, setRegSuccess] = useState(false);
  const [regError, setRegError] = useState("");
  const [timeLeft, setTimeLeft] = useState("");
  const [regOpen, setRegOpen] = useState(true);
  const [showConfirmGen, setShowConfirmGen] = useState(false);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const diff = REGISTRATION_DEADLINE - now;
      if (diff <= 0) {
        setRegOpen(false);
        setTimeLeft("CLOSED");
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${d}d ${h}h ${m}m ${s}s`);
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  const handleRegSubmit = () => {
    const uname = regForm.username.trim();
    if (!uname) return;
    if (players.find(p => p.username.toLowerCase() === uname.toLowerCase())) {
      setRegError("This username is already registered.");
      return;
    }
    const newPlayer = {
      id: players.length + 1,
      username: uname,
      pubgId: regForm.pubgId.trim() || uname,
      registeredAt: new Date().toISOString().slice(0, 10),
    };
    setPlayers(prev => [...prev, newPlayer]);
    setRegSuccess(true);
    setRegError("");
    setTimeout(() => {
      setShowRegModal(false);
      setRegSuccess(false);
      setRegForm({ username: "", pubgId: "" });
    }, 2200);
  };

  const handleGenerateTeams = () => {
    const generated = smartBuildTeams(players.map(p => p.username));
    setTeams(generated);
    setTeamsGenerated(true);
    setShowConfirmGen(false);
    setActiveTab("teams");
  };

  const preview = getTeamPreview(players.length);

  const tabs = [
    { key: "players", label: "PLAYERS", count: players.length },
    { key: "teams", label: "TEAMS", count: teamsGenerated ? teams.length : null },
    { key: "leaderboard", label: "LEADERBOARD", count: null },
    { key: "live", label: "LIVE", count: null },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#060A0F", fontFamily: "'Rajdhani', sans-serif", color: "#E8DCC8", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&family=Orbitron:wght@400;700;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:#0a0f14}::-webkit-scrollbar-thumb{background:#C8A84B}
        .tab-btn{background:none;border:none;cursor:pointer;font-family:'Orbitron',monospace;font-size:11px;letter-spacing:3px;padding:12px 18px;color:#5a6470;transition:all .3s;text-transform:uppercase;position:relative;white-space:nowrap}
        .tab-btn.active{color:#C8A84B}.tab-btn.active::after{content:'';position:absolute;bottom:0;left:0;right:0;height:2px;background:#C8A84B}.tab-btn:hover{color:#E8DCC8}
        .pulse{animation:pulse 2s infinite}@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
        .slide-in{animation:slideIn .35s ease}@keyframes slideIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        .reg-btn{background:linear-gradient(135deg,#C8A84B,#a8883b);border:none;color:#060A0F;font-family:'Orbitron',monospace;font-size:11px;letter-spacing:2px;padding:11px 22px;cursor:pointer;font-weight:700;clip-path:polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%);transition:all .3s}
        .reg-btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 8px 25px rgba(200,168,75,.4)}.reg-btn:disabled{background:#2a3a4a;color:#4a5a6a;cursor:not-allowed;clip-path:none}
        .outline-btn{background:transparent;border:1px solid #C8A84B;color:#C8A84B;font-family:'Orbitron',monospace;font-size:10px;letter-spacing:2px;padding:9px 18px;cursor:pointer;transition:all .3s}.outline-btn:hover{background:#C8A84B22}
        .danger-btn{background:transparent;border:1px solid #f87171;color:#f87171;font-family:'Orbitron',monospace;font-size:10px;letter-spacing:2px;padding:9px 18px;cursor:pointer;transition:all .3s}.danger-btn:hover{background:#f8717122}
        .close-btn{background:none;border:1px solid #2a3a4a;color:#7a9ab0;cursor:pointer;padding:6px 12px;font-family:'Orbitron',monospace;font-size:10px;transition:all .3s}.close-btn:hover{border-color:#C8A84B;color:#C8A84B}
        .input-field{background:#0d1520;border:1px solid #1e2d3d;color:#E8DCC8;font-family:'Rajdhani',sans-serif;font-size:15px;padding:10px 14px;width:100%;outline:none;transition:border-color .3s}.input-field:focus{border-color:#C8A84B}
        .modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;z-index:100;backdrop-filter:blur(4px)}
        .modal{background:#0d1520;border:1px solid #C8A84B55;padding:30px;width:440px;max-width:95vw;position:relative}.modal::before{content:'';position:absolute;top:-1px;left:20px;right:20px;height:2px;background:linear-gradient(90deg,transparent,#C8A84B,transparent)}
        .confirm-modal{background:#0d1520;border:1px solid #f87171;padding:28px;width:380px;max-width:95vw}
        .player-row{display:grid;grid-template-columns:52px 1fr 1fr 110px;align-items:center;padding:11px 18px;border-bottom:1px solid #0d1520;transition:background .2s;cursor:default}.player-row:hover{background:#0d1a25}
        .team-card{background:linear-gradient(135deg,#0d1520,#111d2b);border:1px solid #1e2d3d;padding:20px;transition:border-color .3s}.team-card:hover{border-color:#C8A84B55}
        .badge-4{background:#0d2a10;border:1px solid #166534;color:#86efac;font-size:10px;padding:3px 9px;font-family:'Orbitron',monospace;letter-spacing:1px}
        .badge-3{background:#1a2540;border:1px solid #1e3a8a;color:#93c5fd;font-size:10px;padding:3px 9px;font-family:'Orbitron',monospace;letter-spacing:1px}
        .notice-bar{background:linear-gradient(90deg,#0d1a10,#0d1520);border:1px solid #C8A84B22;padding:14px 18px;margin-bottom:22px;display:flex;align-items:center;gap:12px}
        .error-text{color:#f87171;font-size:11px;margin-top:5px;font-family:'Orbitron',monospace}
        .empty-state{text-align:center;padding:70px 20px;color:#3a4a5a}
        .live-dot{width:8px;height:8px;border-radius:50%;background:#ff3333;display:inline-block;margin-right:6px}
        .hex-tag{clip-path:polygon(6px 0%,100% 0%,calc(100% - 6px) 100%,0% 100%);background:#C8A84B22;border:1px solid #C8A84B44;padding:2px 10px;font-size:10px;color:#C8A84B;font-family:'Orbitron',monospace;letter-spacing:1px}
        .rank-1{color:#FFD700}.rank-2{color:#C0C0C0}.rank-3{color:#CD7F32}
        .glow-gold{box-shadow:0 0 20px rgba(200,168,75,.3)}
      `}</style>

      {/* ── HEADER ── */}
      <div style={{ background: "linear-gradient(180deg,#0a1520 0%,#060A0F 100%)", borderBottom: "1px solid #1e2d3d", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 20px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "15px 0", flexWrap: "wrap", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
              <div style={{ width: 38, height: 38, background: "linear-gradient(135deg,#C8A84B,#8a6830)", clipPath: "polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🎯</div>
              <div>
                <div style={{ fontFamily: "'Orbitron',monospace", fontSize: 17, fontWeight: 900, color: "#C8A84B", letterSpacing: 4 }}>BATTLEGROUND</div>
                <div style={{ fontSize: 10, color: "#5a7080", letterSpacing: 3, fontFamily: "'Orbitron',monospace" }}>PUBG TOURNAMENT 2025</div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 9, color: "#5a7080", fontFamily: "'Orbitron',monospace", letterSpacing: 2 }}>{regOpen ? "REG CLOSES IN" : "REGISTRATION"}</div>
                <div style={{ fontFamily: "'Orbitron',monospace", fontSize: 13, color: regOpen ? "#C8A84B" : "#f87171", fontWeight: 700 }} className={regOpen ? "pulse" : ""}>{timeLeft}</div>
              </div>
              {players.length >= 3 && (
                <button className="outline-btn" onClick={() => setShowConfirmGen(true)}>⚡ PICK TEAMS</button>
              )}
              <button className="reg-btn" disabled={!regOpen} onClick={() => setShowRegModal(true)}>
                {regOpen ? "JOIN TOURNAMENT" : "REG CLOSED"}
              </button>
            </div>
          </div>
          <div style={{ display: "flex", borderTop: "1px solid #1e2d3d", overflowX: "auto" }}>
            {tabs.map(t => (
              <button key={t.key} className={`tab-btn ${activeTab === t.key ? "active" : ""}`} onClick={() => setActiveTab(t.key)}>
                {t.label}
                {t.count !== null && <span style={{ marginLeft: 6, fontSize: 9, color: "#C8A84B", fontFamily: "'Orbitron',monospace" }}>{t.count}</span>}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 20px" }}>

        {/* ── PLAYERS ── */}
        {activeTab === "players" && (
          <div className="slide-in">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20 }}>
              <div>
                <div style={{ fontFamily: "'Orbitron',monospace", fontSize: 20, fontWeight: 900, letterSpacing: 4, color: "#C8A84B" }}>REGISTERED PLAYERS</div>
                <div style={{ fontSize: 12, color: "#5a7080", marginTop: 4 }}>Individual sign-ups · Teams randomly assigned after deadline</div>
              </div>
              <div style={{ fontFamily: "'Orbitron',monospace", fontSize: 32, fontWeight: 900, color: "#C8A84B" }}>{players.length}</div>
            </div>

            <div className="notice-bar">
              <div style={{ fontSize: 22 }}>📋</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700 }}>
                  {preview
                    ? `${players.length} players → ${preview.fours > 0 ? `${preview.fours} squad${preview.fours > 1 ? "s" : ""} of 4` : ""}${preview.fours > 0 && preview.threes > 0 ? " + " : ""}${preview.threes > 0 ? `${preview.threes} squad${preview.threes > 1 ? "s" : ""} of 3` : ""}`
                    : `${players.length} player${players.length !== 1 ? "s" : ""} registered — need at least 3 to form a team`}
                </div>
                <div style={{ fontSize: 11, color: "#7a9ab0", marginTop: 3 }}>
                  Deadline: {REGISTRATION_DEADLINE.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} · Teams auto-picked randomly after close.
                </div>
              </div>
              {players.length >= 3 && (
                <button className="outline-btn" style={{ whiteSpace: "nowrap", fontSize: 10 }} onClick={() => setShowConfirmGen(true)}>PREVIEW TEAMS</button>
              )}
            </div>

            <div style={{ background: "linear-gradient(135deg,#0d1520,#111d2b)", border: "1px solid #1e2d3d" }}>
              <div style={{ display: "grid", gridTemplateColumns: "52px 1fr 1fr 110px", padding: "10px 18px", borderBottom: "1px solid #1e2d3d", fontSize: 10, color: "#4a6070", fontFamily: "'Orbitron',monospace", letterSpacing: 2 }}>
                <span>#</span><span>USERNAME</span><span>PUBG ID</span><span>DATE</span>
              </div>
              {players.map((p, i) => (
                <div key={p.id} className="player-row">
                  <div style={{ fontFamily: "'Orbitron',monospace", fontSize: 12, color: "#4a6070" }}>#{i + 1}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 30, height: 30, borderRadius: "50%", background: `hsl(${(p.username.charCodeAt(0) * 37) % 360},35%,22%)`, border: `1px solid hsl(${(p.username.charCodeAt(0) * 37) % 360},35%,35%)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#C8A84B", flexShrink: 0 }}>
                      {p.username[0].toUpperCase()}
                    </div>
                    <span style={{ fontWeight: 600, fontSize: 15 }}>{p.username}</span>
                  </div>
                  <div style={{ fontSize: 12, color: "#7a9ab0" }}>{p.pubgId}</div>
                  <div style={{ fontSize: 11, color: "#4a6070", fontFamily: "'Orbitron',monospace" }}>{p.registeredAt}</div>
                </div>
              ))}
              {players.length === 0 && (
                <div className="empty-state">
                  <div style={{ fontSize: 48, marginBottom: 12 }}>🪂</div>
                  <div style={{ fontFamily: "'Orbitron',monospace", fontSize: 13, letterSpacing: 3 }}>NO PLAYERS YET</div>
                  <div style={{ fontSize: 13, marginTop: 8 }}>Be the first to register!</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── TEAMS ── */}
        {activeTab === "teams" && (
          <div className="slide-in">
            {!teamsGenerated ? (
              <div className="empty-state">
                <div style={{ fontSize: 52, marginBottom: 16 }}>⏳</div>
                <div style={{ fontFamily: "'Orbitron',monospace", fontSize: 16, letterSpacing: 3, color: "#C8A84B" }}>TEAMS NOT YET ASSIGNED</div>
                <div style={{ fontSize: 13, color: "#5a7080", marginTop: 10, maxWidth: 380, margin: "10px auto 0", lineHeight: 1.7 }}>
                  All {players.length} registered players will be randomly shuffled into squads of 4 (and 3 where needed) after registration closes.
                </div>
                {players.length >= 3
                  ? <button className="outline-btn" style={{ marginTop: 28 }} onClick={() => setShowConfirmGen(true)}>⚡ GENERATE TEAMS NOW</button>
                  : <div style={{ marginTop: 20, color: "#f87171", fontSize: 11, fontFamily: "'Orbitron',monospace" }}>NEED AT LEAST 3 PLAYERS</div>}
              </div>
            ) : (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 8, flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <div style={{ fontFamily: "'Orbitron',monospace", fontSize: 20, fontWeight: 900, letterSpacing: 4, color: "#C8A84B" }}>AUTO-PICKED TEAMS</div>
                    <div style={{ fontSize: 12, color: "#5a7080", marginTop: 4 }}>
                      {teams.length} squads from {players.length} players ·&nbsp;
                      {teams.filter(t => t.players.length === 4).length > 0 && `${teams.filter(t => t.players.length === 4).length}×4`}
                      {teams.filter(t => t.players.length === 4).length > 0 && teams.filter(t => t.players.length === 3).length > 0 && "  "}
                      {teams.filter(t => t.players.length === 3).length > 0 && `${teams.filter(t => t.players.length === 3).length}×3`}
                    </div>
                  </div>
                  <button className="danger-btn" onClick={() => { const g = smartBuildTeams(players.map(p => p.username)); setTeams(g); }}>🔀 RE-SHUFFLE</button>
                </div>
                <div className="notice-bar">
                  <div>🎲</div>
                  <div style={{ fontSize: 12, color: "#7a9ab0" }}>Players were randomly distributed. Squads of 3 fill any remainder that can't form a complete squad of 4. Re-shuffle for a new random draw.</div>
                </div>
                <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fill, minmax(255px,1fr))" }}>
                  {teams.map((team) => (
                    <div key={team.id} className="team-card">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 12 }}>
                        <div>
                          <div style={{ fontSize: 10, color: "#4a6070", fontFamily: "'Orbitron',monospace", letterSpacing: 2 }}>SQUAD {team.id.toString().padStart(3, "0")}</div>
                          <div style={{ fontWeight: 700, fontSize: 16, marginTop: 4, color: "#E8DCC8" }}>{team.name}</div>
                        </div>
                        <span className={team.players.length === 4 ? "badge-4" : "badge-3"}>
                          {team.players.length} MAN
                        </span>
                      </div>
                      <div style={{ borderTop: "1px solid #1e2d3d", paddingTop: 12 }}>
                        {team.players.map((p, j) => (
                          <div key={j} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                            <div style={{ width: 28, height: 28, borderRadius: "50%", background: `hsl(${(p.charCodeAt(0) * 37) % 360},35%,22%)`, border: `1px solid hsl(${(p.charCodeAt(0) * 37) % 360},35%,35%)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#C8A84B", flexShrink: 0 }}>
                              {p[0].toUpperCase()}
                            </div>
                            <span style={{ fontSize: 14, fontWeight: j === 0 ? 700 : 500, color: j === 0 ? "#C8A84B" : "#E8DCC8", flex: 1 }}>{p}</span>
                            {j === 0 && <span style={{ fontSize: 9, color: "#C8A84B66", fontFamily: "'Orbitron',monospace" }}>CPT</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* ── LEADERBOARD ── */}
        {activeTab === "leaderboard" && (
          <div className="slide-in">
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <div style={{ fontFamily: "'Orbitron',monospace", fontSize: 20, fontWeight: 900, letterSpacing: 4, color: "#C8A84B" }}>LEADERBOARD</div>
              <div className="hex-tag">LIVE</div>
            </div>
            {!teamsGenerated || teams.length === 0 ? (
              <div className="empty-state">
                <div style={{ fontSize: 48, marginBottom: 14 }}>🏆</div>
                <div style={{ fontFamily: "'Orbitron',monospace", fontSize: 14, letterSpacing: 2 }}>AWAITING TOURNAMENT START</div>
                <div style={{ fontSize: 13, color: "#5a7080", marginTop: 8 }}>Leaderboard populates once teams are assigned and matches begin.</div>
              </div>
            ) : (
              <div style={{ background: "linear-gradient(135deg,#0d1520,#111d2b)", border: "1px solid #1e2d3d" }}>
                <div style={{ display: "grid", gridTemplateColumns: "60px 1fr 90px 90px 110px", padding: "10px 20px", borderBottom: "1px solid #1e2d3d", fontSize: 10, color: "#4a6070", fontFamily: "'Orbitron',monospace", letterSpacing: 2 }}>
                  <span>RANK</span><span>TEAM</span><span style={{textAlign:"center"}}>KILLS</span><span style={{textAlign:"center"}}>SIZE</span><span style={{textAlign:"center"}}>POINTS</span>
                </div>
                {[...teams].sort((a, b) => b.points - a.points).map((team, i) => (
                  <div key={team.id} style={{ display: "grid", gridTemplateColumns: "60px 1fr 90px 90px 110px", padding: "14px 20px", borderBottom: "1px solid #0d1520", alignItems: "center", transition: "background .2s" }}
                    onMouseEnter={e => e.currentTarget.style.background = "#0d1a25"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <div style={{ fontFamily: "'Orbitron',monospace", fontWeight: 900, fontSize: i < 3 ? 22 : 14 }} className={["rank-1","rank-2","rank-3"][i] || ""}>{i < 3 ? ["🥇","🥈","🥉"][i] : `#${i+1}`}</div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{team.name}</div>
                      <div style={{ fontSize: 11, color: "#4a6070", marginTop: 2 }}>{team.players.join(" · ")}</div>
                    </div>
                    <div style={{ textAlign: "center", fontFamily: "'Orbitron',monospace", color: "#e8a040" }}>{team.kills}</div>
                    <div style={{ textAlign: "center" }}><span className={team.players.length === 4 ? "badge-4" : "badge-3"}>{team.players.length}v{team.players.length}</span></div>
                    <div style={{ textAlign: "center", fontFamily: "'Orbitron',monospace", fontSize: 20, fontWeight: 900, color: "#C8A84B" }}>{team.points}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── LIVE ── */}
        {activeTab === "live" && (
          <div className="slide-in">
            <div style={{ fontFamily: "'Orbitron',monospace", fontSize: 20, fontWeight: 900, letterSpacing: 4, color: "#C8A84B", marginBottom: 20 }}>LIVE MATCHES</div>
            <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fill,minmax(290px,1fr))", marginBottom: 32 }}>
              {liveMatches.map(match => (
                <div key={match.id} style={{ background: "linear-gradient(135deg,#0d1520,#111d2b)", border: `1px solid ${match.status === "LIVE" ? "#C8A84B55" : "#1e2d3d"}`, padding: 22, position: "relative", overflow: "hidden" }}>
                  {match.status === "LIVE" && <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "linear-gradient(90deg,transparent,#C8A84B,transparent)" }} />}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                    <div style={{ fontFamily: "'Orbitron',monospace", fontSize: 16, fontWeight: 900, letterSpacing: 2 }}>{match.map}</div>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      {match.status === "LIVE" && <span className="live-dot pulse" />}
                      <span style={{ fontFamily: "'Orbitron',monospace", fontSize: 10, color: match.status === "LIVE" ? "#ff4444" : "#4a6070", letterSpacing: 2 }}>{match.status}</span>
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, textAlign: "center" }}>
                    {[["ALIVE", match.alive, match.status === "LIVE" ? "#C8A84B" : "#3a4a5a", 22], ["PHASE", match.phase, "#7a9ab0", 14], ["TIME", match.time, "#E8DCC8", 16]].map(([label, val, col, fs]) => (
                      <div key={label} style={{ background: "#060A0F", padding: 10, borderRadius: 2 }}>
                        <div style={{ fontSize: fs, fontFamily: "'Orbitron',monospace", fontWeight: 700, color: col }}>{val}</div>
                        <div style={{ fontSize: 9, color: "#4a6070", marginTop: 4, letterSpacing: 1 }}>{label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ padding: 24, background: "#0d1520", border: "1px solid #1e2d3d", textAlign: "center" }}>
              <div style={{ fontSize: 10, color: "#4a6070", fontFamily: "'Orbitron',monospace", letterSpacing: 3 }}>NEXT MATCH</div>
              <div style={{ fontSize: 26, fontFamily: "'Orbitron',monospace", fontWeight: 900, color: "#C8A84B", marginTop: 8 }}>GRAND FINAL</div>
              <div style={{ fontSize: 13, color: "#7a9ab0", marginTop: 8 }}>Top 2 Squads — Erangel</div>
              <div style={{ marginTop: 14, display: "inline-block", padding: "8px 22px", border: "1px solid #C8A84B33", fontSize: 11, fontFamily: "'Orbitron',monospace", color: "#C8A84B", letterSpacing: 2 }}>MARCH 20, 2025 — 18:00 UTC</div>
            </div>
          </div>
        )}
      </div>

      {/* ── REGISTRATION MODAL ── */}
      {showRegModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowRegModal(false)}>
          <div className="modal slide-in">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
              <div>
                <div style={{ fontFamily: "'Orbitron',monospace", fontSize: 15, fontWeight: 900, letterSpacing: 3, color: "#C8A84B" }}>JOIN TOURNAMENT</div>
                <div style={{ fontSize: 11, color: "#4a6070", marginTop: 4 }}>Register solo · Team auto-assigned at deadline</div>
              </div>
              <button className="close-btn" onClick={() => { setShowRegModal(false); setRegError(""); }}>✕</button>
            </div>

            {regSuccess ? (
              <div style={{ textAlign: "center", padding: "36px 0" }}>
                <div style={{ fontSize: 52 }}>🎯</div>
                <div style={{ fontFamily: "'Orbitron',monospace", fontSize: 15, color: "#4ade80", marginTop: 16, letterSpacing: 3 }}>YOU'RE IN!</div>
                <div style={{ fontSize: 13, color: "#7a9ab0", marginTop: 8 }}>Your team will be randomly assigned after the deadline.</div>
              </div>
            ) : (
              <>
                <div style={{ background: "#0a1018", border: "1px solid #1e2d3d", padding: "12px 16px", marginBottom: 20, display: "flex", gap: 10, alignItems: "start" }}>
                  <div style={{ fontSize: 18, flexShrink: 0 }}>ℹ️</div>
                  <div style={{ fontSize: 12, color: "#7a9ab0", lineHeight: 1.7 }}>
                    You're signing up as a <strong style={{ color: "#C8A84B" }}>solo player</strong>. After the deadline, all players are randomly shuffled into squads of 4 — or 3 if the total doesn't divide evenly.
                  </div>
                </div>
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 10, color: "#4a6070", fontFamily: "'Orbitron',monospace", letterSpacing: 2, marginBottom: 7 }}>PUBG USERNAME *</div>
                  <input className="input-field" placeholder="Your in-game name" value={regForm.username}
                    onChange={e => { setRegForm({ ...regForm, username: e.target.value }); setRegError(""); }} />
                  {regError && <div className="error-text">⚠ {regError}</div>}
                </div>
                <div style={{ marginBottom: 22 }}>
                  <div style={{ fontSize: 10, color: "#4a6070", fontFamily: "'Orbitron',monospace", letterSpacing: 2, marginBottom: 7 }}>PUBG ID <span style={{ color: "#3a4a5a", letterSpacing: 0 }}>(optional)</span></div>
                  <input className="input-field" placeholder="e.g. ArclightX#1234" value={regForm.pubgId}
                    onChange={e => setRegForm({ ...regForm, pubgId: e.target.value })} />
                </div>
                <div style={{ marginBottom: 16, fontSize: 11, color: "#4a6070" }}>
                  Deadline: <span style={{ color: "#C8A84B" }}>{REGISTRATION_DEADLINE.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span> · {players.length} already registered
                </div>
                <button className="reg-btn" style={{ width: "100%", clipPath: "none" }} onClick={handleRegSubmit} disabled={!regForm.username.trim()}>
                  REGISTER NOW
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* ── CONFIRM TEAM GENERATION ── */}
      {showConfirmGen && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowConfirmGen(false)}>
          <div className="confirm-modal slide-in">
            <div style={{ fontFamily: "'Orbitron',monospace", fontSize: 13, fontWeight: 900, color: "#f87171", letterSpacing: 3, marginBottom: 14 }}>⚡ GENERATE TEAMS</div>
            <div style={{ fontSize: 13, color: "#7a9ab0", lineHeight: 1.8, marginBottom: 20 }}>
              Randomly assign all <strong style={{ color: "#E8DCC8" }}>{players.length} players</strong> into squads.
              <br />
              {preview && (
                <span style={{ color: "#C8A84B" }}>
                  Result: {preview.fours > 0 ? `${preview.fours} squad${preview.fours !== 1 ? "s" : ""} of 4` : ""}
                  {preview.fours > 0 && preview.threes > 0 ? " + " : ""}
                  {preview.threes > 0 ? `${preview.threes} squad${preview.threes !== 1 ? "s" : ""} of 3` : ""}
                </span>
              )}
              {teamsGenerated && <><br /><span style={{ color: "#f87171", fontSize: 12 }}>This will overwrite the current draw.</span></>}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="reg-btn" style={{ flex: 1, clipPath: "none" }} onClick={handleGenerateTeams}>CONFIRM</button>
              <button className="close-btn" style={{ flex: 1 }} onClick={() => setShowConfirmGen(false)}>CANCEL</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
