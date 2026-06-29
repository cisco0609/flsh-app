import { useState, useEffect } from "react";

// ── FLSH — Content OS. Two flows: BUILD and ARC. Nothing else. ──

const GOLD = "#F5C842";
const EMERALD = "#10B981";
const RED = "#EF4444";
const BG = "#0A0A0A";
const SURFACE = "#111111";
const SURFACE2 = "#1A1A1A";
const BORDER = "#222222";
const TEXT = "#F0F0F0";
const MUTED = "#666666";

// Cinematic is the SIGNATURE on everything — not a pillar. These are the topics.
const PILLARS = [
  { id: "work", label: "The Work", desc: "Running, gym, boxing — the comeback engine (story → loyalty)", color: GOLD },
  { id: "eye", label: "The Eye", desc: "Drone, fit checks, gear, how-I-shot-it — the visual flex (reach)", color: EMERALD },
  { id: "life", label: "The Life", desc: "Daily vlog, behind the scenes, the human (retention)", color: "#A78BFA" },
];

const POST_DAYS = ["Tue", "Thu", "Fri", "Sat"];

const PROFILE = `You are FLSH — creative director for Francisco (@franciscoinmotion), fitness creator and boxer (1-0, comeback mode). Gear: iPhone 16 Pro Max (Apple LOG/ProRes), DJI Neo drone, DJI Mic. Edits in DaVinci Resolve. SIGNATURE on everything: cinematic, commercial-movie grade — warm gold highlights, teal shadows, cinematic contrast. That look is on every single post, it's the brand. Three content pillars (the topics under that signature): The Work (running/gym/boxing — the comeback, drives story+loyalty), The Eye (drone/fit checks/gear/how-I-shot-it — drives reach+saves), The Life (daily vlog/behind the scenes/the human — drives retention). Works overnight Sun-Thu (leaves 8-10PM, back 1-3AM) — free time is mornings/early afternoon, Fri/Sat more open. IG 4,172 / TikTok 330. Goal: content full-time. Be direct, specific, never corporate. Short and sweet beats long and soft.`;

// Safe across both the deployed app (process.env exists) and previews (it doesn't)
const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

async function callClaude(system, user, maxTokens = 1600) {
  const key = API_KEY;
  if (!key) return "⚠ Add REACT_APP_ANTHROPIC_API_KEY to your .env to turn the AI on.";
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: maxTokens, system, messages: [{ role: "user", content: user }] }),
    });
    const d = await r.json();
    if (d.error) return "API Error: " + d.error.message;
    return d.content?.[0]?.text || "No response.";
  } catch (e) { return "Network error: " + e.message; }
}

function useStorage(key, initial) {
  const [val, setVal] = useState(() => {
    try { const x = localStorage.getItem("flsh_v2_" + key); return x ? JSON.parse(x) : initial; }
    catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem("flsh_v2_" + key, JSON.stringify(val)); } catch {} }, [key, val]);
  return [val, setVal];
}

const s = {
  app: { background: BG, minHeight: "100vh", color: TEXT, fontFamily: "-apple-system, BlinkMacSystemFont, 'Inter', sans-serif" },
  wrap: { maxWidth: 640, margin: "0 auto", padding: "0 16px 64px" },
  header: { position: "sticky", top: 0, zIndex: 50, background: BG + "EE", backdropFilter: "blur(8px)", borderBottom: "1px solid " + BORDER, padding: "16px 0 0" },
  logo: { fontSize: 24, fontWeight: 900, letterSpacing: -0.5, paddingLeft: 16 },
  tabs: { display: "flex", gap: 4, padding: "14px 16px 0" },
  tab: (a) => ({ flex: 1, background: "transparent", border: "none", borderBottom: a ? "2px solid " + GOLD : "2px solid transparent", color: a ? GOLD : MUTED, fontSize: 14, fontWeight: 800, letterSpacing: 1, padding: "10px 0 12px", cursor: "pointer", textTransform: "uppercase" }),
  card: { background: SURFACE, border: "1px solid " + BORDER, borderRadius: 14, padding: 20, marginBottom: 16 },
  label: { fontSize: 11, color: MUTED, textTransform: "uppercase", letterSpacing: 1.4, marginBottom: 8, display: "block", fontWeight: 700 },
  textarea: { width: "100%", background: SURFACE2, border: "1px solid " + BORDER, borderRadius: 10, padding: "13px 15px", color: TEXT, fontSize: 15, outline: "none", resize: "vertical", minHeight: 96, boxSizing: "border-box", fontFamily: "inherit", lineHeight: 1.5 },
  input: { width: "100%", background: SURFACE2, border: "1px solid " + BORDER, borderRadius: 10, padding: "13px 15px", color: TEXT, fontSize: 15, outline: "none", boxSizing: "border-box" },
  btn: (c) => ({ background: c || GOLD, color: (c || GOLD) === GOLD ? "#000" : "#fff", border: "none", borderRadius: 10, padding: "14px 22px", fontWeight: 800, fontSize: 15, cursor: "pointer", width: "100%", letterSpacing: 0.3 }),
  ghost: { background: "transparent", color: MUTED, border: "1px solid " + BORDER, borderRadius: 8, padding: "8px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" },
  out: { background: SURFACE2, border: "1px solid " + BORDER, borderRadius: 10, padding: 18, fontSize: 13.5, lineHeight: 1.7, whiteSpace: "pre-wrap", color: "#DDD" },
  pageTitle: { fontSize: 13, fontWeight: 800, color: MUTED, textTransform: "uppercase", letterSpacing: 1.5, margin: "8px 0 16px" },
  loading: { color: EMERALD, fontSize: 13, marginTop: 12, fontWeight: 600 },
  pill: (c, on) => ({ display: "inline-flex", alignItems: "center", gap: 6, background: on ? c + "20" : SURFACE2, border: "1px solid " + (on ? c : BORDER), color: on ? c : MUTED, borderRadius: 99, padding: "7px 14px", fontSize: 13, fontWeight: 700, cursor: "pointer", margin: "0 6px 6px 0" }),
};

