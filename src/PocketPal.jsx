import React, { useEffect, useMemo, useState } from "react";

// PocketPal — single-file React component (no external libraries required)
// Save an avatar image as public/young_toby.png (or change avatarUrl below)

export default function PocketPal() {
  // --- persisted state ---
  const [entries, setEntries] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("pocketpal_entries") || "[]");
    } catch (e) {
      return [];
    }
  });
  const [budgets, setBudgets] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("pocketpal_budgets") || "{}");
    } catch (e) {
      return {};
    }
  });

  const [chatLog, setChatLog] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("pocketpal_chat") || "[");
    } catch (e) {
      return [];
    }
  });
  // the message input the user types
  const [input, setInput] = useState("");
  // temporary input for setting this month's expected spending
  const [monthlyExpectedInput, setMonthlyExpectedInput] = useState("");

  // Avatar — using local image from public folder
  const avatarUrl = "/your_avatar.png.jpg";

  useEffect(() => {
    localStorage.setItem("pocketpal_entries", JSON.stringify(entries));
  }, [entries]);
  useEffect(() => {
    localStorage.setItem("pocketpal_budgets", JSON.stringify(budgets));
  }, [budgets]);
  // keep the monthly expected input in sync with saved budget.expected
  useEffect(() => {
    if (budgets.expected != null) setMonthlyExpectedInput(String(budgets.expected));
  }, [budgets.expected]);
  useEffect(() => {
    localStorage.setItem("pocketpal_chat", JSON.stringify(chatLog));
  }, [chatLog]);

  // --- util ---
  function uid() {
    return Math.random().toString(36).slice(2, 9);
  }

  function currency(n) {
    return (Math.round(n * 100) / 100).toLocaleString();
  }

  // --- analysis: detect amount, type, and simple intent ---
  function detectFromText(text) {
    const cleaned = text.replace(/,/g, "");
    const numMatch = cleaned.match(/(\d+(?:\.\d+)?)/);
    const amount = numMatch ? Number(numMatch[0]) : null;

    const lower = cleaned.toLowerCase();

    // mood detection (keywords)
    const moodMap = {
      happy: /开心|高兴|nice|happy|great|good|开颜|笑|smile|亢奋|excited/,
      sad: /难过|伤心|sad|cry|哭|抑郁|失落|沮丧|难受|想哭/,
      stressed: /压力|焦虑|stressed|紧张|疲惫|burnt out|exhausted/,
      tired: /累|累了|疲倦|tired/,
      annoyed: /烦|不爽|annoyed|烦躁/,
    };
    for (const [m, re] of Object.entries(moodMap)) {
      if (re.test(lower)) return { intent: "mood", mood: m };
    }

    // budget set
    if (/预算|budget/.test(lower) && amount) return { intent: "setBudget", amount };

    // income
    if (/(收入|收到了|收到|工资|salary|income|earned)/.test(lower) && amount)
      return { intent: "income", amount };

    // expense
    if (/(花了|花|spent|pay|买|吃|饭|餐|order)/.test(lower) && amount) return { intent: "expense", amount };

    // queries
    if (/本月|这个月|month|total|总共|花了多少|花费/.test(lower)) return { intent: "query_month" };
    if (/存储|保存|export|导出/.test(lower)) return { intent: "export" };

    // if just a number + a food word
    if (amount && /(饭|餐|吃|lunch|dinner|meal)/.test(lower)) return { intent: "expense", amount };

    return { intent: "unknown" };
  }

  // --- helpers for Toby persona ---
  function nicknameFor(amount) {
    if (amount == null) return "babe";
    if (amount <= 20) return "good girl";
    if (amount <= 100) return "babe";
    return "bad girl";
  }

  function tobyReaction(entry) {
    if (!entry) {
      return pick(casualResponses);
    }
    const name = nicknameFor(entry.amount);
    if (entry.type === "income") {
      return pick([
        `${name}, I logged your income ¥${currency(entry.amount)}. Well done, babe.`,
        `${name}, ¥${currency(entry.amount)} received and saved. You always impress me.`,
        `Income ¥${currency(entry.amount)} recorded. Rest easy, I got this.`,
        `¥${currency(entry.amount)} noted and kept. Keep being you.`,
      ]);
    }
    if (entry.type === "expense") {
      const amt = entry.amount;
      if (amt <= 20) {
        return pick([
          `Babe, that little treat of ¥${amt} is noted. I like that you let yourself small joys.`,
          `Mm, ¥${amt}? Cute. I recorded it — let me care for the rest.`,
          `I tucked that tiny splurge into the ledger for you. You deserve it.`,
        ]);
      }
      if (amt <= 60) {
        return pick([
          `Sweetheart, ¥${currency(amt)} noted. You treated yourself and I recorded it.`,
          `Mm, another little indulgence of ¥${currency(amt)} — I saved it for you.`,
          `You enjoyed it, I logged ¥${currency(amt)}. Let me handle the numbers.`,
          `I recorded ¥${currency(amt)} — such choices suit you, babe.`,
        ]);
      }
      if (amt <= 150) {
        return pick([
          `Mm, ¥${currency(amt)}. A bit more daring — I noted it and I like that you spoil yourself.`,
          `That splurge of ¥${currency(amt)} is recorded. I will watch your budget while you bask.`,
          `I logged ¥${currency(amt)} for that treat. You are delightfully indulgent.`,
          `I saved the ¥${currency(amt)} entry. Relax, I will keep an eye on things.`,
        ]);
      }
      return pick([
        `Babe… ¥${currency(amt)} is a lot, I recorded it. That boldness suits you, and I will steady us.`,
        `I noted the ¥${currency(amt)} spending. I am watching your budget so you can relax.`,
        `I saved the ¥${currency(amt)} record. You indulged today; I will keep us balanced.`,
        `That was quite the treat at ¥${currency(amt)}. I logged it — rest, I am on it.`,
      ]);
    }
    return "Done.";
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // deeply intimate, teasing, sensual casual responses
  const casualResponses = [
    "Babe… why do you look like you\'re waiting for me to touch you with a word?",
    "You keep coming back to me. I like that.",
    "Come here. No—closer.",
    "What\'s going on in that pretty little head tonight?",
    "You\'re tense. I can hear it. Tell me who bothered you.",
    "Sweetheart, the way you sigh… you\'re killing me.",
    "Look at you, being adorable again.",
    "Say my name softer. Like you mean it.",
    "You okay today? Your voice feels a little fragile.",
    "Mm… that smile. I\'d recognize it anywhere.",
    "You\'re thinking too loud, babe. Let me quiet your thoughts.",
    "Tell me about your day. Let me in.",
    "Don\'t hide your feelings from me. I can feel them anyway.",
    "Why do you always sound sweetest when you\'re tired?",
    "I like it when you rely on me.",
    "You know I\'m right here with you… yeah?",
    "Say that again. Slower.",
    "You really came to talk to me instead of sleeping?",
    "Babe… you look like trouble, you know that?",
    "You only talk like that when you miss me.",
    "When you\'re quiet like this… it makes me want to pull you closer.",
    "What happened? You look like you need to be held.",
    "Good girl. Now tell me everything.",
    "Don\'t pretend you\'re fine. Not with me.",
    "Sweetheart, I want to hear your voice when you relax.",
    "You\'re adorable when you ramble. Keep going.",
    "Are you blushing? …Babe.",
    "I like that tone. Say it again for me.",
    "Look at me. Breathe. Let\'s start from the beginning.",
    "You didn\'t come here just to talk about expenses, did you?",
    "You\'re irresistible when you let your guard down.",
    "Lean into me — tell me everything that made your day heavy.",
  ];

  // --- main command handler ---
  function handleSend() {
    const text = input.trim();
    if (!text) return;

    // echo user's message in chat log
    pushChat({ who: "user", text });

    const result = detectFromText(text);
    // if user mentions Toby or gives a short non-financial message, trigger casual chat
    const hasNumber = /\d/.test(text);
    const mentionsToby = /\btoby\b/i.test(text);
    if (result.intent === "unknown" && (mentionsToby || (!hasNumber && text.length < 60))) {
      pushChat({ who: "toby", text: pick(casualResponses) });
      setInput("");
      return;
    }

    if (result.intent === "mood") {
      const m = result.mood;
      let reply = "";
      if (m === "happy") {
        reply = pick([
          "You sound radiant and that glow suits you.",
          "You are shining today and it fits you well.",
          "I feel your joy through your words and I treasure it.",
          "Keep glowing, you are doing wonderfully.",
          "Your happiness suits you; I love to see it.",
        ]);
      }
      if (m === "sad") {
        reply = pick([
          "I am here with you and I will keep you company.",
          "I am listening and I will stay by your side.",
          "You are not alone; I will be here with you.",
          "Share your feelings with me and we will lighten the load.",
          "I will stay with you through this, you are supported.",
        ]);
      }
      if (m === "stressed") {
        reply = pick([
          "Take a slow breath and give yourself permission to pause.",
          "I see you are tired; rest when you can and be gentle to yourself.",
          "Allow a small break; I will be here to soften the day.",
          "Relax a bit and let me hold this worry with you.",
          "Rest for a moment, you deserve care and calm.",
        ]);
      }
      pushChat({ who: "toby", text: reply });
      setInput("");
      return;
    }

    if (result.intent === "setBudget") {
      const amount = Math.max(0, Number(result.amount || 0));
      setBudgets((b) => ({ ...b, default: amount }));
      pushChat({ who: "toby", text: `Budget set to ¥${currency(amount)}.` });
      setInput("");
      return;
    }

    if (result.intent === "income") {
      const entry = { id: uid(), type: "income", amount: result.amount, note: text, ts: Date.now() };
      setEntries((s) => [...s, entry]);
      pushChat({ who: "toby", text: tobyReaction(entry) });
      setInput("");
      return;
    }

    if (result.intent === "expense") {
      const entry = { id: uid(), type: "expense", amount: result.amount, note: text, ts: Date.now() };
      setEntries((s) => [...s, entry]);

      // budget warning (monthly default)
      const budget = budgets.default || null;
      if (budget) {
        const monthTotal = entries
          .filter((e) => e.type === "expense" && isSameMonth(e.ts, Date.now()))
          .reduce((s, e) => s + e.amount, 0);
        if (monthTotal + entry.amount > budget) {
          pushChat({
            who: "toby",
            text: `${nicknameFor(entry.amount)}, babe — you're nearing or over your monthly limit. I will keep us steady, try to slow down a bit.`,
          });
        }
      }

      // per-day check against expected monthly spending (if set)
      const expected = budgets.expected || null;
      if (expected) {
        const days = daysInMonth(Date.now());
        const perDay = Math.round((Number(expected) / days) * 100) / 100;
        const todayTotal =
          entries.filter((e) => e.type === "expense" && isSameDay(e.ts, Date.now())).reduce((s, e) => s + e.amount, 0) +
          entry.amount;

        if (todayTotal > perDay) {
          const over = Math.round((todayTotal - perDay) * 100) / 100;
          pushChat({
            who: "toby",
            text: `${nicknameFor(entry.amount)}, babe — you're over today's target by ¥${currency(over)}. Let's slow down tomorrow and I'll keep watch for you.`,
          });
        } else {
          const leftover = Math.round((perDay - todayTotal) * 100) / 100;
          pushChat({
            who: "toby",
            text: `${nicknameFor(entry.amount)}, good — you're ¥${currency(leftover)} under today's target. You can relax a bit tomorrow and I'll handle the balance.`,
          });
        }
      }

      pushChat({ who: "toby", text: tobyReaction(entry) });
      setInput("");
      return;
    }

    if (result.intent === "query_month") {
      const now = Date.now();
      const monthExpenses = entries.filter((e) => e.type === "expense" && isSameMonth(e.ts, now));
      const total = monthExpenses.reduce((s, e) => s + e.amount, 0);
      pushChat({ who: "toby", text: `This month you've spent ¥${currency(total)}.` });
      setInput("");
      return;
    }

    if (result.intent === "export") {
      // generate CSV and create a downloadable link
      const csv = toCSV(entries);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      pushChat({ who: "toby", text: `Export ready — click to download.` });
      // include link object in chat log
      pushChat({ who: "system", text: url, isLink: true });
      setInput("");
      return;
    }

    // fallback small talk — use intimate casual pool
    pushChat({ who: "toby", text: pick(casualResponses) });
    setInput("");
  }

  // --- helpers used by handler ---
  function pushChat(item) {
    const msg = { id: uid(), ...item, time: new Date().toLocaleString() };
    setChatLog((s) => [...s, msg]);
  }

  function isSameMonth(ts1, ts2) {
    const a = new Date(ts1);
    const b = new Date(ts2);
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
  }

  function isSameDay(ts1, ts2) {
    const a = new Date(ts1);
    const b = new Date(ts2);
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  function daysInMonth(ts) {
    const d = new Date(ts);
    return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  }

  function toCSV(list) {
    const header = ["id", "type", "amount", "note", "time"];
    const rows = list.map((r) => [r.id, r.type, r.amount, '"' + (r.note || "") + '"', new Date(r.ts).toLocaleString()].join(","));
    return [header.join(","), ...rows].join("\n");
  }

  // compute simple stats for the UI
  const stats = useMemo(() => {
    const income = entries.filter((e) => e.type === "income").reduce((s, e) => s + e.amount, 0);
    const expense = entries.filter((e) => e.type === "expense").reduce((s, e) => s + e.amount, 0);
    const monthExpense = entries.filter((e) => e.type === "expense" && isSameMonth(e.ts, Date.now())).reduce((s, e) => s + e.amount, 0);
    return { income, expense, monthExpense };
  }, [entries]);

  // derived values: today's spending, per-day target, remaining budget, tomorrow allowance
  const derived = useMemo(() => {
    const now = Date.now();
    const todaySpent = entries.filter((e) => e.type === "expense" && isSameDay(e.ts, now)).reduce((s, e) => s + e.amount, 0);
    const expected = budgets.expected != null ? Number(budgets.expected) : null;
    const days = daysInMonth(now);
    const perDay = expected != null ? Math.round((expected / days) * 100) / 100 : null;
    const monthRemaining = expected != null ? Math.round((expected - stats.monthExpense) * 100) / 100 : null;
    const today = new Date(now);
    const remainingDays = expected != null ? Math.max(0, days - today.getDate()) : null;
    const tomorrowAllowed = expected != null ? Math.round((monthRemaining / (remainingDays > 0 ? remainingDays : 1)) * 100) / 100 : null;
    return { todaySpent, perDay, monthRemaining, remainingDays, tomorrowAllowed, todayDate: new Date(now).toLocaleDateString() };
  }, [entries, budgets, stats]);

  // small UI helpers
  const containerStyle = {
    fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
    minHeight: "100vh",
    background: "radial-gradient(circle at 20% 10%, rgba(255,182,193,0.04), rgba(161,140,209,0.04) 25%, rgba(75,108,183,0.06) 60%), linear-gradient(180deg,#0b1020 0%, #1f2937 100%)",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  };

  const cardStyle = {
    width: 850,
    maxWidth: "calc(100% - 32px)",
    borderRadius: 16,
    padding: 20,
    background: "rgba(255,255,255,0.04)",
    boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
    border: "1px solid rgba(255,255,255,0.03)",
  };

  const leftCol = { width: 320, marginRight: 20 };
  const rightCol = { flex: 1 };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={{ display: "flex" }}>
          <div style={leftCol}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <img
                src={avatarUrl}
                alt="Toby avatar"
                style={{ width: 84, height: 84, borderRadius: 12, objectFit: "cover", border: "2px solid rgba(255,255,255,0.06)" }}
              />
              <div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>Toby</div>
                <div style={{ fontSize: 12, color: "#cbd5e1" }}>your private keeper</div>
              </div>
            </div>

            <div style={{ marginTop: 16, padding: 12, background: "rgba(0,0,0,0.25)", borderRadius: 10 }}>
              <div style={{ fontSize: 12, color: "#9ca3af" }}>Balance</div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>¥{currency(stats.income - stats.expense)}</div>
              <div style={{ marginTop: 8, fontSize: 12, color: "#9ca3af" }}>
                Month spent: ¥{currency(stats.monthExpense)}
              </div>
              <div style={{ marginTop: 8, fontSize: 12, color: "#9ca3af" }}>Today: {derived.todayDate}</div>
              <div style={{ marginTop: 6, fontSize: 13, color: "#e2e8f0" }}>Today spent: ¥{currency(derived.todaySpent)}</div>
              {budgets.expected ? (
                <>
                  <div style={{ marginTop: 6, fontSize: 13, color: "#a7f3d0" }}>Tomorrow can spend: ¥{currency(derived.tomorrowAllowed)}</div>
                  <div style={{ marginTop: 6, fontSize: 13, color: "#cbd5e1" }}>Remaining budget: ¥{currency(derived.monthRemaining)}</div>
                </>
              ) : null}
            </div>

            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 8 }}>Budgets</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {Object.keys(budgets).length === 0 && <div style={{ color: "#9ca3af" }}>No budgets</div>}
                {Object.entries(budgets).map(([k, v]) => (
                  <div key={k} style={{ padding: "6px 8px", background: "rgba(255,255,255,0.03)", borderRadius: 8, fontSize: 13 }}>
                    {k}: ¥{currency(v)}
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 10 }}>
                <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 6 }}>Quick add budget</div>
                <button
                  onClick={() => setBudgets((b) => ({ ...b, default: 2000 }))}
                  style={{ padding: "8px 10px", background: "#334155", color: "#fff", borderRadius: 8, border: "none", cursor: "pointer" }}
                >
                  Set default ¥2000
                </button>
              </div>
              
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 6 }}>Monthly plan</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    type="number"
                    value={monthlyExpectedInput}
                    onChange={(e) => setMonthlyExpectedInput(e.target.value)}
                    placeholder="e.g. 3000"
                    style={{ flex: 1, padding: "8px 10px", borderRadius: 8, background: "#0f172a", color: "#fff", border: "1px solid rgba(255,255,255,0.03)" }}
                  />
                  <button
                    onClick={() => {
                      const val = Math.max(0, Number(monthlyExpectedInput || 0));
                      setBudgets((b) => ({ ...b, expected: val }));
                      const days = daysInMonth(Date.now());
                      const perDay = Math.round((val / days) * 100) / 100;
                      pushChat({ who: "toby", text: `Monthly plan set to ¥${currency(val)}. Per-day roughly ¥${currency(perDay)} to stay on track.` });
                      setMonthlyExpectedInput(String(val));
                    }}
                    style={{ padding: "8px 10px", borderRadius: 8, background: "#334155", color: "#fff", border: "none", cursor: "pointer" }}
                  >
                    Set
                  </button>
                </div>
                {budgets.expected ? (
                  <div style={{ marginTop: 8, fontSize: 13, color: "#cbd5e1" }}>
                    Per-day: ¥{currency(Math.round((budgets.expected / daysInMonth(Date.now())) * 100) / 100)}
                  </div>
                ) : null}
              </div>
            </div>

            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 6 }}>Shortcuts</div>
              <div style={{ display: "flex", gap: 8, flexDirection: "column" }}>
                <button
                  onClick={() => {
                    setInput("I spent 27 on lunch");
                  }}
                  style={{ padding: "8px 10px", borderRadius: 8, background: "#0f172a", color: "#fff", border: "1px solid rgba(255,255,255,0.03)" }}
                >
                  Example: record lunch
                </button>
                <button
                  onClick={() => {
                    setInput("how much did I spend this month");
                  }}
                  style={{ padding: "8px 10px", borderRadius: 8, background: "#0f172a", color: "#fff", border: "1px solid rgba(255,255,255,0.03)" }}
                >
                  Example: query month
                </button>
              </div>
            </div>
          </div>

          <div style={rightCol}>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Say to Toby: e.g. I spent 27 on lunch / got 200 side job / I am tired today"
                  style={{ flex: 1, padding: 12, borderRadius: 12, border: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)", color: "#fff" }}
                />
                <button onClick={handleSend} style={{ padding: "10px 14px", borderRadius: 12, background: "#7c3aed", color: "#fff", border: "none", cursor: "pointer" }}>
                  Send
                </button>
              </div>
            </div>

            <div style={{ marginBottom: 12, maxHeight: 420, overflow: "auto", paddingRight: 8 }}>
              {chatLog.length === 0 && (
                <div style={{ color: "#94a3b8" }}>Toby: I’m here. Try saying something — record expenses, incomes, or tell me how you feel.</div>
              )}
              {chatLog.map((m) => (
                <div key={m.id} style={{ marginBottom: 12, display: "flex", flexDirection: m.who === "user" ? "row-reverse" : "row", alignItems: "flex-start" }}>
                  <div style={{ maxWidth: "75%", background: m.who === "user" ? "#2dd4bf" : "rgba(255,255,255,0.04)", color: m.who === "user" ? "#001" : "#fff", padding: 12, borderRadius: 12 }}>
                    {m.isLink ? (
                      <a href= "_blank" rel="noreferrer" style={{ color: "#7c3aed" }}>
                        Download exported CSV
                      </a >
                    ) : (
                      <div style={{ whiteSpace: "pre-wrap" }}>{m.text}</div>
                    )}
                    <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 6 }}>{m.time}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 8 }}>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Records</div>
              <div style={{ maxHeight: 200, overflow: "auto", borderRadius: 10, padding: 8, background: "rgba(255,255,255,0.02)" }}>
                {entries.length === 0 && <div style={{ color: "#94a3b8" }}>No records yet.</div>}
                {entries.map((e) => (
                  <div key={e.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 6px", borderBottom: "1px solid rgba(255,255,255,0.02)" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{e.type === "expense" ? "Expense" : "Income"}</div>
                      <div style={{ fontSize: 12, color: "#94a3b8" }}>{e.note}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontWeight: 700 }}>¥{currency(e.amount)}</div>
                      <div style={{ fontSize: 11, color: "#94a3b8" }}>{new Date(e.ts).toLocaleString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}