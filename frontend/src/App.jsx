import React, { useEffect, useMemo, useRef, useState } from "react";

async function apiGet(path) {
  const r = await fetch(path);
  if (!r.ok) throw new Error(`GET ${path} failed: ${r.status}`);
  return r.json();
}

async function apiPost(path, body) {
  const r = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) {
    const txt = await r.text().catch(() => "");
    throw new Error(`POST ${path} failed: ${r.status} ${txt}`);
  }
  return r.json().catch(() => ({}));
}

function formatPills(alert) {
  const sym = alert?.trade?.symbol ?? "RAW";
  const qty = alert?.trade?.quantity;
  const price = alert?.trade?.entryPrice;

  const pills = [{ label: `Symbol: ${sym}` }];
  if (qty != null) pills.push({ label: `Qty: ${qty}` });
  if (price != null) pills.push({ label: `Price: ${price}` });
  pills.push({ label: `Type: ${alert?.type ?? "?"}` });
  return pills;
}

function copyToClipboard(text) {
  const t = text ?? "";
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(t);

  // fallback
  return new Promise((resolve, reject) => {
    try {
      const ta = document.createElement("textarea");
      ta.value = t;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      resolve();
    } catch (e) {
      reject(e);
    }
  });
}

export default function App() {
  const [alerts, setAlerts] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selected, setSelected] = useState(null);

  const [editedText, setEditedText] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");

  const sseRef = useRef(null);

  const filteredAlerts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return alerts;

    return alerts.filter((a) => {
      const hay = [
        a.channelName,
        a.when,
        a.type,
        a.trade?.symbol,
        a.trade?.strategy,
        a.rawText,
        a.ticketText,
        a.editedText,
      ]
        .filter(Boolean)
        .join(" | ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [alerts, search]);

  async function loadAlerts() {
    const items = await apiGet("/api/alerts");
    setAlerts(items);
    // Auto-select first item if none selected
    if (!selectedId && items.length > 0) setSelectedId(items[0].id);
  }

  async function loadOne(id) {
    if (!id) return;
    const a = await apiGet(`/api/alerts/${id}`);
    setSelected(a);
    setEditedText(a.editedText ?? a.rawText ?? "");
  }

  useEffect(() => {
    (async () => {
      try {
        setStatus("Loading alerts...");
        await loadAlerts();
        setStatus("");
      } catch (e) {
        setStatus(String(e?.message || e));
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    (async () => {
      try {
        if (!selectedId) return;
        setStatus("Loading alert...");
        await loadOne(selectedId);
        setStatus("");
      } catch (e) {
        setStatus(String(e?.message || e));
      }
    })();
  }, [selectedId]);

  // Live updates via SSE
  useEffect(() => {
    try {
      const evt = new EventSource("/api/events");
      sseRef.current = evt;

      evt.onmessage = async (e) => {
        try {
          const msg = JSON.parse(e.data);
          if (["new_alert", "edit_alert", "reparse_alert", "clear_alerts"].includes(msg.type)) {
            await loadAlerts();
            if (selectedId) await loadOne(selectedId);
          }
        } catch {
          // ignore malformed
        }
      };

      evt.onerror = () => {
        // SSE can auto-reconnect; keep it simple
      };

      return () => evt.close();
    } catch {
      return undefined;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  async function onSave() {
    if (!selectedId) return;
    try {
      setStatus("Saving...");
      await apiPost(`/api/alerts/${selectedId}/edit`, { editedText });
      setStatus("Saved.");
      await loadOne(selectedId);
      setTimeout(() => setStatus(""), 800);
    } catch (e) {
      setStatus(String(e?.message || e));
    }
  }

  async function onReparse() {
    if (!selectedId) return;
    try {
      setStatus("Re-parsing...");
      await apiPost(`/api/alerts/${selectedId}/reparse`);
      setStatus("Re-parsed.");
      await loadOne(selectedId);
      await loadAlerts();
      setTimeout(() => setStatus(""), 800);
    } catch (e) {
      setStatus(String(e?.message || e));
    }
  }

  async function onCopyTicket() {
    const t = selected?.ticketText ?? "";
    await copyToClipboard(t);
    setStatus("Copied ticket.");
    setTimeout(() => setStatus(""), 800);
  }

  async function onCopyRaw() {
    const t = selected?.rawText ?? "";
    await copyToClipboard(t);
    setStatus("Copied raw.");
    setTimeout(() => setStatus(""), 800);
  }

  async function onCopyEdited() {
    await copyToClipboard(editedText ?? "");
    setStatus("Copied edited.");
    setTimeout(() => setStatus(""), 800);
  }

  const pills = formatPills(selected);

  return (
    <div className="app">
      <header className="header">
        <div>
          <div className="title">Telegram Alerts Dashboard</div>
          <div className="subtitle">React UI — backed by your Node API</div>
        </div>

        <div className="headerRight">
          <input
            className="search"
            placeholder="Search (symbol, channel, text...)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn" onClick={() => loadAlerts()}>
            Refresh
          </button>
        </div>
      </header>

      <div className="body">
        {/* Left pane */}
        <aside className="left">
          <div className="leftHeader">
            <div className="count">{filteredAlerts.length} alerts</div>
            <div className="small">Click one to view/edit</div>
          </div>

          <div className="list">
            {filteredAlerts.map((a) => {
              const active = a.id === selectedId;
              const sym = a.trade?.symbol ?? "RAW";
              const strat = a.trade?.strategy ?? "";
              return (
                <div
                  key={a.id}
                  className={`item ${active ? "active" : ""}`}
                  onClick={() => setSelectedId(a.id)}
                >
                  <div className="itemTop">
                    <div className="itemTitle">{a.channelName}</div>
                    <div className="itemWhen">{a.when}</div>
                  </div>
                  <div className="itemMeta">
                    <span className="chip">{sym}</span>
                    {strat ? <span className="chip chipSoft">{strat}</span> : null}
                    <span className="chip chipSoft">{a.type}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Right pane */}
        <main className="right">
          {!selected ? (
            <div className="empty">Select an alert.</div>
          ) : (
            <>
              <div className="panel">
                <div className="panelTitleRow">
                  <div>
                    <div className="panelTitle">{selected.channelName}</div>
                    <div className="panelSub">{selected.when}</div>
                  </div>

                  <div className="actions">
                    <button className="btn" onClick={onCopyTicket}>
                      Copy Ticket
                    </button>
                    <button className="btn" onClick={onCopyRaw}>
                      Copy Raw
                    </button>
                    <button className="btn" onClick={onCopyEdited}>
                      Copy Edited
                    </button>
                  </div>
                </div>

                <div className="pillRow">
                  {pills.map((p, i) => (
                    <span key={i} className="pill">
                      {p.label}
                    </span>
                  ))}
                </div>

                <div className="split">
                  <div className="box">
                    <div className="boxTitle">Order Ticket</div>
                    <pre className="pre">{selected.ticketText ?? ""}</pre>
                  </div>
                </div>
              </div>

              <div className="panel">
                <div className="panelTitleRow">
                  <div>
                    <div className="panelTitle">Edit / Override</div>
                    <div className="panelSub">
                      This edits your local copy. Re-Parse uses the edited text.
                    </div>
                  </div>

                  <div className="actions">
                    <button className="btnPrimary" onClick={onSave}>
                      Save
                    </button>
                    <button className="btnPrimary" onClick={onReparse}>
                      Re-Parse
                    </button>
                  </div>
                </div>

                <textarea
                  className="textarea"
                  value={editedText}
                  onChange={(e) => setEditedText(e.target.value)}
                />

                {status ? <div className="status">{status}</div> : null}
              </div>
            </>
          )}
        </main>
      </div>

      <footer className="footer">
        <span className="dot" /> Live updates via SSE. API: <code>/api/*</code>
      </footer>
    </div>
  );
}