function Output({ text }) {
  if (!text) return null;
  return (
    <div style={{ marginTop: 14 }}>
      <div style={s.out}>{text}</div>
      <button style={{ ...s.ghost, marginTop: 10 }} onClick={() => navigator.clipboard.writeText(text)}>Copy</button>
    </div>
  );
}

// ════════════ FLOW 1 — THE BUILD ════════════
const BUILD_STEPS = [
  ["plan", "Plan", "Build a tight day-by-day shoot/edit/post plan. Account for overnight work — free mornings, Fri/Sat open. Short headers, bullets, no fluff. End with the exact post day + time."],
  ["shots", "Shots", "Build a numbered shot list. Each shot: type, lens/focal length, movement, fps, lighting, composition, one note. Include DJI Neo drone moves where they fit. Keep it shootable, not academic."],
  ["script", "Script", "Write: 1) the hook (first 3 sec, visual), 2) beat-by-beat visual outline with timecodes, 3) the full caption, 4) 5 hashtags. No voiceover unless the idea calls for it."],
  ["color", "Color", "Build a DaVinci Resolve color recipe for the signature look (warm gold highlights, teal shadows, cinematic contrast). Node order, exact Lift/Gamma/Gain RGB values, curve points, saturation, LUT suggestion. Apple LOG pipeline."],
];

