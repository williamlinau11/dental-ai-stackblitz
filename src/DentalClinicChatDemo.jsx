
import React, { useEffect, useMemo, useRef, useState } from "react";

const days = [
  { key: "mon", label: "Mon" },
  { key: "tue", label: "Tue" },
  { key: "wed", label: "Wed" },
  { key: "thu", label: "Thu" },
  { key: "fri", label: "Fri" },
  { key: "sat", label: "Sat" },
  { key: "sun", label: "Sun" },
];

function clampTime(t) {
  const [h, m] = (t || "00:00").split(":").map((n) => parseInt(n || 0, 10));
  const hh = Math.min(23, Math.max(0, h || 0));
  const mm = Math.min(59, Math.max(0, m || 0));
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function download(filename, text) {
  const element = document.createElement("a");
  const file = new Blob([text], { type: "application/json" });
  element.href = URL.createObjectURL(file);
  element.download = filename;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}

function Header() {
  return (
    <div className="sticky top-0 z-10 flex items-center justify-between bg-white/70 backdrop-blur border-b px-4 py-3">
      <div className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-sky-500 to-cyan-600" />
        <div className="leading-tight">
          <div className="font-semibold">Dental AI Setup Chat</div>
          <div className="text-xs text-gray-500">Demo onboarding</div>
        </div>
      </div>
      <div className="text-xs text-gray-500">Local demo • Export JSON</div>
    </div>
  );
}

const ChatContext = React.createContext({ sendFromPill: (t)=>{} });

function QuickPill({ text }) {
  const { sendFromPill } = React.useContext(ChatContext);
  return (
    <button onClick={() => sendFromPill(text)} className="rounded-full border px-3 py-1 text-xs text-gray-700 hover:bg-white">
      {text}
    </button>
  );
}

function Message({ role, text }) {
  const isAI = role === "ai";
  return (
    <div className={`flex ${isAI ? "justify-start" : "justify-end"}`}>
      <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm shadow-sm ${isAI ? "bg-white border" : "bg-sky-600 text-white"}`}>
        {text}
      </div>
    </div>
  );
}

function ScheduleEditor({ open, onClose, schedule, setSchedule }) {
  const [local, setLocal] = useState(schedule);
  useEffect(() => setLocal(schedule), [schedule, open]);

  function addInterval(dayKey) {
    const copy = { ...local };
    copy[dayKey].intervals.push({ start: "09:00", end: "17:00" });
    setLocal(copy);
  }
  function removeInterval(dayKey, idx) {
    const copy = { ...local };
    copy[dayKey].intervals.splice(idx, 1);
    setLocal(copy);
  }
  function updateInterval(dayKey, idx, field, value) {
    const copy = { ...local };
    copy[dayKey].intervals[idx][field] = clampTime(value);
    setLocal(copy);
  }
  function toggleOpen(dayKey) {
    const copy = { ...local };
    copy[dayKey].open = !copy[dayKey].open;
    setLocal(copy);
  }
  function save() { setSchedule(local); onClose(); }
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-3xl rounded-2xl border bg-white shadow-xl">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h3 className="text-sm font-semibold">Weekly schedule</h3>
          <button onClick={onClose} className="rounded-lg border px-2 py-1 text-xs">Close</button>
        </div>
        <div className="max-h-[70vh] overflow-auto p-4">
          <div className="grid grid-cols-1 gap-3">
            {days.map((d) => (
              <div key={d.key} className="rounded-xl border p-3">
                <div className="flex items-center justify-between">
                  <div className="font-medium text-sm">{d.label}</div>
                  <label className="flex items-center gap-2 text-xs">
                    <input type="checkbox" checked={local[d.key].open} onChange={()=>toggleOpen(d.key)} />
                    Open
                  </label>
                </div>
                {local[d.key].open ? (
                  <div className="mt-2 space-y-2">
                    {local[d.key].intervals.map((itv, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <label className="text-xs text-gray-600">Start
                          <input type="time" value={itv.start} onChange={(e)=>updateInterval(d.key, idx, "start", e.target.value)} className="ml-2 rounded-lg border px-2 py-1 text-sm" />
                        </label>
                        <label className="text-xs text-gray-600">End
                          <input type="time" value={itv.end} onChange={(e)=>updateInterval(d.key, idx, "end", e.target.value)} className="ml-2 rounded-lg border px-2 py-1 text-sm" />
                        </label>
                        <button onClick={()=>removeInterval(d.key, idx)} className="ml-auto rounded-lg border px-2 py-1 text-xs">Remove</button>
                      </div>
                    ))}
                    <button onClick={()=>addInterval(d.key)} className="rounded-lg border px-2 py-1 text-xs">+ Add interval</button>
                  </div>
                ) : (
                  <div className="mt-2 text-xs text-gray-500">Closed</div>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t px-4 py-3">
          <button onClick={onClose} className="rounded-xl border px-3 py-2 text-sm">Cancel</button>
          <button onClick={save} className="rounded-xl bg-sky-600 px-3 py-2 text-sm font-medium text-white hover:bg-sky-700">Save</button>
        </div>
      </div>
    </div>
  );
}

function parseNaturalHours(text, schedule) {
  const next = JSON.parse(JSON.stringify(schedule));
  const lower = text.toLowerCase();

  if (/closed?\\s+sun(day)?/.test(lower)) {
    next.sun.open = false;
    next.sun.intervals = [];
  }
  if (/open\\s+sat(urday)?\\s+(\\d{1,2})(?:[:.]?(\\d{2}))?\\s*[–-]\\s*(\\d{1,2})(?:[:.]?(\\d{2}))?/.test(lower)) {
    const m = lower.match(/open\\s+sat(urday)?\\s+(\\d{1,2})(?:[:.]?(\\d{2}))?\\s*[–-]\\s*(\\d{1,2})(?:[:.]?(\\d{2}))?/);
    const sH = String(m[2]).padStart(2, "0");
    const sM = m[3] ? m[3] : "00";
    const eH = String(m[4]).padStart(2, "0");
    const eM = m[5] ? m[5] : "00";
    next.sat.open = true;
    next.sat.intervals = [{ start: `${sH}:${sM}`, end: `${eH}:${eM}` }];
  }

  const wk = lower.match(/(\\d{1,2})(?:[:.]?(\\d{2}))?\\s*[–-]\\s*(\\d{1,2})(?:[:.]?(\\d{2}))?\\s+(mon|monday)\\s*[–-]\\s*(fri|friday)/);
  if (wk) {
    const sH = String(wk[1]).padStart(2, "0");
    const sM = wk[2] ? wk[2] : "00";
    const eH = String(wk[3]).padStart(2, "0");
    const eM = wk[4] ? wk[4] : "00";
    ["mon","tue","wed","thu","fri"].forEach(d=>{
      next[d].open = true;
      next[d].intervals = [{ start: `${sH}:${sM}`, end: `${eH}:${eM}` }];
    });
  }

  const servicesMatch = lower.match(/we offer (.+)/);
  if (servicesMatch) {
    const list = servicesMatch[1].split(/[.,]/)[0];
    next.__services = list;
  }
  const phoneMatch = text.match(/\\+?\\d[\\d\\s\\-()]{6,}/);
  if (phoneMatch) next.__phone = phoneMatch[0];
  return next;
}

export default function DentalClinicChatDemo() {
  const [clinic, setClinic] = useState({
    name: "SmileWorks Dental",
    location: "Chatswood, Sydney",
    phone: "",
    services: "checkup, whitening",
  });

  const [schedule, setSchedule] = useState(() => {
    const base = {};
    days.forEach((d) => {
      base[d.key] = {
        open: ["sat","sun"].includes(d.key) ? false : true,
        intervals: ["sat","sun"].includes(d.key) ? [] : [{ start: "09:00", end: "17:00" }],
      };
    });
    return base;
  });

  const [messages, setMessages] = useState([
    { role: "ai", text: "Hi! I’m your setup assistant. Tell me your hours and services, and I’ll configure booking availability. For example: ‘9–5 Mon–Fri, Sat 9–1, closed Sun’." },
  ]);
  const [input, setInput] = useState("");
  const [openSched, setOpenSched] = useState(false);
  const chatRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, openSched]);

  function send(text) {
    const userText = (text ?? input).trim();
    if (!userText) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: userText }]);

    setTimeout(() => {
      const next = parseNaturalHours(userText, schedule);
      const updates = [];
      const changedWeekdays = ["mon","tue","wed","thu","fri"].every(k => JSON.stringify(next[k]) !== JSON.stringify(schedule[k]));
      if (changedWeekdays) updates.push("Updated Mon–Fri hours.");
      if (JSON.stringify(next.sat) !== JSON.stringify(schedule.sat)) updates.push("Updated Saturday hours.");
      if (JSON.stringify(next.sun) !== JSON.stringify(schedule.sun)) updates.push("Updated Sunday hours.");
      if (next.__services) updates.push(`Services noted: ${next.__services}.`);
      if (next.__phone) updates.push(`Phone saved: ${next.__phone}.`);

      const applied = { ...next };
      delete applied.__services;
      delete applied.__phone;
      setSchedule(applied);
      if (next.__services) setClinic((c)=>({ ...c, services: next.__services }));
      if (next.__phone) setClinic((c)=>({ ...c, phone: next.__phone }));

      const reply = updates.length
        ? `Got it! ${updates.join(" ")}`
        : "Thanks! I didn’t detect any schedule updates. Try phrases like ‘8:30–6 Mon–Fri’ or open the schedule editor.";

      setMessages((m) => [...m, { role: "ai", text: reply }]);
    }, 300);
  }

  function publish() {
    const payload = { clinic, schedule };
    const ts = new Date().toISOString().replace(/[:.]/g, "-");
    download(`dental-clinic-config-${ts}.json`, JSON.stringify(payload, null, 2));
  }

  const ChatContextValue = useMemo(() => ({ sendFromPill: (t) => send(t) }), []);

  return (
    <ChatContext.Provider value={ChatContextValue}>
      <div className="flex h-[92vh] w-full flex-col rounded-2xl border shadow-sm">
        <Header />
        <div className="flex min-h-0 flex-1">
          <aside className="w-full lg:w-80 xl:w-96 border-r bg-gray-50/60 p-4 flex flex-col gap-4">
            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-gray-800">Clinic profile</h2>
              <div className="grid grid-cols-1 gap-3">
                <label className="text-xs text-gray-600">Clinic name
                  <input className="mt-1 w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500" value={clinic.name} onChange={(e)=>setClinic({...clinic, name:e.target.value})} placeholder="e.g., SmileWorks Dental"/>
                </label>
                <label className="text-xs text-gray-600">Location
                  <input className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" value={clinic.location} onChange={(e)=>setClinic({...clinic, location:e.target.value})} placeholder="Suburb, City"/>
                </label>
                <label className="text-xs text-gray-600">Phone
                  <input className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" value={clinic.phone} onChange={(e)=>setClinic({...clinic, phone:e.target.value})} placeholder="+61 ..."/>
                </label>
                <label className="text-xs text-gray-600">Services (comma separated)
                  <input className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" value={clinic.services} onChange={(e)=>setClinic({...clinic, services:e.target.value})} placeholder="checkup, whitening, implants"/>
                </label>
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-gray-800">Booking availability</h2>
              <p className="text-xs text-gray-600">Configure open days and time slots.</p>
              <button onClick={()=>setOpenSched(true)} className="inline-flex items-center justify-center rounded-xl bg-sky-600 px-3 py-2 text-sm font-medium text-white hover:bg-sky-700">
                Edit weekly schedule
              </button>
            </section>

            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-gray-800">Actions</h2>
              <div className="flex gap-2">
                <button onClick={publish} className="rounded-xl bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700">Export JSON</button>
                <a href="#json" className="rounded-xl border px-3 py-2 text-sm font-medium text-gray-700 hover:bg-white">View JSON</a>
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-gray-800">Quick prompts</h2>
              <div className="flex flex-wrap gap-2">
                <QuickPill text="Set hours 9–5 Mon–Fri"/>
                <QuickPill text="Open Sat 9–1, closed Sun"/>
                <QuickPill text="We offer whitening + implants"/>
                <QuickPill text="Our phone is +61 2 1234 5678"/>
              </div>
            </section>

            <section className="mt-auto">
              <div className="text-[10px] text-gray-500">Tip: Type plain English like “we’re open 8:30–6 on weekdays, 9–12 on Saturday”.</div>
            </section>
          </aside>

          <main className="flex min-h-0 flex-1 flex-col">
            <div ref={chatRef} className="flex-1 space-y-3 overflow-auto bg-gradient-to-b from-white to-gray-50 p-4">
              {messages.map((m, i) => (<Message key={i} role={m.role} text={m.text} />))}
              <div className="mt-4 rounded-2xl border bg-white p-3 text-sm">
                <div className="mb-2 font-semibold">Live summary</div>
                <div className="grid gap-2 md:grid-cols-2">
                  <div>
                    <div className="text-xs text-gray-500">Clinic</div>
                    <div className="font-medium">{clinic.name}</div>
                    <div className="text-xs text-gray-600">{clinic.location}</div>
                    <div className="text-xs text-gray-600">{clinic.phone || "No phone set"}</div>
                    <div className="text-xs text-gray-600">Services: {clinic.services || "—"}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Hours overview</div>
                    <div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                      {days.map(d => (
                        <div key={d.key} className="flex items-center justify-between border-b py-1">
                          <span className="text-gray-600">{d.label}</span>
                          <span className="font-medium">
                            {schedule[d.key].open ? schedule[d.key].intervals.map((i, idx)=>`${i.start}–${i.end}`).join(", ") : "Closed"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div id="json" className="mt-4 rounded-2xl border bg-white p-3">
                <div className="mb-2 text-sm font-semibold">JSON preview</div>
                <pre className="max-h-72 overflow-auto text-xs leading-relaxed">{JSON.stringify({ clinic, schedule }, null, 2)}</pre>
              </div>
            </div>

            <div className="border-t bg-white p-3">
              <div className="flex gap-2">
                <input
                  className="flex-1 rounded-2xl border px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="Tell the AI your hours or details…"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                />
                <button onClick={()=>send()} className="rounded-2xl bg-sky-600 px-4 py-3 text-sm font-medium text-white hover:bg-sky-700">Send</button>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {[
                  "9–5 Mon–Fri, Sat 9–1, closed Sun",
                  "We offer checkups, whitening, implants",
                  "Our phone is +61 2 8000 0000",
                ].map((t, i) => (
                  <button key={i} onClick={()=>send(t)} className="rounded-full border px-3 py-1 text-xs text-gray-700 hover:bg-gray-50">{t}</button>
                ))}
              </div>
            </div>
          </main>
        </div>
        <ScheduleEditor open={openSched} onClose={() => setOpenSched(false)} schedule={schedule} setSchedule={setSchedule} />
      </div>
    </ChatContext.Provider>
  );
}