const EXAMPLE_BUILD = {
  id: "example-comeback",
  idea: "Comeback video. Been gone, this is the return. Alarm → scale → train cut → training montage → stamp. Cinematic, emotional, commercial-movie grade.",
  created: "Example",
  plan: `THE RETURN — 4-DAY BUILD
Tight, built around your overnight shifts. Free mornings, Fri/Sat open.

TUE — SHOOT: BEDROOM + SCALE (morning, ~30 min)
- Alarm hit, getting up, feet to floor — shoot wide + close, 2 takes each
- Scale: extreme close-up on the number, manual focus, lock exposure
- Offload before your shift. Label: BEDROOM_RAW / SCALE_RAW

WED — SHOOT: TRAINING (morning)
- Min 6 usable clips: hands wrapping, bag work (120fps), run, one stillness shot
- Warm gold on skin, teal in shadows — push it where you can on camera
- Offload before shift. Label: TRAINING_RAW

THU — PICKUPS + TRAIN (morning)
- Pull your downtown Orlando drone footage, pick the ONE best frame
- Grab anything missing from Tue/Wed — be honest about the gaps
- Last shoot day. Organize the full folder before work.

FRI — EDIT DAY (all day, off work)
- AM: assembly cut — alarm → scale → train → montage → stamp. Placeholder music. Story first.
- Midday: color grade + sound. Train SFX. Find the track (builds, instrumental, drop on the train cut).
- PM: final cut, watch 3x, export 1080x1920 high bitrate. Write the caption. DO NOT post yet.

POST: SATURDAY 9–11 AM
Peak scroll. Final watch on your phone first — if it still hits, send it. Reply to every comment the first hour.`,
  shots: `SHOT LIST — THE RETURN

01 · ALARM (extreme close-up)
Lens: 5x telephoto · Locked off · 24fps
Light: phone screen only, room dark
Frame: screen fills frame, time visible
Note: record the real alarm. Real sound.

02 · HAND HITS ALARM (close-up)
Lens: 5x · Locked off · 120fps (slow to 40%)
Light: screen glow on hand
Frame: hand enters, dismisses, screen goes black. Cut on black.

03 · SITTING UP (wide, environmental)
Lens: 1x main · phone on floor shooting up · 24fps
Light: one edge of early window light
Frame: you silhouetted, hold 3 sec. Slow is right here.

04 · WALK TO BATHROOM (POV)
Lens: 1x handheld · heavy, half-asleep movement · 24fps
Light: hallway light only — flip bathroom light AFTER you enter, catch the flicker
Frame: feet, floor, carpet-to-tile

05 · FEET ON SCALE (close-up)
Lens: 5x · phone on floor against wall · 120fps
Light: bathroom overhead
Frame: feet step in from top, scale lower third. Shoot 4-5x for clean placement.

06 · THE NUMBER (extreme close-up) ★ most important shot
Lens: 5x · rack focus — start soft, tap sharp · 24fps
Frame: number fills 70%. Own whatever it says. That honesty is what gets shared.

07 · THE LOOK UP (medium)
Lens: 1x · phone taped to mirror · 24fps
Frame: you looking down, then up into the lens. Don't perform it. 6-8 takes, use the real one.

08 · TRAIN (your drone footage) — EDIT, no shoot
Hard cut from 07 on the frame your eyes hit the lens. Train HITS — volume up, layer SFX. 3-4 sec max. The gear shift.

09 · HANDS WRAPPING (close-up)
Lens: 5x · locked off · 120fps
Light: side window light, one side in shadow
Frame: the ritual, knuckle by knuckle. Your "still a fighter" image.

10 · BAG WORK (low angle)
Lens: 1x · phone on floor · 120fps
Frame: shooting up, feet + bag swinging out of focus behind

11 · THE RUN (drone) — DJI Neo
ActiveTrack, 5-10m up, follow 8-12m behind. Side-track for profile. Golden hour.

12 · STILLNESS (wide) — the closer
Lens: 1x · locked · 24fps
Frame: you standing, breathing, looking forward. No flexing. Hold 2 sec longer than comfortable.`,
  script: `SCRIPT — THE RETURN

HOOK (0:00–0:03)
Black. The alarm — glowing digits, dead silence. Your hand slams it. Cut to black on the impact. No text. Let the slam do the work.

BEAT-BY-BEAT
0:00–0:04 · THE ALARM — ECU, real sound, hand hits it, black.
0:04–0:14 · THE WEIGHT — sit up (hold it), heavy walk in, feet on scale, the number. No music or barely-there. The confession.
0:14–0:18 · THE CUT — hard cut to the train. Music HITS here. Stillness to motion. The exhale.
0:18–0:45 · THE WORK — montage in threes: wrap, bag, run, stillness. Building, not exploding. Controlled hunger.
0:45–0:55 · THE STAMP — you, still, one breath. Title card: "Still here." Hold. Let it breathe.

CAPTION
I went quiet. Not because I stopped — because I was doing it wrong.
The alarm still goes off. The scale still tells the truth. The work doesn't care how long you've been gone.
Neither do I.

HASHTAGS
#CinematicFitness #BoxerLife #ComebackSeason #FilmedOnIphone #OrlandoCreator`,
  color: `DAVINCI COLOR — SIGNATURE (warm gold / teal shadow)

PIPELINE: Apple LOG → Rec.709
Color science: DaVinci YRGB Color Managed
Input: Apple Log · Timeline: Rec.709 Gamma 2.4

NODE 01 — CST
Apple Log → Rec.709, tone mapping ON. (Skip if not shooting LOG.)

NODE 02 — EXPOSURE BASE (neutral correction)
Lift  R -0.04  G -0.04  B -0.03
Gamma R 0.00  G -0.01  B -0.02
Gain  R +0.03  G +0.02  B -0.01
A slightly cool base before character.

NODE 03 — TEAL SHADOWS
Lift toward teal: R -0.05  G +0.01  B +0.05
Subtle — shadows lean cool, not blue.

NODE 04 — WARM GOLD HIGHLIGHTS
Gain toward gold: R +0.04  G +0.02  B -0.04
The skin glow. Don't overcook it.

NODE 05 — CONTRAST (S-curve)
Toe the shadows down slightly, lift the highlight shoulder. Pivot ~0.5.

NODE 06 — SKIN PROTECT
Qualifier on skin → pull back toward neutral warm so faces don't go orange. Protect before pushing further.

NODE 07 — SATURATION
Global sat 1.08. Nudge orange/teal in Hue vs Sat. Everything else flat.

NODE 08 — VIGNETTE
Soft, -0.15. Pulls the eye in.

EXPORT: MP4 H.264 · 1080x1920 · 35-50 Mbps · AAC 192kbps
Bathroom = intimate/warm. Train = cool steel. Make the contrast jarring on purpose — the color shift IS the story shift.`,
};

function BuildFlow() {
  const [builds, setBuilds] = useStorage("builds", [EXAMPLE_BUILD]);
  const [openId, setOpenId] = useState(EXAMPLE_BUILD.id);
  const [idea, setIdea] = useState("");
  const [loading, setLoading] = useState("");
  const [tab, setTab] = useState("plan");

  const openBuild = builds.find((b) => b.id === openId);

  async function build() {
    if (!idea.trim()) return;
    const id = "b" + Date.now();
    const fresh = { id, idea: idea.trim(), created: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }), plan: "", shots: "", script: "", color: "" };
    setBuilds((b) => [fresh, ...b]);
    setOpenId(id); setTab("plan"); setIdea("");
    for (const [key, _, sys] of BUILD_STEPS) {
      setLoading(key);
      const res = await callClaude(PROFILE + " " + sys, "THE IDEA:\n" + fresh.idea, 1800);
      setBuilds((bs) => bs.map((b) => (b.id === id ? { ...b, [key]: res } : b)));
    }
    setLoading("");
  }

  function del(id) {
    setBuilds((b) => b.filter((x) => x.id !== id));
    if (openId === id) setOpenId(null);
  }

  // ── viewing a saved build ──
  if (openBuild) {
    return (
      <div>
        <button style={{ ...s.ghost, marginBottom: 14 }} onClick={() => setOpenId(null)}>← All builds</button>
        <div style={s.card}>
          <div style={s.label}>The Idea</div>
          <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.4 }}>{openBuild.idea}</div>
          <div style={{ color: MUTED, fontSize: 12, marginTop: 8 }}>Built {openBuild.created}</div>
        </div>
        <div style={{ display: "flex", gap: 4, marginBottom: 16 }}>
          {BUILD_STEPS.map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} style={{ flex: 1, background: tab === key ? GOLD : SURFACE2, color: tab === key ? "#000" : MUTED, border: "none", borderRadius: 8, padding: "10px 0", fontSize: 13, fontWeight: 800, cursor: "pointer" }}>{label}</button>
          ))}
        </div>
        {loading && BUILD_STEPS.findIndex(([k]) => k === loading) >= BUILD_STEPS.findIndex(([k]) => k === tab) && !openBuild[tab]
          ? <div style={s.loading}>● Building {BUILD_STEPS.find(([k]) => k === loading)?.[1]}…</div>
          : <Output text={openBuild[tab]} />}
      </div>
    );
  }

  // ── build list + new build ──
  return (
    <div>
      <div style={s.pageTitle}>The Build · one idea, full breakdown</div>
      <div style={s.card}>
        <label style={s.label}>What are you making?</label>
        <textarea style={s.textarea} placeholder="e.g. Comeback video. Been gone, this is the return. Alarm → scale → train cut → training montage → stamp. Cinematic, emotional." value={idea} onChange={(e) => setIdea(e.target.value)} />
        <div style={{ marginTop: 14 }}>
          <button style={s.btn()} onClick={build} disabled={!!loading}>{loading ? "Building " + BUILD_STEPS.find(([k]) => k === loading)?.[1] + "…" : "Break It Down"}</button>
        </div>
        {loading && <div style={s.loading}>● Plan → Shots → Script → Color. Saving as it goes.</div>}
      </div>

      {builds.length > 0 && (
        <div>
          <div style={s.pageTitle}>Saved builds</div>
          {builds.map((b) => (
            <div key={b.id} style={{ ...s.card, display: "flex", alignItems: "center", gap: 12, marginBottom: 10, cursor: "pointer" }} onClick={() => { setOpenId(b.id); setTab("plan"); }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.4 }}>{b.idea.length > 90 ? b.idea.slice(0, 90) + "…" : b.idea}</div>
                <div style={{ color: MUTED, fontSize: 11, marginTop: 4 }}>{b.created}</div>
              </div>
              <button style={{ ...s.ghost, color: RED, borderColor: RED + "55" }} onClick={(e) => { e.stopPropagation(); del(b.id); }}>×</button>
            </div>
          ))}
        </div>
      )}

      {builds.length === 0 && !loading && (
        <div style={{ textAlign: "center", color: MUTED, fontSize: 13, padding: "30px 20px" }}>No builds yet. Drop an idea above and it'll live here so you never start from scratch twice.</div>
      )}
    </div>
  );
}

// ════════════ FLOW 2 — THE ARC ════════════
const EXAMPLE_STORY = "Comeback video just dropped — people know I'm back. Now I prove it. Show the work behind the comeback, build toward the next fight.";

const EXAMPLE_WEEK = `WEEK 1 — RIGHT AFTER THE DROP
Feeding the arc while attention's still high.

━━━━━━━━━━━━━━━━━━━━
MON — FILM
Off work, shoot fresh. Grab a running clip (drone up for the reveal) + b-roll for a fit check. Morning light.

━━━━━━━━━━━━━━━━━━━━
TUE — POST + EDIT
▸ LIVE (evening) · THE WORK
Concept: raw training clip — "Day 3 of the comeback, here's what nobody filmed."
Hook: mid-set, breathing hard, no music for the first second.
Story: keeps the comeback alive right after the big drop.
Then: edit Wednesday's post before your shift.

━━━━━━━━━━━━━━━━━━━━
WED — POST
▸ LIVE (evening) · THE EYE
Concept: the drone run reveal from Monday — "filmed on iPhone, here's the shot."
Hook: the reveal pull-back.
Story: your reach play — travels further, pulls new eyes.

━━━━━━━━━━━━━━━━━━━━
THU — FILM
Last open morning before the weekend. Shoot the fit check (The Eye) + a quick talking moment (The Life). One location, keep it tight — you work tonight.

━━━━━━━━━━━━━━━━━━━━
FRI — POST + EDIT
▸ LIVE (morning) · THE LIFE
Concept: "What a comeback looks like when no one's watching" — home from the overnight, still showing up.
Hook: you walking in at 3AM, exhausted, going again.
Story: this is the loyalty post. People fall for the human.
Then: edit Saturday's post — you've got all day.

━━━━━━━━━━━━━━━━━━━━
SAT — POST
▸ LIVE (morning) · THE EYE
Concept: the fit check — clean, confident, your aesthetic.
Hook: the outfit reveal cut on the beat.
Story: Saturday AM is peak scroll — put your most shareable visual here.

━━━━━━━━━━━━━━━━━━━━
SUN — REST
No post. Back to overnights tonight. Rest is in the plan, not a failure.

━━━━━━━━━━━━━━━━━━━━
🔥 HIGHEST PRIORITY: Friday (The Life). It's the one that converts viewers into fans.
NEXT WEEK SETS UP: start teasing the next fight — shift the story from "I'm back" to "here's what I'm chasing."`;

function ArcFlow() {
  const [story, setStory] = useStorage("arc_story", EXAMPLE_STORY);
  const [days, setDays] = useStorage("arc_days", POST_DAYS);
  const [activePillars, setActivePillars] = useStorage("arc_pillars", PILLARS.map((p) => p.id));
  const [plan, setPlan] = useStorage("arc_plan", EXAMPLE_WEEK);
  const [loading, setLoading] = useState(false);

  function toggleDay(d) { setDays((ds) => (ds.includes(d) ? ds.filter((x) => x !== d) : [...ds, d])); }
  function togglePillar(id) { setActivePillars((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])); }

  async function generate() {
    if (!story.trim() || days.length === 0) return;
    setLoading(true); setPlan("");
    const pillarText = PILLARS.filter((p) => activePillars.includes(p.id)).map((p) => p.label + " — " + p.desc).join("; ");
    // pull what's actually been hitting from the log
    let perf = "No post data logged yet — balance the pillars evenly.";
    try {
      const log = JSON.parse(localStorage.getItem("flsh_v2_log") || "[]");
      if (log.length) {
        const lines = PILLARS.map((p) => {
          const posts = log.filter((x) => x.pillar === p.id);
          if (!posts.length) return null;
          const avg = Math.round(posts.reduce((a, x) => a + x.views, 0) / posts.length);
          return p.label + ": " + avg.toLocaleString() + " avg views (" + posts.length + " posts)";
        }).filter(Boolean);
        if (lines.length) perf = "What's been hitting (lean toward the strongest):\n" + lines.join("\n");
      }
    } catch {}
    const res = await callClaude(
      PROFILE + " Build the FULL WEEK, Monday through Sunday. Every day gets a label: FILM, EDIT, POST, or REST — mapped to his real schedule (overnight work Sun-Thu so those days are tight; free mornings/early afternoons; Fri/Sat the most open). Posts must go live on the days he picked. Work backward: a post needs a film day and an edit day before it, so place those in the open windows. For each POST day give: the pillar, the video concept (one line), the hook, and one sentence on how it moves the story forward. Rotate the pillars across the week so it's not all one thing, but weight toward whatever's performing best in the data below. Optimize the post timing for engagement (fitness tends to hit Tue/Thu evenings, Fri/Sat mornings). Keep every concept short and sweet — these build on each other into one arc, not random clips. Format as clean day headers Mon→Sun. End with: the single highest-priority post of the week, and what next week sets up.",
      "WHERE THE STORY IS RIGHT NOW:\n" + story + "\n\nPOST GOES LIVE ON: " + days.join(", ") + "\nPILLARS IN PLAY: " + pillarText + "\n\n" + perf,
      2200
    );
    setPlan(res); setLoading(false);
  }

  return (
    <div>
      <div style={s.pageTitle}>The Arc · your whole week — film, edit, post</div>

      <div style={s.card}>
        <label style={s.label}>Where's the story right now?</label>
        <textarea style={s.textarea} placeholder="e.g. Comeback video just dropped, people know I'm back. Now I prove it — show the work behind the comeback, build toward the next fight." value={story} onChange={(e) => setStory(e.target.value)} />
      </div>

      <div style={s.card}>
        <label style={s.label}>Days you want a post live</label>
        <div>
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <span key={d} style={s.pill(GOLD, days.includes(d))} onClick={() => toggleDay(d)}>{days.includes(d) ? "●" : "○"} {d}</span>
          ))}
        </div>
        <div style={{ color: MUTED, fontSize: 12, marginTop: 8, lineHeight: 1.5 }}>
          FLSH fills in your film + edit + rest days around these, built around your overnight shifts.
        </div>
      </div>

      <div style={s.card}>
        <label style={s.label}>Pillars in play</label>
        <div>
          {PILLARS.map((p) => (
            <span key={p.id} style={s.pill(p.color, activePillars.includes(p.id))} onClick={() => togglePillar(p.id)}>{activePillars.includes(p.id) ? "●" : "○"} {p.label}</span>
          ))}
        </div>
        <div style={{ color: MUTED, fontSize: 12, marginTop: 10, lineHeight: 1.6 }}>
          {PILLARS.filter((p) => activePillars.includes(p.id)).map((p) => p.label + " — " + p.desc).join("  ·  ")}
          <div style={{ marginTop: 6, color: "#888" }}>All of it shot cinematic. That's the signature, not a pillar.</div>
        </div>
      </div>

      <button style={s.btn()} onClick={generate} disabled={loading}>{loading ? "Mapping your week…" : "Plan My Week"}</button>
      {loading && <div style={s.loading}>● Building the full week — film, edit, post…</div>}
      {plan === EXAMPLE_WEEK && !loading && (
        <div style={{ marginTop: 16, marginBottom: -4, fontSize: 11, color: GOLD, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>Example week — hit Plan My Week to build your own</div>
      )}
      <Output text={plan} />
    </div>
  );
}

// ════════════ FLOW 3 — WHAT HIT ════════════
function LogFlow() {
  const [log, setLog] = useStorage("log", []);
  const [form, setForm] = useState({ pillar: "work", concept: "", views: "", saves: "" });

  function add() {
    if (!form.concept.trim()) return;
    setLog((l) => [{ id: "l" + Date.now(), date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }), ...form, views: +form.views || 0, saves: +form.saves || 0 }, ...l]);
    setForm({ pillar: "work", concept: "", views: "", saves: "" });
  }
  function del(id) { setLog((l) => l.filter((x) => x.id !== id)); }

  // per-pillar averages so the Arc can lean into what works
  const stats = PILLARS.map((p) => {
    const posts = log.filter((x) => x.pillar === p.id);
    const avg = posts.length ? Math.round(posts.reduce((a, x) => a + x.views, 0) / posts.length) : 0;
    return { ...p, count: posts.length, avg };
  });
  const best = stats.filter((s) => s.count).sort((a, b) => b.avg - a.avg)[0];

  return (
    <div>
      <div style={s.pageTitle}>What Hit · log a post, see which pillar wins</div>

      <div style={s.card}>
        <label style={s.label}>Log a post</label>
        <div style={{ marginBottom: 10 }}>
          {PILLARS.map((p) => (
            <span key={p.id} style={s.pill(p.color, form.pillar === p.id)} onClick={() => setForm((f) => ({ ...f, pillar: p.id }))}>{p.label}</span>
          ))}
        </div>
        <input style={{ ...s.input, marginBottom: 10 }} placeholder="What was the post? e.g. drone run reveal" value={form.concept} onChange={(e) => setForm((f) => ({ ...f, concept: e.target.value }))} />
        <div style={{ display: "flex", gap: 10 }}>
          <input style={s.input} placeholder="Views" type="number" value={form.views} onChange={(e) => setForm((f) => ({ ...f, views: e.target.value }))} />
          <input style={s.input} placeholder="Saves" type="number" value={form.saves} onChange={(e) => setForm((f) => ({ ...f, saves: e.target.value }))} />
        </div>
        <button style={{ ...s.btn(EMERALD), marginTop: 12 }} onClick={add}>Log It</button>
      </div>

      {log.length > 0 && (
        <div style={s.card}>
          <label style={s.label}>By pillar</label>
          {stats.map((st) => (
            <div key={st.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", fontSize: 13 }}>
              <span style={{ color: st.color, fontWeight: 700, width: 80 }}>{st.label}</span>
              <span style={{ color: MUTED, width: 60 }}>{st.count} post{st.count !== 1 ? "s" : ""}</span>
              <span style={{ marginLeft: "auto", fontWeight: 700 }}>{st.avg ? st.avg.toLocaleString() + " avg views" : "—"}</span>
            </div>
          ))}
          {best && <div style={{ marginTop: 10, padding: 12, background: best.color + "15", borderRadius: 8, fontSize: 13, color: best.color, fontWeight: 700 }}>🔥 {best.label} is your strongest pillar right now. Lean in.</div>}
        </div>
      )}

      {log.length > 0 && (
        <div style={s.card}>
          <label style={s.label}>{log.length} logged</label>
          {log.map((x) => {
            const p = PILLARS.find((pp) => pp.id === x.pillar);
            return (
              <div key={x.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: "1px solid " + BORDER, fontSize: 13 }}>
                <span style={{ color: MUTED, width: 46, fontSize: 11 }}>{x.date}</span>
                <span style={{ color: p?.color, fontSize: 11, fontWeight: 700, width: 60 }}>{p?.label}</span>
                <span style={{ flex: 1 }}>{x.concept}</span>
                <span style={{ color: MUTED }}>{x.views.toLocaleString()}v</span>
                <button style={{ ...s.ghost, color: RED, borderColor: RED + "44", padding: "4px 9px" }} onClick={() => del(x.id)}>×</button>
              </div>
            );
          })}
        </div>
      )}

      {log.length === 0 && <div style={{ textAlign: "center", color: MUTED, fontSize: 13, padding: "30px 20px" }}>Nothing logged yet. After you post, drop the numbers here — the Arc will start weighting next week toward whatever's hitting.</div>}
    </div>
  );
}

// ════════════ FLOW 4 — GEAR ════════════
const DEFAULT_GEAR = [
  {
    id: "iphone", name: "iPhone 16 Pro Max", icon: "📱",
    scenarios: [
      { id: "g1", label: "Golden Hour Run", settings: ["Apple ProRes LOG", "4K 60fps", "24mm main lens", "Shutter 1/120", "Manual focus on subject", "Expose for sky, drop -1/3 stop"] },
      { id: "g2", label: "Slow-Mo Action", settings: ["4K 120fps", "24mm or 48mm", "Lock AE/AF before recording", "Best in bright light"] },
      { id: "g3", label: "Cinematic B-Roll", settings: ["Apple ProRes LOG", "4K 24fps", "77mm telephoto compression", "Shutter 1/48", "Manual exposure"] },
      { id: "g4", label: "Indoor Gym", settings: ["ProRes 422 HQ", "4K 60fps", "24mm", "Exposure +1/2", "Lock white balance to gym lights"] },
    ],
  },
  {
    id: "drone", name: "DJI Neo", icon: "🚁",
    scenarios: [
      { id: "d1", label: "Establishing Wide", settings: ["Manual mode", "30-50m altitude", "Slow forward push", "4K 30fps", "Start subject small, push in"] },
      { id: "d2", label: "ActiveTrack Run Follow", settings: ["ActiveTrack mode", "5-10m above subject", "Follow 8-12m behind", "Side-track for profile shots", "No overhead in wind"] },
      { id: "d3", label: "QuickShot Dronie", settings: ["QuickShot → Dronie", "Subject locked", "Auto rise + pull back", "Hero reveal endings", "Golden hour"] },
      { id: "d4", label: "Wind Rules", settings: ["Don't fly above 15mph wind", "Stay under 20m if windy", "Land if battery under 25%"] },
    ],
  },
  {
    id: "mic", name: "DJI Mic", icon: "🎤",
    scenarios: [
      { id: "m1", label: "Outdoor Running", settings: ["Wind muff ON", "Gain -12dB", "Safety track ON", "Clip chest, mic facing up"] },
      { id: "m2", label: "Voiceover Indoor", settings: ["Wind muff OFF", "Gain -6dB", "6-8 inches from mouth", "Carpeted/soft room"] },
      { id: "m3", label: "Gym / Ambient", settings: ["Wind muff OFF", "Gain -18dB", "Clip to collar", "Safety track ON"] },
    ],
  },
  {
    id: "davinci", name: "DaVinci Resolve", icon: "🎨",
    scenarios: [
      { id: "v1", label: "Project Setup", settings: ["3840x2160 timeline", "24fps cinematic", "YRGB Color Managed", "Input: Apple Log", "Timeline: Rec.709 Gamma 2.4"] },
      { id: "v2", label: "Export — Reels/TikTok", settings: ["MP4 H.264", "1080x1920 vertical", "35-50 Mbps", "AAC 192kbps"] },
      { id: "v3", label: "Export — YouTube", settings: ["MP4 H.265", "3840x2160 4K", "60-80 Mbps", "AAC 320kbps stereo"] },
    ],
  },
];

function GearFlow() {
  const [gear, setGear] = useStorage("gear", DEFAULT_GEAR);
  const [activeId, setActiveId] = useState(DEFAULT_GEAR[0].id);
  const [addingGear, setAddingGear] = useState(false);
  const [newGear, setNewGear] = useState({ name: "", icon: "📷" });
  const [addingScenario, setAddingScenario] = useState(false);
  const [newScenario, setNewScenario] = useState({ label: "", settings: "" });

  const current = gear.find((g) => g.id === activeId) || gear[0];

  function addGear() {
    if (!newGear.name.trim()) return;
    const g = { id: "gear" + Date.now(), name: newGear.name.trim(), icon: newGear.icon || "📷", scenarios: [] };
    setGear((gs) => [...gs, g]);
    setActiveId(g.id); setNewGear({ name: "", icon: "📷" }); setAddingGear(false);
  }
  function delGear(id) {
    setGear((gs) => {
      const next = gs.filter((g) => g.id !== id);
      if (activeId === id && next.length) setActiveId(next[0].id);
      return next;
    });
  }
  function addScenario() {
    if (!newScenario.label.trim()) return;
    const settings = newScenario.settings.split("\n").map((x) => x.trim()).filter(Boolean);
    setGear((gs) => gs.map((g) => g.id === activeId ? { ...g, scenarios: [...g.scenarios, { id: "sc" + Date.now(), label: newScenario.label.trim(), settings }] } : g));
    setNewScenario({ label: "", settings: "" }); setAddingScenario(false);
  }
  function delScenario(scId) {
    setGear((gs) => gs.map((g) => g.id === activeId ? { ...g, scenarios: g.scenarios.filter((s) => s.id !== scId) } : g));
  }

  return (
    <div>
      <div style={s.pageTitle}>Gear · your settings cheatsheet</div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
        {gear.map((g) => (
          <span key={g.id} style={s.pill(GOLD, activeId === g.id)} onClick={() => setActiveId(g.id)}>{g.icon} {g.name}</span>
        ))}
        <span style={{ ...s.pill(EMERALD, false), color: EMERALD, borderColor: EMERALD + "55" }} onClick={() => setAddingGear(true)}>+ Add gear</span>
      </div>

      {addingGear && (
        <div style={s.card}>
          <label style={s.label}>New gear</label>
          <div style={{ display: "flex", gap: 10 }}>
            <input style={{ ...s.input, flex: "0 0 64px", textAlign: "center" }} value={newGear.icon} onChange={(e) => setNewGear((n) => ({ ...n, icon: e.target.value }))} placeholder="📷" />
            <input style={s.input} value={newGear.name} onChange={(e) => setNewGear((n) => ({ ...n, name: e.target.value }))} placeholder="e.g. Sony ZV-1, ring light, gimbal" />
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
            <button style={s.btn(EMERALD)} onClick={addGear}>Add</button>
            <button style={s.ghost} onClick={() => setAddingGear(false)}>Cancel</button>
          </div>
        </div>
      )}

      {current && (
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: GOLD }}>{current.icon} {current.name}</div>
            <div style={{ display: "flex", gap: 8 }}>
              <button style={{ ...s.ghost, color: EMERALD, borderColor: EMERALD + "55" }} onClick={() => setAddingScenario(true)}>+ Preset</button>
              <button style={{ ...s.ghost, color: RED, borderColor: RED + "44" }} onClick={() => delGear(current.id)}>Delete gear</button>
            </div>
          </div>

          {addingScenario && (
            <div style={s.card}>
              <label style={s.label}>New preset for {current.name}</label>
              <input style={{ ...s.input, marginBottom: 10 }} value={newScenario.label} onChange={(e) => setNewScenario((n) => ({ ...n, label: e.target.value }))} placeholder="e.g. Night City Run" />
              <textarea style={s.textarea} value={newScenario.settings} onChange={(e) => setNewScenario((n) => ({ ...n, settings: e.target.value }))} placeholder="One setting per line:&#10;4K 30fps&#10;24mm lens&#10;Shutter 1/60" />
              <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                <button style={s.btn(EMERALD)} onClick={addScenario}>Save preset</button>
                <button style={s.ghost} onClick={() => setAddingScenario(false)}>Cancel</button>
              </div>
            </div>
          )}

          {current.scenarios.length === 0 && !addingScenario && (
            <div style={{ textAlign: "center", color: MUTED, fontSize: 13, padding: "24px 20px" }}>No presets yet. Tap + Preset to add one.</div>
          )}

          {current.scenarios.map((sc) => (
            <div key={sc.id} style={s.card}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: GOLD }}>{sc.label}</div>
                <button style={{ ...s.ghost, color: RED, borderColor: RED + "44", padding: "4px 9px" }} onClick={() => delScenario(sc.id)}>×</button>
              </div>
              {sc.settings.map((setting, j) => (
                <div key={j} style={{ display: "flex", gap: 10, padding: "5px 0", fontSize: 13, color: "#ccc" }}>
                  <span style={{ color: EMERALD }}>▸</span><span>{setting}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


export default function App() {
  const [flow, setFlow] = useStorage("active_flow", "build");
  const hasKey = !!API_KEY;

  return (
    <div style={s.app}>
      <div style={s.header}>
        <div style={s.logo}><span style={{ color: GOLD }}>FL</span><span style={{ color: EMERALD }}>SH</span></div>
        <div style={s.tabs}>
          <button style={s.tab(flow === "build")} onClick={() => setFlow("build")}>Build</button>
          <button style={s.tab(flow === "arc")} onClick={() => setFlow("arc")}>Arc</button>
          <button style={s.tab(flow === "log")} onClick={() => setFlow("log")}>What Hit</button>
          <button style={s.tab(flow === "gear")} onClick={() => setFlow("gear")}>Gear</button>
        </div>
      </div>
      <div style={s.wrap}>
        <div style={{ paddingTop: 20 }}>
          {flow === "build" ? <BuildFlow /> : flow === "arc" ? <ArcFlow /> : flow === "log" ? <LogFlow /> : <GearFlow />}
        </div>
        <div style={{ textAlign: "center", marginTop: 32, color: MUTED, fontSize: 11 }}>
          @franciscoinmotion · {hasKey ? <span style={{ color: EMERALD }}>● AI connected</span> : <span style={{ color: RED }}>⚠ add API key</span>}
        </div>
      </div>
    </div>
  );
}
