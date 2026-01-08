// import "dotenv/config"; // optional if you use .env
// import { TelegramClient } from "telegram";
// import { StringSession } from "telegram/sessions/index.js";
// import { NewMessage } from "telegram/events/index.js";
// import readline from "node:readline/promises";
// import { stdin, stdout } from "node:process";

// // =====================
// // ENV
// // =====================
// const apiId = Number(process.env.TG_API_ID);
// const apiHash = process.env.TG_API_HASH;
// const stringSession = new StringSession(process.env.TG_SESSION || "");

// if (!apiId || !apiHash) {
//   console.error("❌ Missing TG_API_ID or TG_API_HASH");
//   process.exit(1);
// }

// // =====================
// // CHANNEL ALLOWLIST (PRIVATE CHANNEL IDs)
// // =====================
// const ALLOWED_CHAT_IDS = new Set([
//   2566765549n, // Farid Channel
//   2393673396n, // Kane Shieh All Access
// ]);

// // =====================
// // READLINE (only used if session is missing)
// // =====================
// const rl = readline.createInterface({ input: stdin, output: stdout });
// async function ask(q) {
//   return (await rl.question(q)).trim();
// }

// // =====================
// // TRADE PARSER
// // =====================
// function parseTradeMessage(text) {
//   const get = (re) => {
//     const m = text.match(re);
//     return m ? m[1].trim() : null;
//   };

//   const symbol = get(/^Symbol:\s*(.+)$/m);
//   if (!symbol) return null; // not a trade alert

//   const strategy = get(/^Strategy:\s*(.+)$/m);
//   const expiration = get(/^Expiration:\s*(.+)$/m);
//   const entryPriceRaw = get(/^Entry Price:\s*\$?([\d.]+)$/m);
//   const quantityRaw = get(/^Quantity:\s*(\d+)$/m);
//   const detailsRaw = get(/^Details:\s*(.+)$/m);

//   return {
//     symbol,
//     strategy,
//     expiration,
//     entryPrice: entryPriceRaw ? Number(entryPriceRaw) : null,
//     quantity: quantityRaw ? Number(quantityRaw) : null,
//     detailsRaw,
//   };
// }

// // =====================
// // MAIN
// // =====================
// async function main() {
//   console.log("✅ Starting Telegram listener...");

//   const client = new TelegramClient(stringSession, apiId, apiHash, {
//     connectionRetries: 5,
//     useWSS: true, // IMPORTANT: works on your network
//   });

//   await client.start({
//     phoneNumber: async () => {
//       let p = await ask("📱 Phone number (E.164, +1516...): ");
//       p = p.replace(/[^\d+]/g, "");
//       if (!p.startsWith("+")) p = "+" + p;
//       return p;
//     },
//     phoneCode: async () => await ask("🔑 Code you received: "),
//     password: async () => await ask("🔐 2FA password (if enabled): "),
//     onError: (err) => console.error("Login error:", err),
//   });

//   rl.close();

//   // Save session once (already done for you, but harmless to print)
//   const sessionStr = client.session.save();
//   if (!process.env.TG_SESSION) {
//     console.log("\n===== SAVE THIS SESSION STRING (KEEP SECRET) =====\n");
//     console.log(sessionStr);
//     console.log("\n=================================================\n");
//   }

//   console.log("👂 Listening for new messages...");

//   // =====================
//   // MESSAGE HANDLER
//   // =====================
//   client.addEventHandler(async (event) => {
//     const msg = event.message;
//     if (!msg) return;

//     const chat = await msg.getChat();
//     const chatId = chat?.id?.value ?? chat?.id;

//     // Only allow your channels
//     if (!ALLOWED_CHAT_IDS.has(chatId)) return;

//     const text = msg.message ?? "";

//     // Parse trade
//     const trade = parseTradeMessage(text);
//     if (!trade) return;

//     const when =
//       typeof msg.date?.toISOString === "function"
//         ? msg.date.toISOString()
//         : String(msg.date);

//     console.log("\n================ TRADE ALERT ================");
//     console.log(`Time:        ${when}`);
//     console.log(`Channel:     ${chat?.title}`);
//     console.log("--------------------------------------------");
//     console.log(`Symbol:      ${trade.symbol}`);
//     console.log(`Strategy:    ${trade.strategy}`);
//     console.log(`Expiration:  ${trade.expiration}`);
//     console.log(`EntryPrice:  ${trade.entryPrice}`);
//     console.log(`Quantity:    ${trade.quantity}`);
//     console.log(`DetailsRaw:  ${trade.detailsRaw}`);
//     console.log("--------------------------------------------");
//     console.log("FULL MESSAGE:");
//     console.log(text);
//     console.log("============================================\n");
//   }, new NewMessage({}));

//   // keep process alive
//   await new Promise(() => {});
// }

// main().catch((e) => {
//   console.error("❌ Fatal:", e);
//   process.exit(1);
// });







// import "dotenv/config"; // optional if you use .env
// import { TelegramClient } from "telegram";
// import { StringSession } from "telegram/sessions/index.js";
// import { NewMessage } from "telegram/events/index.js";
// import readline from "node:readline/promises";
// import { stdin, stdout } from "node:process";

// // =====================
// // ENV
// // =====================
// const apiId = Number(process.env.TG_API_ID);
// const apiHash = process.env.TG_API_HASH;
// const stringSession = new StringSession(process.env.TG_SESSION || "");

// if (!apiId || !apiHash) {
//   console.error("❌ Missing TG_API_ID or TG_API_HASH");
//   process.exit(1);
// }

// // =====================
// // CHANNEL ALLOWLIST (PRIVATE CHANNEL IDs)
// // =====================
// const ALLOWED_CHAT_IDS = new Set([
//   2566765549n, // Farid Channel
//   2393673396n, // Kane Shieh All Access
// ]);

// // =====================
// // READLINE (only used if session is missing)
// // =====================
// const rl = readline.createInterface({ input: stdin, output: stdout });
// async function ask(q) {
//   return (await rl.question(q)).trim();
// }

// // =====================
// // PARSERS
// // =====================

// /**
//  * Parse "Instructions:" block into legs.
//  *You showed messages like:
//  * Instructions:
//  * BTO 1 XSP 690 C
//  * STO 2 XSP 693 C
//  * BTO 1 XSP 696 C
//  */
// function parseInstructionLegs(text) {
//   const lines = text.split(/\r?\n/);
//   const startIdx = lines.findIndex(
//     (l) => l.trim().toLowerCase() === "instructions:"
//   );
//   if (startIdx === -1) return [];

//   const legs = [];
//   for (let i = startIdx + 1; i < lines.length; i++) {
//     const line = lines[i].trim();
//     if (!line) continue;

//     // Stop when the message moves past the instructions section
//     if (/^view on\b/i.test(line)) break;

//     // BTO 1 XSP 690 C
//     const m = line.match(
//       /^(BTO|STO)\s+(\d+)\s+([A-Z.]+)\s+(\d+(?:\.\d+)?)\s+(C|P)\b/i
//     );
//     if (!m) continue;

//     legs.push({
//       action: m[1].toUpperCase(),       // BTO / STO
//       qty: Number(m[2]),                // 1 / 2 / ...
//       symbol: m[3].toUpperCase(),       // XSP
//       strike: Number(m[4]),             // 690 / 693 / ...
//       right: m[5].toUpperCase(),        // C / P
//     });
//   }

//   return legs;
// }

// function parseTradeMessage(text) {
//   const get = (re) => {
//     const m = text.match(re);
//     return m ? m[1].trim() : null;
//   };

//   const symbol = get(/^Symbol:\s*(.+)$/m);
//   if (!symbol) return null; // not a trade alert

//   const strategy = get(/^Strategy:\s*(.+)$/m);
//   const expiration = get(/^Expiration:\s*(.+)$/m);
//   const entryPriceRaw = get(/^Entry Price:\s*\$?([\d.]+)$/m);
//   const quantityRaw = get(/^Quantity:\s*(\d+)$/m);
//   const detailsRaw = get(/^Details:\s*(.+)$/m);

//   const legs = parseInstructionLegs(text);

//   return {
//     symbol,
//     strategy,
//     expiration,
//     entryPrice: entryPriceRaw ? Number(entryPriceRaw) : null,
//     quantity: quantityRaw ? Number(quantityRaw) : null,
//     detailsRaw,
//     legs,
//   };
// }

// /**
//  * Builds a copy/paste-friendly “ticket” for manual TOS entry.
//  * (Not an API order; just a formatted instruction block.)
//  */
// function formatOrderTicket(trade, channelName) {
//   const expiry = trade.expiration || "(unknown expiry)";
//   const qty = trade.quantity ?? "(unknown qty)";

//   const debitCredit =
//     trade.entryPrice == null
//       ? ""
//       : `Limit: ${trade.entryPrice} (${trade.entryPrice >= 0 ? "Debit" : "Credit"})`;

//   const legsText = (trade.legs || [])
//     .map((l) => {
//       // + for buy, - for sell (helpful when reading fast)
//       const sign = l.action === "BTO" ? "+" : "-";
//       return `${l.action} ${sign}${l.qty} ${l.symbol} ${l.strike}${l.right}`;
//     })
//     .join("\n");

//   return [
//     `${trade.symbol} — ${trade.strategy || ""}`.trim(),
//     `Expiration: ${expiry}`,
//     `Qty: ${qty}`,
//     debitCredit,
//     trade.detailsRaw ? `Details: ${trade.detailsRaw}` : "",
//     "Legs:",
//     legsText || "(no legs parsed)",
//     channelName ? `Source: ${channelName}` : "",
//   ]
//     .filter(Boolean)
//     .join("\n");
// }

// // =====================
// // MAIN
// // =====================
// async function main() {
//   console.log("✅ Starting Telegram listener...");

//   const client = new TelegramClient(stringSession, apiId, apiHash, {
//     connectionRetries: 5,
//     useWSS: true, // IMPORTANT: works on your network
//   });

//   await client.start({
//     phoneNumber: async () => {
//       let p = await ask("📱 Phone number (E.164, +1516...): ");
//       p = p.replace(/[^\d+]/g, "");
//       if (!p.startsWith("+")) p = "+" + p;
//       return p;
//     },
//     phoneCode: async () => await ask("🔑 Code you received: "),
//     password: async () => await ask("🔐 2FA password (if enabled): "),
//     onError: (err) => console.error("Login error:", err),
//   });

//   rl.close();

//   // Save session once (already done for you, but harmless to print)
//   const sessionStr = client.session.save();
//   if (!process.env.TG_SESSION) {
//     console.log("\n===== SAVE THIS SESSION STRING (KEEP SECRET) =====\n");
//     console.log(sessionStr);
//     console.log("\n=================================================\n");
//   }

//   console.log("👂 Listening for new messages...");

//   client.addEventHandler(
//     async (event) => {
//       const msg = event.message;
//       if (!msg) return;

//       const chat = await msg.getChat();
//       const chatId = chat?.id?.value ?? chat?.id;

//       // Only allow your channels
//       if (!ALLOWED_CHAT_IDS.has(chatId)) return;

//       const text = msg.message ?? "";

//       // Parse trade
//       const trade = parseTradeMessage(text);
//       if (!trade) return;

//       const when =
//         typeof msg.date?.toISOString === "function"
//           ? msg.date.toISOString()
//           : String(msg.date);

//       const channelName = chat?.title || String(chatId);
//       const ticketText = formatOrderTicket(trade, channelName);

//       console.log("\n================ TRADE ALERT ================");
//       console.log(`Time:        ${when}`);
//       console.log(`Channel:     ${channelName}`);
//       console.log("--------------------------------------------");
//       console.log(`Symbol:      ${trade.symbol}`);
//       console.log(`Strategy:    ${trade.strategy}`);
//       console.log(`Expiration:  ${trade.expiration}`);
//       console.log(`EntryPrice:  ${trade.entryPrice}`);
//       console.log(`Quantity:    ${trade.quantity}`);
//       console.log(`DetailsRaw:  ${trade.detailsRaw}`);
//       console.log(`LegsParsed:  ${trade.legs?.length || 0}`);
//       console.log("--------------------------------------------");
//       console.log("ORDER TICKET (copy/paste):");
//       console.log(ticketText);
//       console.log("--------------------------------------------");
//       console.log("FULL MESSAGE:");
//       console.log(text);
//       console.log("============================================\n");
//     },
//     new NewMessage({})
//   );

//   // keep process alive
//   await new Promise(() => {});
// }

// main().catch((e) => {
//   console.error("❌ Fatal:", e);
//   process.exit(1);
// });










// import "dotenv/config";
// import express from "express";
// import fs from "node:fs";
// import path from "node:path";
// import { fileURLToPath } from "node:url";

// import { TelegramClient } from "telegram";
// import { StringSession } from "telegram/sessions/index.js";
// import { NewMessage } from "telegram/events/index.js";
// import readline from "node:readline/promises";
// import { stdin, stdout } from "node:process";

// // =====================
// // ENV
// // =====================
// const apiId = Number(process.env.TG_API_ID);
// const apiHash = process.env.TG_API_HASH;
// const stringSession = new StringSession(process.env.TG_SESSION || "");

// if (!apiId || !apiHash) {
//   console.error("❌ Missing TG_API_ID or TG_API_HASH");
//   process.exit(1);
// }

// // =====================
// // CHANNEL ALLOWLIST (PRIVATE CHANNEL IDs)
// // =====================
// const ALLOWED_CHAT_IDS = new Set([
//   2566765549n, // Farid Channel
//   2393673396n, // Kane Shieh All Access
// ]);

// // =====================
// // READLINE (only used if TG_SESSION missing)
// // =====================
// const rl = readline.createInterface({ input: stdin, output: stdout });
// async function ask(q) {
//   return (await rl.question(q)).trim();
// }

// // =====================
// // PARSERS
// // =====================
// function parseInstructionLegs(text) {
//   const lines = text.split(/\r?\n/);
//   const startIdx = lines.findIndex((l) => l.trim().toLowerCase() === "instructions:");
//   if (startIdx === -1) return [];

//   const legs = [];
//   for (let i = startIdx + 1; i < lines.length; i++) {
//     const line = lines[i].trim();
//     if (!line) continue;
//     if (/^view on\b/i.test(line)) break;

//     // BTO 1 XSP 690 C
//     const m = line.match(/^(BTO|STO)\s+(\d+)\s+([A-Z.]+)\s+(\d+(?:\.\d+)?)\s+(C|P)\b/i);
//     if (!m) continue;

//     legs.push({
//       action: m[1].toUpperCase(),
//       qty: Number(m[2]),
//       symbol: m[3].toUpperCase(),
//       strike: Number(m[4]),
//       right: m[5].toUpperCase(),
//     });
//   }
//   return legs;
// }

// function parseTradeMessage(text) {
//   const get = (re) => {
//     const m = text.match(re);
//     return m ? m[1].trim() : null;
//   };

//   const symbol = get(/^Symbol:\s*(.+)$/m);
//   if (!symbol) {
//     return {
//       type: "raw",
//       rawText: text,
//     };
//   }

//   const strategy = get(/^Strategy:\s*(.+)$/m);
//   const expiration = get(/^Expiration:\s*(.+)$/m);
//   const entryPriceRaw = get(/^Entry Price:\s*\$?([\d.]+)$/m);
//   const quantityRaw = get(/^Quantity:\s*(\d+)$/m);
//   const detailsRaw = get(/^Details:\s*(.+)$/m);

//   const legs = parseInstructionLegs(text);

//   return {
//     symbol,
//     strategy,
//     expiration,
//     entryPrice: entryPriceRaw ? Number(entryPriceRaw) : null,
//     quantity: quantityRaw ? Number(quantityRaw) : null,
//     detailsRaw,
//     legs,
//   };
// }

// function formatOrderTicket(trade, channelName) {
//   const expiry = trade.expiration || "(unknown expiry)";
//   const qty = trade.quantity ?? "(unknown qty)";
//   const priceLine =
//     trade.entryPrice == null
//       ? ""
//       : `Limit: ${trade.entryPrice} (${trade.entryPrice >= 0 ? "Debit" : "Credit"})`;

//   const legsText = (trade.legs || [])
//     .map((l) => {
//       const sign = l.action === "BTO" ? "+" : "-";
//       return `${l.action} ${sign}${l.qty} ${l.symbol} ${l.strike}${l.right}`;
//     })
//     .join("\n");

//   return [
//     `${trade.symbol} — ${trade.strategy || ""}`.trim(),
//     `Expiration: ${expiry}`,
//     `Qty: ${qty}`,
//     priceLine,
//     trade.detailsRaw ? `Details: ${trade.detailsRaw}` : "",
//     "Legs:",
//     legsText || "(no legs parsed)",
//     channelName ? `Source: ${channelName}` : "",
//   ]
//     .filter(Boolean)
//     .join("\n");
// }

// // =====================
// // STORAGE + LIVE STREAM
// // =====================
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);
// const ALERTS_PATH = path.join(__dirname, "alerts.json");

// let alerts = [];
// try {
//   if (fs.existsSync(ALERTS_PATH)) {
//     alerts = JSON.parse(fs.readFileSync(ALERTS_PATH, "utf8"));
//   }
// } catch {
//   alerts = [];
// }

// function persistAlerts() {
//   try {
//     fs.writeFileSync(ALERTS_PATH, JSON.stringify(alerts.slice(0, 500), null, 2));
//   } catch (e) {
//     console.error("⚠️ Could not write alerts.json:", e?.message || e);
//   }
// }

// const sseClients = new Set();
// function sseBroadcast(obj) {
//   const data = `data: ${JSON.stringify(obj)}\n\n`;
//   for (const res of sseClients) res.write(data);
// }

// // =====================
// // UI SERVER
// // =====================
// function startUiServer(port = 3000) {
//   const app = express();
//   app.use(express.json());

//   app.get("/", (_req, res) => {
//     res.type("html").send(`<!doctype html>
// <html>
// <head>
//   <meta charset="utf-8" />
//   <title>Telegram Alerts Dashboard</title>
//   <style>
//     body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; margin: 20px; }
//     .row { border: 1px solid #ddd; border-radius: 10px; padding: 12px; margin: 10px 0; }
//     .meta { color: #555; font-size: 12px; margin-bottom: 8px; }
//     pre { background: #f7f7f7; padding: 10px; border-radius: 8px; overflow: auto; }
//     button { padding: 6px 10px; margin-right: 8px; cursor: pointer; }
//     .pill { display:inline-block; padding:2px 8px; border:1px solid #ddd; border-radius:999px; font-size:12px; margin-left:6px; }
//     .grid { display:grid; grid-template-columns: 1fr; gap: 10px; }
//   </style>
// </head>
// <body>
//   <h2>Telegram Alerts Dashboard <span class="pill" id="count"></span></h2>
//   <div class="meta">Local UI. Manual trading workflow: Copy ticket → enter in ThinkOrSwim.</div>

//   <div id="list" class="grid"></div>

// <script>
//   const elList = document.getElementById("list");
//   const elCount = document.getElementById("count");

//   function esc(s){ return (s ?? "").toString().replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

//   function render(items) {
//     elCount.textContent = items.length + " alerts";
//     elList.innerHTML = items.map(a => {
//       const title = esc(a.channelName);
//       const when = esc(a.when);
//       const sym = esc(a.trade?.symbol);
//       const strat = esc(a.trade?.strategy);
//       const price = a.trade?.entryPrice ?? "";
//       const qty = a.trade?.quantity ?? "";
//       return \`
//         <div class="row">
//           <div class="meta">
//             <b>\${title}</b> • \${when}
//             <span class="pill">Symbol: \${sym}</span>
//             <span class="pill">Qty: \${esc(qty)}</span>
//             <span class="pill">Price: \${esc(price)}</span>
//           </div>

//           <div><b>Strategy:</b> \${strat}</div>

//           <div style="margin-top:8px;">
//             <button onclick="copyText(\${JSON.stringify(a.ticketText)})">Copy Order Ticket</button>
//             <button onclick="copyText(\${JSON.stringify(a.text)})">Copy Full Message</button>
//           </div>

//           <pre>\${esc(a.ticketText)}</pre>
//         </div>\`;
//     }).join("");
//   }

//   async function copyText(txt) {
//     try {
//       await navigator.clipboard.writeText(txt);
//       alert("Copied!");
//     } catch (e) {
//       // fallback
//       const ta = document.createElement("textarea");
//       ta.value = txt;
//       document.body.appendChild(ta);
//       ta.select();
//       document.execCommand("copy");
//       ta.remove();
//       alert("Copied!");
//     }
//   }

//   async function load() {
//     const r = await fetch("/alerts");
//     const items = await r.json();
//     render(items);
//   }

//   // Live updates
//   const evt = new EventSource("/events");
//   evt.onmessage = (e) => {
//     const msg = JSON.parse(e.data);
//     if (msg.type === "new_alert") load();
//   };

//   load();
// </script>
// </body>
// </html>`);
//   });

//   app.get("/alerts", (_req, res) => {
//     res.json(alerts);
//   });

//   // Server-sent events for live refresh
//   app.get("/events", (req, res) => {
//     res.setHeader("Content-Type", "text/event-stream");
//     res.setHeader("Cache-Control", "no-cache");
//     res.setHeader("Connection", "keep-alive");
//     res.flushHeaders?.();

//     sseClients.add(res);
//     req.on("close", () => sseClients.delete(res));
//     res.write(`data: ${JSON.stringify({ type: "hello" })}\n\n`);
//   });

//   app.listen(port, () => {
//     console.log(`🖥️ UI running: http://localhost:${port}`);
//   });
// }

// // =====================
// // TELEGRAM LISTENER
// // =====================
// async function startTelegram() {
//   console.log("✅ Starting Telegram listener...");

//   const client = new TelegramClient(stringSession, apiId, apiHash, {
//     connectionRetries: 5,
//     useWSS: true, // this is what worked for you
//   });

//   await client.start({
//     phoneNumber: async () => {
//       let p = await ask("📱 Phone number (E.164, +1516...): ");
//       p = p.replace(/[^\d+]/g, "");
//       if (!p.startsWith("+")) p = "+" + p;
//       return p;
//     },
//     phoneCode: async () => await ask("🔑 Code you received: "),
//     password: async () => await ask("🔐 2FA password (if enabled): "),
//     onError: (err) => console.error("Login error:", err),
//   });

//   rl.close();

//   if (!process.env.TG_SESSION) {
//     const sessionStr = client.session.save();
//     console.log("\n===== SAVE THIS SESSION STRING (KEEP SECRET) =====\n");
//     console.log(sessionStr);
//     console.log("\n=================================================\n");
//   }

//   console.log("👂 Listening for new messages...");

//   client.addEventHandler(async (event) => {
//     const msg = event.message;
//     if (!msg) return;

//     const chat = await msg.getChat();
//     const chatId = chat?.id?.value ?? chat?.id;

//     if (!ALLOWED_CHAT_IDS.has(chatId)) return;

//     const text = msg.message ?? "";
//     const trade = parseTradeMessage(text);
//     if (!trade) return;

//     const when =
//       typeof msg.date?.toISOString === "function"
//         ? msg.date.toISOString()
//         : String(msg.date);

//     const channelName = chat?.title || String(chatId);
//     const ticketText = formatOrderTicket(trade, channelName);

//     const alertObj = {
//       id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
//       when,
//       channelName,
//       chatId: chatId?.toString?.() ?? String(chatId),
//       trade,
//       ticketText,
//       text,
//     };

//     // keep newest first
//     alerts.unshift(alertObj);
//     alerts = alerts.slice(0, 500);
//     persistAlerts();
//     sseBroadcast({ type: "new_alert", id: alertObj.id });

//     // still log to terminal
//     console.log("\n================ TRADE ALERT ================");
//     console.log(`Time:    ${when}`);
//     console.log(`Channel: ${channelName}`);
//     console.log("--------------------------------------------");
//     console.log(ticketText);
//     console.log("============================================\n");
//   }, new NewMessage({}));
// }

// // =====================
// // BOOT
// // =====================
// startUiServer(3000);
// startTelegram().catch((e) => {
//   console.error("❌ Fatal:", e);
//   process.exit(1);
// });









// import "dotenv/config";
// import express from "express";
// import fs from "node:fs";
// import path from "node:path";
// import { fileURLToPath } from "node:url";

// import { TelegramClient } from "telegram";
// import { StringSession } from "telegram/sessions/index.js";
// import { NewMessage } from "telegram/events/index.js";
// import readline from "node:readline/promises";
// import { stdin, stdout } from "node:process";

// // =====================
// // ENV
// // =====================
// const apiId = Number(process.env.TG_API_ID);
// const apiHash = process.env.TG_API_HASH;
// const stringSession = new StringSession(process.env.TG_SESSION || "");

// if (!apiId || !apiHash) {
//   console.error("❌ Missing TG_API_ID or TG_API_HASH (set env vars or .env).");
//   process.exit(1);
// }

// // =====================
// // ALLOWLIST (PRIVATE CHAT IDS)
// // IMPORTANT: use STRING IDs (avoids BigInt JSON issues)
// // Put the IDs you printed earlier (e.g. 2566765549) as strings.
// // =====================
// const ALLOWED_CHAT_IDS = new Set([
//   "2566765549", // Farid Channel
//   "2393673396", // Kane Shieh All Access
// ]);

// // =====================
// // READLINE (only used if TG_SESSION missing)
// // =====================
// const rl = readline.createInterface({ input: stdin, output: stdout });
// async function ask(q) {
//   return (await rl.question(q)).trim();
// }

// // =====================
// // HELPERS
// // =====================
// function normalizeChatId(chat) {
//   // GramJS chat.id can be an Integer object with .value (BigInt)
//   // or sometimes just a number/BigInt
//   try {
//     const raw = chat?.id?.value ?? chat?.id;
//     if (typeof raw === "bigint") return raw.toString();
//     if (typeof raw === "number") return String(raw);
//     if (typeof raw === "string") return raw;
//     if (raw && typeof raw.toString === "function") return raw.toString();
//   } catch {}
//   return null;
// }

// // =====================
// // PARSERS
// // =====================
// function parseInstructionLegs(text) {
//   const lines = text.split(/\r?\n/);
//   const startIdx = lines.findIndex((l) => l.trim().toLowerCase() === "instructions:");
//   if (startIdx === -1) return [];

//   const legs = [];
//   for (let i = startIdx + 1; i < lines.length; i++) {
//     const line = lines[i].trim();
//     if (!line) continue;
//     if (/^view on\b/i.test(line)) break;

//     // Example: BTO 1 XSP 690 C
//     const m = line.match(/^(BTO|STO)\s+(\d+)\s+([A-Z.]+)\s+(\d+(?:\.\d+)?)\s+(C|P)\b/i);
//     if (!m) continue;

//     legs.push({
//       action: m[1].toUpperCase(),
//       qty: Number(m[2]),
//       symbol: m[3].toUpperCase(),
//       strike: Number(m[4]),
//       right: m[5].toUpperCase(),
//     });
//   }
//   return legs;
// }

// // Always returns an object:
// // - { type: "trade", trade: {...}, rawText }
// // - { type: "raw", rawText }
// function parseTradeMessage(text) {
//   const get = (re) => {
//     const m = text.match(re);
//     return m ? m[1].trim() : null;
//   };

//   const symbol = get(/^Symbol:\s*(.+)$/m);

//   // Not structured trade → raw
//   if (!symbol) {
//     return { type: "raw", rawText: text };
//   }

//   const strategy = get(/^Strategy:\s*(.+)$/m);
//   const expiration = get(/^Expiration:\s*(.+)$/m);
//   const entryPriceRaw = get(/^Entry Price:\s*\$?([\d.]+)$/m);
//   const quantityRaw = get(/^Quantity:\s*(\d+)$/m);
//   const detailsRaw = get(/^Details:\s*(.+)$/m);

//   const legs = parseInstructionLegs(text);

//   return {
//     type: "trade",
//     trade: {
//       symbol,
//       strategy,
//       expiration,
//       entryPrice: entryPriceRaw ? Number(entryPriceRaw) : null,
//       quantity: quantityRaw ? Number(quantityRaw) : null,
//       detailsRaw,
//       legs,
//     },
//     rawText: text,
//   };
// }

// function formatOrderTicket(trade, channelName) {
//   const expiry = trade.expiration || "(unknown expiry)";
//   const qty = trade.quantity ?? "(unknown qty)";
//   const title = `${trade.symbol} — ${trade.strategy || ""}`.trim();

//   const legsText = (trade.legs || [])
//     .map((l) => `${l.action} ${l.qty} ${l.symbol} ${l.strike} ${l.right}`)
//     .join("\n");

//   const priceLine =
//     trade.entryPrice == null ? "" : `Entry Price: ${trade.entryPrice}`;

//   return [
//     title,
//     `Expiration: ${expiry}`,
//     `Qty: ${qty}`,
//     priceLine,
//     trade.detailsRaw ? `Details: ${trade.detailsRaw}` : "",
//     "Legs:",
//     legsText || "(no legs parsed)",
//     channelName ? `Source: ${channelName}` : "",
//   ]
//     .filter(Boolean)
//     .join("\n");
// }

// // =====================
// // STORAGE + LIVE STREAM
// // =====================
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);
// const ALERTS_PATH = path.join(__dirname, "alerts.json");

// let alerts = [];
// try {
//   if (fs.existsSync(ALERTS_PATH)) {
//     alerts = JSON.parse(fs.readFileSync(ALERTS_PATH, "utf8"));
//   }
// } catch {
//   alerts = [];
// }

// function persistAlerts() {
//   try {
//     fs.writeFileSync(ALERTS_PATH, JSON.stringify(alerts.slice(0, 500), null, 2));
//   } catch (e) {
//     console.error("⚠️ Could not write alerts.json:", e?.message || e);
//   }
// }

// const sseClients = new Set();
// function sseBroadcast(obj) {
//   const data = `data: ${JSON.stringify(obj)}\n\n`;
//   for (const res of sseClients) res.write(data);
// }

// // =====================
// // UI SERVER
// // =====================
// function startUiServer(port = 3000) {
//   const app = express();
//   app.use(express.json());

//   app.get("/", (_req, res) => {
//     res.type("html").send(`<!doctype html>
// <html>
// <head>
//   <meta charset="utf-8" />
//   <title>Telegram Alerts Dashboard</title>
//   <style>
//     body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; margin: 20px; }
//     .row { border: 1px solid #ddd; border-radius: 12px; padding: 12px; margin: 10px 0; cursor: pointer; }
//     .row:hover { box-shadow: 0 1px 10px rgba(0,0,0,0.06); }
//     .meta { color: #555; font-size: 12px; margin-bottom: 8px; }
//     pre { background: #f7f7f7; padding: 10px; border-radius: 10px; overflow: auto; white-space: pre-wrap; }
//     button { padding: 7px 12px; margin-right: 8px; cursor: pointer; }
//     .pill { display:inline-block; padding:2px 10px; border:1px solid #ddd; border-radius:999px; font-size:12px; margin-left:6px; }
//     .grid { display:grid; grid-template-columns: 1fr; gap: 10px; }
//     textarea { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace; }
//   </style>
// </head>
// <body>
//   <h2>Telegram Alerts Dashboard <span class="pill" id="count"></span></h2>
//   <div class="meta">Local UI. Click an alert to expand + edit. Manual workflow: Copy ticket → enter in ThinkOrSwim.</div>

//   <div id="list" class="grid"></div>

// <script>
//   const elList = document.getElementById("list");
//   const elCount = document.getElementById("count");

//   function esc(s){ return (s ?? "").toString().replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

//   async function copyText(txt) {
//     try {
//       await navigator.clipboard.writeText(txt);
//       alert("Copied!");
//     } catch {
//       const ta = document.createElement("textarea");
//       ta.value = txt;
//       document.body.appendChild(ta);
//       ta.select();
//       document.execCommand("copy");
//       ta.remove();
//       alert("Copied!");
//     }
//   }

//   function toggle(id){
//     const d = document.getElementById("details-" + id);
//     if (!d) return;
//     d.style.display = (d.style.display === "none") ? "block" : "none";
//   }

//   async function saveEdit(id){
//     const ta = document.getElementById("edit-" + id);
//     const editedText = ta ? ta.value : "";
//     await fetch(\`/alerts/\${id}/edit\`, {
//       method:"POST",
//       headers:{ "Content-Type":"application/json" },
//       body: JSON.stringify({ editedText })
//     });
//     alert("Saved");
//     await load();
//   }

//   async function reparse(id){
//     await fetch(\`/alerts/\${id}/reparse\`, { method:"POST" });
//     alert("Re-parsed");
//     await load();
//   }

//   function copyEdited(id){
//     const ta = document.getElementById("edit-" + id);
//     copyText(ta ? ta.value : "");
//   }

//   function render(items) {
//     elCount.textContent = items.length + " alerts";

//     elList.innerHTML = items.map(a => {
//       const title = esc(a.channelName);
//       const when = esc(a.when);

//       const sym = esc(a.trade?.symbol ?? "RAW");
//       const strat = esc(a.trade?.strategy ?? "");
//       const price = (a.trade?.entryPrice ?? "");
//       const qty = (a.trade?.quantity ?? "");

//       const shownText = a.editedText ?? a.rawText ?? "";
//       const ticket = a.ticketText ?? shownText;

//       return \`
//         <div class="row" onclick="toggle('\${a.id}')">
//           <div class="meta">
//             <b>\${title}</b> • \${when}
//             <span class="pill">Symbol: \${sym}</span>
//             \${qty !== "" ? \`<span class="pill">Qty: \${esc(qty)}</span>\` : ""}
//             \${price !== "" ? \`<span class="pill">Price: \${esc(price)}</span>\` : ""}
//           </div>

//           \${strat ? \`<div><b>Strategy:</b> \${strat}</div>\` : ""}

//           <div style="margin-top:8px;">
//             <button onclick="event.stopPropagation(); copyText(\${JSON.stringify(ticket)})">Copy Order Ticket</button>
//             <button onclick="event.stopPropagation(); copyText(\${JSON.stringify(shownText)})">Copy Full Message</button>
//           </div>

//           <pre>\${esc(ticket)}</pre>

//           <div id="details-\${a.id}" style="display:none; margin-top:10px;" onclick="event.stopPropagation();">
//             <div class="meta"><b>Edit message (your local copy)</b></div>
//             <textarea id="edit-\${a.id}" style="width:100%; height:180px; padding:10px; border-radius:10px; border:1px solid #ddd;">\${esc(shownText)}</textarea>

//             <div style="margin-top:8px;">
//               <button onclick="saveEdit('\${a.id}')">Save</button>
//               <button onclick="reparse('\${a.id}')">Re-Parse</button>
//               <button onclick="copyEdited('\${a.id}')">Copy Edited</button>
//             </div>
//           </div>
//         </div>\`;
//     }).join("");
//   }

//   async function load() {
//     const r = await fetch("/alerts");
//     const items = await r.json();
//     render(items);
//   }

//   // Live updates
//   const evt = new EventSource("/events");
//   evt.onmessage = (e) => {
//     const msg = JSON.parse(e.data);
//     if (["new_alert","edit_alert","reparse_alert"].includes(msg.type)) load();
//   };

//   load();
// </script>
// </body>
// </html>`);
//   });

//   app.get("/alerts", (_req, res) => res.json(alerts));

//   // SSE for live refresh
//   app.get("/events", (req, res) => {
//     res.setHeader("Content-Type", "text/event-stream");
//     res.setHeader("Cache-Control", "no-cache");
//     res.setHeader("Connection", "keep-alive");
//     res.flushHeaders?.();

//     sseClients.add(res);
//     req.on("close", () => sseClients.delete(res));
//     res.write(`data: ${JSON.stringify({ type: "hello" })}\n\n`);
//   });

//   // Save edited text
//   app.post("/alerts/:id/edit", (req, res) => {
//     const { id } = req.params;
//     const { editedText } = req.body || {};
//     if (typeof editedText !== "string") {
//       return res.status(400).json({ error: "editedText must be a string" });
//     }
//     const idx = alerts.findIndex((a) => a.id === id);
//     if (idx === -1) return res.status(404).json({ error: "alert not found" });

//     alerts[idx].editedText = editedText;
//     alerts[idx].editedAt = new Date().toISOString();

//     persistAlerts();
//     sseBroadcast({ type: "edit_alert", id });
//     res.json({ ok: true });
//   });

//   // Re-parse (based on editedText if present, else rawText)
//   app.post("/alerts/:id/reparse", (req, res) => {
//     const { id } = req.params;
//     const idx = alerts.findIndex((a) => a.id === id);
//     if (idx === -1) return res.status(404).json({ error: "alert not found" });

//     const baseText = alerts[idx].editedText ?? alerts[idx].rawText ?? "";
//     const parsed = parseTradeMessage(baseText);

//     alerts[idx].type = parsed.type;
//     alerts[idx].rawText = parsed.rawText ?? baseText;

//     if (parsed.type === "trade") {
//       alerts[idx].trade = parsed.trade;
//       alerts[idx].ticketText = formatOrderTicket(parsed.trade, alerts[idx].channelName);
//     } else {
//       alerts[idx].trade = null;
//       alerts[idx].ticketText = baseText; // raw displayed as ticket
//     }

//     persistAlerts();
//     sseBroadcast({ type: "reparse_alert", id });
//     res.json({ ok: true, type: alerts[idx].type });
//   });

//   app.listen(port, () => console.log(`🖥️ UI running: http://localhost:${port}`));
// }

// // =====================
// // TELEGRAM LISTENER
// // =====================
// async function startTelegram() {
//   console.log("✅ Starting Telegram listener...");

//   const client = new TelegramClient(stringSession, apiId, apiHash, {
//     connectionRetries: 5,
//     useWSS: true, // keep this (it helped you connect reliably)
//   });

//   await client.start({
//     phoneNumber: async () => {
//       let p = await ask("📱 Phone number (E.164, +1516...): ");
//       p = p.replace(/[^\d+]/g, "");
//       if (!p.startsWith("+")) p = "+" + p;
//       return p;
//     },
//     phoneCode: async () => await ask("🔑 Code you received: "),
//     password: async () => await ask("🔐 2FA password (if enabled): "),
//     onError: (err) => console.error("Login error:", err),
//   });

//   rl.close();

//   if (!process.env.TG_SESSION) {
//     const sessionStr = client.session.save();
//     console.log("\n===== SAVE THIS SESSION STRING (KEEP SECRET) =====\n");
//     console.log(sessionStr);
//     console.log("\n=================================================\n");
//     console.log("Put that into TG_SESSION (env var or .env) so you don't have to login again.");
//   }

//   console.log("👂 Listening for new messages...");

//   client.addEventHandler(async (event) => {
//     const msg = event.message;
//     if (!msg) return;

//     const chat = await msg.getChat();
//     const chatId = normalizeChatId(chat);
//     if (!chatId) return;

//     if (!ALLOWED_CHAT_IDS.has(chatId)) return;

//     const text = msg.message ?? "";
//     const parsed = parseTradeMessage(text);

//     const when =
//       typeof msg.date?.toISOString === "function"
//         ? msg.date.toISOString()
//         : String(msg.date);

//     const channelName = chat?.title || `Chat ${chatId}`;

//     const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;

//     const alertObj = {
//       id,
//       when,
//       channelName,
//       chatId,
//       type: parsed.type,
//       rawText: parsed.rawText ?? text,
//       editedText: null,
//       editedAt: null,
//       trade: parsed.type === "trade" ? parsed.trade : null,
//       ticketText:
//         parsed.type === "trade"
//           ? formatOrderTicket(parsed.trade, channelName)
//           : (parsed.rawText ?? text),
//     };

//     alerts.unshift(alertObj);
//     alerts = alerts.slice(0, 500);
//     persistAlerts();
//     sseBroadcast({ type: "new_alert", id });

//     // Terminal output
//     console.log("\n================ NEW ALERT ================");
//     console.log(`Time:    ${when}`);
//     console.log(`Channel: ${channelName}`);
//     console.log(`Type:    ${alertObj.type}`);
//     console.log("------------------------------------------");
//     console.log(alertObj.ticketText);
//     console.log("==========================================\n");
//   }, new NewMessage({}));
// }

// // =====================
// // BOOT
// // =====================
// startUiServer(3000);
// startTelegram().catch((e) => {
//   console.error("❌ Fatal:", e);
//   process.exit(1);
// });










//NEW TRY WITH REACT FRONT END

/**
 * server.js (Node + Express + GramJS)
 * API-only backend for:
 *  - Telegram listener (allowlist by chatId)
 *  - Parse trade messages into a “ticketText”
 *  - Store alerts in alerts.json
 *  - REST API for list/get/edit/reparse
 *  - SSE (/api/events) for live updates
 *
 * Run:
 *   1) npm i express cors dotenv telegram
 *   2) Create .env with TG_API_ID, TG_API_HASH, (optional) TG_SESSION
 *   3) node server.js
 *
//  * React dev server (Vite) usually runs on http://localhost:5173
//  */
// import crypto from "node:crypto";
// import cookieParser from "cookie-parser";
// import "dotenv/config";
// import express from "express";
// import cors from "cors";
// import fs from "node:fs";
// import path from "node:path";
// import { fileURLToPath } from "node:url";

// import { TelegramClient } from "telegram";
// import { StringSession } from "telegram/sessions/index.js";
// import { NewMessage } from "telegram/events/index.js";
// import readline from "node:readline/promises";
// import { stdin, stdout } from "node:process";

// // =====================
// // ENV
// // =====================
// const apiId = Number(process.env.TG_API_ID);
// const apiHash = process.env.TG_API_HASH;
// const stringSession = new StringSession(process.env.TG_SESSION || "");

// if (!apiId || !apiHash) {
//   console.error("❌ Missing TG_API_ID or TG_API_HASH (set env vars or .env).");
//   process.exit(1);
// }

// // =====================
// // CONFIG
// // =====================
// const PORT = Number(process.env.PORT || 3000);
// const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5173";

// // IMPORTANT: use STRING IDs (avoids BigInt JSON issues)
// const ALLOWED_CHAT_IDS = new Set([
//   "2566765549", // Farid Channel
//   "2393673396", // Kane Shieh All Access
// ]);

// // =====================
// // READLINE (only used if TG_SESSION missing)
// // =====================
// const rl = readline.createInterface({ input: stdin, output: stdout });
// async function ask(q) {
//   return (await rl.question(q)).trim();
// }

// // =====================
// // HELPERS
// // =====================
// function normalizeChatId(chat) {
//   try {
//     const raw = chat?.id?.value ?? chat?.id;
//     if (typeof raw === "bigint") return raw.toString();
//     if (typeof raw === "number") return String(raw);
//     if (typeof raw === "string") return raw;
//     if (raw && typeof raw.toString === "function") return raw.toString();
//   } catch {}
//   return null;
// }

// function safeIso(d) {
//   try {
//     if (d && typeof d.toISOString === "function") return d.toISOString();
//   } catch {}
//   return new Date().toISOString();
// }

// // =====================
// // PARSERS
// // =====================
// function parseInstructionLegs(text) {
//   const lines = text.split(/\r?\n/);
//   const startIdx = lines.findIndex((l) => l.trim().toLowerCase() === "instructions:");
//   if (startIdx === -1) return [];

//   const legs = [];
//   for (let i = startIdx + 1; i < lines.length; i++) {
//     const line = lines[i].trim();
//     if (!line) continue;
//     if (/^view on\b/i.test(line)) break;

//     // Example: BTO 1 XSP 690 C
//     const m = line.match(/^(BTO|STO)\s+(\d+)\s+([A-Z.]+)\s+(\d+(?:\.\d+)?)\s+(C|P)\b/i);
//     if (!m) continue;

//     legs.push({
//       action: m[1].toUpperCase(),
//       qty: Number(m[2]),
//       symbol: m[3].toUpperCase(),
//       strike: Number(m[4]),
//       right: m[5].toUpperCase(),
//     });
//   }
//   return legs;
// }

// // Always returns:
// // - { type: "trade", trade: {...}, rawText }
// // - { type: "raw", rawText }
// function parseTradeMessage(text) {
//   const get = (re) => {
//     const m = text.match(re);
//     return m ? m[1].trim() : null;
//   };

//   const symbol = get(/^Symbol:\s*(.+)$/m);

//   // Not structured trade → raw
//   if (!symbol) {
//     return { type: "raw", rawText: text };
//   }

//   const strategy = get(/^Strategy:\s*(.+)$/m);
//   const expiration = get(/^Expiration:\s*(.+)$/m);
//   const entryPriceRaw = get(/^Entry Price:\s*\$?([\d.]+)$/m);
//   const quantityRaw = get(/^Quantity:\s*(\d+)$/m);
//   const detailsRaw = get(/^Details:\s*(.+)$/m);

//   const legs = parseInstructionLegs(text);

//   return {
//     type: "trade",
//     trade: {
//       symbol,
//       strategy,
//       expiration,
//       entryPrice: entryPriceRaw ? Number(entryPriceRaw) : null,
//       quantity: quantityRaw ? Number(quantityRaw) : null,
//       detailsRaw,
//       legs,
//     },
//     rawText: text,
//   };
// }

// function formatOrderTicket(trade, channelName) {
//   const expiry = trade.expiration || "(unknown expiry)";
//   const qty = trade.quantity ?? "(unknown qty)";
//   const title = `${trade.symbol} — ${trade.strategy || ""}`.trim();

//   const legsText = (trade.legs || [])
//     .map((l) => `${l.action} ${l.qty} ${l.symbol} ${l.strike} ${l.right}`)
//     .join("\n");

//   const priceLine = trade.entryPrice == null ? "" : `Entry Price: ${trade.entryPrice}`;

//   return [
//     title,
//     `Expiration: ${expiry}`,
//     `Qty: ${qty}`,
//     priceLine,
//     trade.detailsRaw ? `Details: ${trade.detailsRaw}` : "",
//     "Legs:",
//     legsText || "(no legs parsed)",
//     channelName ? `Source: ${channelName}` : "",
//   ]
//     .filter(Boolean)
//     .join("\n");
// }

// // =====================
// // STORAGE
// // =====================
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);
// const ALERTS_PATH = path.join(__dirname, "alerts.json");

// let alerts = [];
// try {
//   if (fs.existsSync(ALERTS_PATH)) {
//     const raw = fs.readFileSync(ALERTS_PATH, "utf8");
//     alerts = JSON.parse(raw);
//     if (!Array.isArray(alerts)) alerts = [];
//   }
// } catch {
//   alerts = [];
// }

// function persistAlerts() {
//   try {
//     fs.writeFileSync(ALERTS_PATH, JSON.stringify(alerts.slice(0, 500), null, 2));
//   } catch (e) {
//     console.error("⚠️ Could not write alerts.json:", e?.message || e);
//   }
// }

// function getAlertById(id) {
//   return alerts.find((a) => a.id === id) || null;
// }

// function reparseAlertObject(alertObj) {
//   const baseText = alertObj.editedText ?? alertObj.rawText ?? "";
//   const parsed = parseTradeMessage(baseText);

//   alertObj.type = parsed.type;
//   alertObj.rawText = parsed.rawText ?? baseText;

//   if (parsed.type === "trade") {
//     alertObj.trade = parsed.trade;
//     alertObj.ticketText = formatOrderTicket(parsed.trade, alertObj.channelName);
//   } else {
//     alertObj.trade = null;
//     alertObj.ticketText = baseText; // show raw as ticket when unparsed
//   }

//   alertObj.parsedAt = new Date().toISOString();
//   return alertObj;
// }

// // =====================
// // SSE (LIVE UPDATES)
// // =====================
// const sseClients = new Set();

// function sseBroadcast(obj) {
//   const data = `data: ${JSON.stringify(obj)}\n\n`;
//   for (const res of sseClients) {
//     try {
//       res.write(data);
//     } catch {
//       sseClients.delete(res);
//     }
//   }
// }

// // Keep-alive pings so proxies don’t close the stream
// setInterval(() => {
//   if (sseClients.size > 0) sseBroadcast({ type: "ping", t: Date.now() });
// }, 25000);

// // =====================
// // API SERVER
// // =====================
// function startApiServer(port = 3000) {
//   const app = express();

//   app.use(
//     cors({
//       origin: FRONTEND_ORIGIN,
//       credentials: false,
//     })
//   );

//   app.use(express.json({ limit: "1mb" }));

//   app.get("/health", (_req, res) => res.json({ ok: true }));

//   // List alerts (latest first)
//   app.get("/api/alerts", (_req, res) => res.json(alerts));

//   // Get one alert
//   app.get("/api/alerts/:id", (req, res) => {
//     const a = getAlertById(req.params.id);
//     if (!a) return res.status(404).json({ error: "alert not found" });
//     res.json(a);
//   });

//   // SSE stream
//   app.get("/api/events", (req, res) => {
//     res.setHeader("Content-Type", "text/event-stream");
//     res.setHeader("Cache-Control", "no-cache");
//     res.setHeader("Connection", "keep-alive");
//     res.flushHeaders?.();

//     sseClients.add(res);

//     // initial hello
//     res.write(`data: ${JSON.stringify({ type: "hello" })}\n\n`);

//     req.on("close", () => sseClients.delete(res));
//     res.on("error", () => sseClients.delete(res));
//   });

//   // Save edited text (local override)
//   app.post("/api/alerts/:id/edit", (req, res) => {
//     const { id } = req.params;
//     const { editedText } = req.body || {};

//     if (typeof editedText !== "string") {
//       return res.status(400).json({ error: "editedText must be a string" });
//     }

//     const idx = alerts.findIndex((a) => a.id === id);
//     if (idx === -1) return res.status(404).json({ error: "alert not found" });

//     alerts[idx].editedText = editedText;
//     alerts[idx].editedAt = new Date().toISOString();

//     persistAlerts();
//     sseBroadcast({ type: "edit_alert", id });
//     res.json({ ok: true });
//   });

//   // Re-parse (based on editedText if present, else rawText)
//   app.post("/api/alerts/:id/reparse", (req, res) => {
//     const { id } = req.params;
//     const idx = alerts.findIndex((a) => a.id === id);
//     if (idx === -1) return res.status(404).json({ error: "alert not found" });

//     reparseAlertObject(alerts[idx]);

//     persistAlerts();
//     sseBroadcast({ type: "reparse_alert", id, alertType: alerts[idx].type });
//     res.json({ ok: true, type: alerts[idx].type });
//   });

//   // Optional: clear alerts (handy during dev)
//   app.delete("/api/alerts", (_req, res) => {
//     alerts = [];
//     persistAlerts();
//     sseBroadcast({ type: "clear_alerts" });
//     res.json({ ok: true });
//   });

//   app.listen(port, () => {
//     console.log(`🧠 API running: http://localhost:${port}`);
//     console.log(`🌐 CORS allowed origin: ${FRONTEND_ORIGIN}`);
//   });
// }

// // =====================
// // TELEGRAM LISTENER
// // =====================
// async function startTelegram() {
//   console.log("✅ Starting Telegram listener...");

//   const client = new TelegramClient(stringSession, apiId, apiHash, {
//     connectionRetries: 5,
//     useWSS: true,
//   });

//   await client.start({
//     phoneNumber: async () => {
//       let p = await ask("📱 Phone number (E.164, +1516...): ");
//       p = p.replace(/[^\d+]/g, "");
//       if (!p.startsWith("+")) p = "+" + p;
//       return p;
//     },
//     phoneCode: async () => await ask("🔑 Code you received: "),
//     password: async () => await ask("🔐 2FA password (if enabled): "),
//     onError: (err) => console.error("Login error:", err),
//   });

//   rl.close();

//   if (!process.env.TG_SESSION) {
//     const sessionStr = client.session.save();
//     console.log("\n===== SAVE THIS SESSION STRING (KEEP SECRET) =====\n");
//     console.log(sessionStr);
//     console.log("\n=================================================\n");
//     console.log("Put that into TG_SESSION (env var or .env) so you don't have to login again.");
//   }

//   console.log("👂 Listening for new messages...");

//   client.addEventHandler(async (event) => {
//     try {
//       const msg = event.message;
//       if (!msg) return;

//       const chat = await msg.getChat();
//       const chatId = normalizeChatId(chat);
//       if (!chatId) return;

//       if (!ALLOWED_CHAT_IDS.has(chatId)) return;

//       const text = msg.message ?? "";
//       const parsed = parseTradeMessage(text);

//       const when = safeIso(msg.date);
//       const channelName = chat?.title || `Chat ${chatId}`;
//       const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;

//       const alertObj = {
//         id,
//         when,
//         channelName,
//         chatId,
//         type: parsed.type,
//         rawText: parsed.rawText ?? text,
//         editedText: null,
//         editedAt: null,
//         parsedAt: new Date().toISOString(),
//         trade: parsed.type === "trade" ? parsed.trade : null,
//         ticketText:
//           parsed.type === "trade"
//             ? formatOrderTicket(parsed.trade, channelName)
//             : (parsed.rawText ?? text),
//       };

//       alerts.unshift(alertObj);
//       alerts = alerts.slice(0, 500);
//       persistAlerts();

//       sseBroadcast({ type: "new_alert", id });

//       // Terminal output (still helpful)
//       console.log("\n================ NEW ALERT ================");
//       console.log(`Time:    ${when}`);
//       console.log(`Channel: ${channelName}`);
//       console.log(`Type:    ${alertObj.type}`);
//       console.log("------------------------------------------");
//       console.log(alertObj.ticketText);
//       console.log("==========================================\n");
//     } catch (e) {
//       console.error("⚠️ Listener handler error:", e?.message || e);
//     }
//   }, new NewMessage({}));
// }

// // =====================
// // BOOT
// // =====================
// startApiServer(PORT);

// startTelegram().catch((e) => {
//   console.error("❌ Fatal:", e);
//   process.exit(1);
// });








import crypto from "node:crypto";
import cookieParser from "cookie-parser";
import "dotenv/config";
import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";
import { NewMessage } from "telegram/events/index.js";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";

// =====================
// ENV (TELEGRAM)
// =====================
const apiId = Number(process.env.TG_API_ID);
const apiHash = process.env.TG_API_HASH;
const stringSession = new StringSession(process.env.TG_SESSION || "");

if (!apiId || !apiHash) {
  console.error("❌ Missing TG_API_ID or TG_API_HASH (set env vars or .env).");
  process.exit(1);
}

// =====================
// CONFIG
// =====================
const PORT = Number(process.env.PORT || 3000);
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5173";

// IMPORTANT: use STRING IDs (avoids BigInt JSON issues)
const ALLOWED_CHAT_IDS = new Set([
  "2566765549", // Farid Channel
  "2393673396", // Kane Shieh All Access
]);

// =====================
// READLINE (only used if TG_SESSION missing)
// =====================
const rl = readline.createInterface({ input: stdin, output: stdout });
async function ask(q) {
  return (await rl.question(q)).trim();
}

// =====================
// HELPERS
// =====================
function normalizeChatId(chat) {
  try {
    const raw = chat?.id?.value ?? chat?.id;
    if (typeof raw === "bigint") return raw.toString();
    if (typeof raw === "number") return String(raw);
    if (typeof raw === "string") return raw;
    if (raw && typeof raw.toString === "function") return raw.toString();
  } catch {}
  return null;
}

function safeIso(d) {
  try {
    if (d && typeof d.toISOString === "function") return d.toISOString();
  } catch {}
  return new Date().toISOString();
}

// =====================
// PARSERS
// =====================
function parseInstructionLegs(text) {
  const lines = text.split(/\r?\n/);
  const startIdx = lines.findIndex((l) => l.trim().toLowerCase() === "instructions:");
  if (startIdx === -1) return [];

  const legs = [];
  for (let i = startIdx + 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    if (/^view on\b/i.test(line)) break;

    // Example: BTO 1 XSP 690 C
    const m = line.match(/^(BTO|STO)\s+(\d+)\s+([A-Z.]+)\s+(\d+(?:\.\d+)?)\s+(C|P)\b/i);
    if (!m) continue;

    legs.push({
      action: m[1].toUpperCase(),
      qty: Number(m[2]),
      symbol: m[3].toUpperCase(),
      strike: Number(m[4]),
      right: m[5].toUpperCase(),
    });
  }
  return legs;
}

// Always returns:
// - { type: "trade", trade: {...}, rawText }
// - { type: "raw", rawText }
function parseTradeMessage(text) {
  const get = (re) => {
    const m = text.match(re);
    return m ? m[1].trim() : null;
  };

  const symbol = get(/^Symbol:\s*(.+)$/m);

  // Not structured trade → raw
  if (!symbol) {
    return { type: "raw", rawText: text };
  }

  const strategy = get(/^Strategy:\s*(.+)$/m);
  const expiration = get(/^Expiration:\s*(.+)$/m);
  const entryPriceRaw = get(/^Entry Price:\s*\$?([\d.]+)$/m);
  const quantityRaw = get(/^Quantity:\s*(\d+)$/m);
  const detailsRaw = get(/^Details:\s*(.+)$/m);

  const legs = parseInstructionLegs(text);

  return {
    type: "trade",
    trade: {
      symbol,
      strategy,
      expiration,
      entryPrice: entryPriceRaw ? Number(entryPriceRaw) : null,
      quantity: quantityRaw ? Number(quantityRaw) : null,
      detailsRaw,
      legs,
    },
    rawText: text,
  };
}

function formatOrderTicket(trade, channelName) {
  const expiry = trade.expiration || "(unknown expiry)";
  const qty = trade.quantity ?? "(unknown qty)";
  const title = `${trade.symbol} — ${trade.strategy || ""}`.trim();

  const legsText = (trade.legs || [])
    .map((l) => `${l.action} ${l.qty} ${l.symbol} ${l.strike} ${l.right}`)
    .join("\n");

  const priceLine = trade.entryPrice == null ? "" : `Entry Price: ${trade.entryPrice}`;

  return [
    title,
    `Expiration: ${expiry}`,
    `Qty: ${qty}`,
    priceLine,
    trade.detailsRaw ? `Details: ${trade.detailsRaw}` : "",
    "Legs:",
    legsText || "(no legs parsed)",
    channelName ? `Source: ${channelName}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

// =====================
// STORAGE
// =====================
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALERTS_PATH = path.join(__dirname, "alerts.json");

let alerts = [];
try {
  if (fs.existsSync(ALERTS_PATH)) {
    const raw = fs.readFileSync(ALERTS_PATH, "utf8");
    alerts = JSON.parse(raw);
    if (!Array.isArray(alerts)) alerts = [];
  }
} catch {
  alerts = [];
}

function persistAlerts() {
  try {
    fs.writeFileSync(ALERTS_PATH, JSON.stringify(alerts.slice(0, 500), null, 2));
  } catch (e) {
    console.error("⚠️ Could not write alerts.json:", e?.message || e);
  }
}

function getAlertById(id) {
  return alerts.find((a) => a.id === id) || null;
}

function reparseAlertObject(alertObj) {
  const baseText = alertObj.editedText ?? alertObj.rawText ?? "";
  const parsed = parseTradeMessage(baseText);

  alertObj.type = parsed.type;
  alertObj.rawText = parsed.rawText ?? baseText;

  if (parsed.type === "trade") {
    alertObj.trade = parsed.trade;
    alertObj.ticketText = formatOrderTicket(parsed.trade, alertObj.channelName);
  } else {
    alertObj.trade = null;
    alertObj.ticketText = baseText; // show raw as ticket when unparsed
  }

  alertObj.parsedAt = new Date().toISOString();
  return alertObj;
}

// =====================
// SSE (LIVE UPDATES)
// =====================
const sseClients = new Set();

function sseBroadcast(obj) {
  const data = `data: ${JSON.stringify(obj)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(data);
    } catch {
      sseClients.delete(res);
    }
  }
}

// Keep-alive pings so proxies don’t close the stream
setInterval(() => {
  if (sseClients.size > 0) sseBroadcast({ type: "ping", t: Date.now() });
}, 25000);

// =====================
// SCHWAB OAUTH + TRADER API (LOCAL DEV TOKEN STORAGE)
// =====================
const SCHWAB_CLIENT_ID = process.env.SCHWAB_CLIENT_ID || "";
const SCHWAB_CLIENT_SECRET = process.env.SCHWAB_CLIENT_SECRET || "";
const SCHWAB_REDIRECT_URI = process.env.SCHWAB_REDIRECT_URI || "";

// Schwab base API host
const SCHWAB_API_BASE = "https://api.schwabapi.com";

// token file (local dev)
const SCHWAB_TOKENS_PATH = path.join(__dirname, "schwab_tokens.json");

// PKCE store keyed by state
const pkceStore = new Map();

function base64url(buf) {
  return Buffer.from(buf)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function sha256base64url(str) {
  const hash = crypto.createHash("sha256").update(str).digest();
  return base64url(hash);
}

function randomString(n = 32) {
  return base64url(crypto.randomBytes(n));
}

function loadSchwabTokens() {
  try {
    if (!fs.existsSync(SCHWAB_TOKENS_PATH)) return null;
    return JSON.parse(fs.readFileSync(SCHWAB_TOKENS_PATH, "utf8"));
  } catch {
    return null;
  }
}

function saveSchwabTokens(tokens) {
  fs.writeFileSync(SCHWAB_TOKENS_PATH, JSON.stringify(tokens, null, 2));
}

function hasValidAccessToken(tokens) {
  if (!tokens?.access_token || !tokens?.expires_at) return false;
  return Date.now() < tokens.expires_at - 30_000; // 30s safety
}

async function refreshSchwabAccessToken(tokens) {
  if (!tokens?.refresh_token) throw new Error("No refresh_token available");

  const body = new URLSearchParams();
  body.set("grant_type", "refresh_token");
  body.set("refresh_token", tokens.refresh_token);
  body.set("client_id", SCHWAB_CLIENT_ID);

  const r = await fetch(`${SCHWAB_API_BASE}/v1/oauth/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization:
        "Basic " + Buffer.from(`${SCHWAB_CLIENT_ID}:${SCHWAB_CLIENT_SECRET}`).toString("base64"),
    },
    body,
  });

  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Refresh failed: ${r.status} ${JSON.stringify(data)}`);

  const updated = {
    ...tokens,
    access_token: data.access_token,
    expires_at: Date.now() + Number(data.expires_in || 1800) * 1000,
    refresh_token: data.refresh_token || tokens.refresh_token,
    refreshed_at: new Date().toISOString(),
  };

  saveSchwabTokens(updated);
  return updated;
}

async function getSchwabAccessTokenOrRefresh() {
  let tokens = loadSchwabTokens();
  if (!tokens) throw new Error("Not connected to Schwab. Visit /api/schwab/login first.");

  if (hasValidAccessToken(tokens)) return tokens.access_token;

  tokens = await refreshSchwabAccessToken(tokens);
  return tokens.access_token;
}

function registerSchwabRoutes(app) {
  app.get("/api/schwab/status", (_req, res) => {
    const tokens = loadSchwabTokens();
    res.json({
      configured: Boolean(SCHWAB_CLIENT_ID && SCHWAB_CLIENT_SECRET && SCHWAB_REDIRECT_URI),
      connected: Boolean(tokens?.access_token || tokens?.refresh_token),
      expires_at: tokens?.expires_at || null,
      token_file: "schwab_tokens.json",
    });
  });

  // Start OAuth PKCE flow
  app.get("/api/schwab/login", (req, res) => {
    if (!SCHWAB_CLIENT_ID || !SCHWAB_CLIENT_SECRET || !SCHWAB_REDIRECT_URI) {
      return res.status(500).json({
        error:
          "Missing SCHWAB_CLIENT_ID / SCHWAB_CLIENT_SECRET / SCHWAB_REDIRECT_URI in .env",
      });
    }

    const state = randomString(24);
    const codeVerifier = randomString(48);
    const codeChallenge = sha256base64url(codeVerifier);

    pkceStore.set(state, { codeVerifier, createdAt: Date.now() });

    res.cookie("schwab_oauth_state", state, {
      httpOnly: true,
      sameSite: "lax",
      secure: false, // local dev
      maxAge: 10 * 60 * 1000,
    });

    const url =
      `${SCHWAB_API_BASE}/v1/oauth/authorize` +
      `?client_id=${encodeURIComponent(SCHWAB_CLIENT_ID)}` +
      `&redirect_uri=${encodeURIComponent(SCHWAB_REDIRECT_URI)}` +
      `&response_type=code` +
      `&state=${encodeURIComponent(state)}` +
      `&code_challenge=${encodeURIComponent(codeChallenge)}` +
      `&code_challenge_method=S256`;

    res.redirect(url);
  });

  // OAuth callback
  app.get("/api/schwab/callback", async (req, res) => {
    try {
      const { code, state } = req.query || {};
      if (!code || !state) return res.status(400).send("Missing code/state");

      const cookieState = req.cookies?.schwab_oauth_state;
      if (cookieState && cookieState !== state) return res.status(400).send("State mismatch");

      const pkce = pkceStore.get(state);
      if (!pkce?.codeVerifier) return res.status(400).send("PKCE verifier missing/expired");

      const body = new URLSearchParams();
      body.set("grant_type", "authorization_code");
      body.set("code", String(code));
      body.set("redirect_uri", SCHWAB_REDIRECT_URI);
      body.set("client_id", SCHWAB_CLIENT_ID);
      body.set("code_verifier", pkce.codeVerifier);

      const r = await fetch(`${SCHWAB_API_BASE}/v1/oauth/token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization:
            "Basic " + Buffer.from(`${SCHWAB_CLIENT_ID}:${SCHWAB_CLIENT_SECRET}`).toString("base64"),
        },
        body,
      });

      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        return res.status(400).send(`Token exchange failed: ${r.status} ${JSON.stringify(data)}`);
      }

      const tokens = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: Date.now() + Number(data.expires_in || 1800) * 1000,
        obtained_at: new Date().toISOString(),
      };

      saveSchwabTokens(tokens);
      pkceStore.delete(state);

      res.type("html").send(`
        <h2>✅ Schwab connected</h2>
        <p>You can close this tab and return to your app.</p>
      `);
    } catch (e) {
      res.status(500).send(`Callback error: ${e?.message || e}`);
    }
  });

  // Account hashes mapping (required for orders)
  app.get("/api/schwab/accounts", async (_req, res) => {
    try {
      const accessToken = await getSchwabAccessTokenOrRefresh();
      const r = await fetch(`${SCHWAB_API_BASE}/trader/v1/accounts/accountNumbers`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      const data = await r.json().catch(() => ({}));
      if (!r.ok) return res.status(r.status).json(data);

      res.json(data);
    } catch (e) {
      res.status(500).json({ error: e?.message || String(e) });
    }
  });

  // Place order: you must pass { accountHash, order } where order is Schwab's order JSON
  app.post("/api/schwab/place-order", async (req, res) => {
    try {
      const { accountHash, order } = req.body || {};
      if (!accountHash || typeof accountHash !== "string") {
        return res.status(400).json({ error: "accountHash (string) is required" });
      }
      if (!order || typeof order !== "object") {
        return res.status(400).json({ error: "order (object) is required" });
      }

      const accessToken = await getSchwabAccessTokenOrRefresh();

      const r = await fetch(
        `${SCHWAB_API_BASE}/trader/v1/accounts/${encodeURIComponent(accountHash)}/orders`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(order),
        }
      );

      const text = await r.text().catch(() => "");
      res.status(r.status).json({
        ok: r.ok,
        status: r.status,
        responseText: text,
      });
    } catch (e) {
      res.status(500).json({ error: e?.message || String(e) });
    }
  });
}

// =====================
// API SERVER
// =====================
function startApiServer(port = 3000) {
  const app = express();

  app.use(
    cors({
      origin: FRONTEND_ORIGIN,
      credentials: false,
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: "1mb" }));

  app.get("/health", (_req, res) => res.json({ ok: true }));

  // Telegram alerts API
  app.get("/api/alerts", (_req, res) => res.json(alerts));

  app.get("/api/alerts/:id", (req, res) => {
    const a = getAlertById(req.params.id);
    if (!a) return res.status(404).json({ error: "alert not found" });
    res.json(a);
  });

  app.get("/api/events", (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    sseClients.add(res);
    res.write(`data: ${JSON.stringify({ type: "hello" })}\n\n`);

    req.on("close", () => sseClients.delete(res));
    res.on("error", () => sseClients.delete(res));
  });

  app.post("/api/alerts/:id/edit", (req, res) => {
    const { id } = req.params;
    const { editedText } = req.body || {};

    if (typeof editedText !== "string") {
      return res.status(400).json({ error: "editedText must be a string" });
    }

    const idx = alerts.findIndex((a) => a.id === id);
    if (idx === -1) return res.status(404).json({ error: "alert not found" });

    alerts[idx].editedText = editedText;
    alerts[idx].editedAt = new Date().toISOString();

    persistAlerts();
    sseBroadcast({ type: "edit_alert", id });
    res.json({ ok: true });
  });

  app.post("/api/alerts/:id/reparse", (req, res) => {
    const { id } = req.params;
    const idx = alerts.findIndex((a) => a.id === id);
    if (idx === -1) return res.status(404).json({ error: "alert not found" });

    reparseAlertObject(alerts[idx]);

    persistAlerts();
    sseBroadcast({ type: "reparse_alert", id, alertType: alerts[idx].type });
    res.json({ ok: true, type: alerts[idx].type });
  });

  app.delete("/api/alerts", (_req, res) => {
    alerts = [];
    persistAlerts();
    sseBroadcast({ type: "clear_alerts" });
    res.json({ ok: true });
  });

  // ✅ Schwab routes
  registerSchwabRoutes(app);

  app.listen(port, () => {
    console.log(`🧠 API running: http://localhost:${port}`);
    console.log(`🌐 CORS allowed origin: ${FRONTEND_ORIGIN}`);
    console.log(`🔑 Schwab status: http://localhost:${port}/api/schwab/status`);
  });
}

// =====================
// TELEGRAM LISTENER
// =====================
async function startTelegram() {
  console.log("✅ Starting Telegram listener...");

  const client = new TelegramClient(stringSession, apiId, apiHash, {
    connectionRetries: 5,
    useWSS: true,
  });

  await client.start({
    phoneNumber: async () => {
      let p = await ask("📱 Phone number (E.164, +1516...): ");
      p = p.replace(/[^\d+]/g, "");
      if (!p.startsWith("+")) p = "+" + p;
      return p;
    },
    phoneCode: async () => await ask("🔑 Code you received: "),
    password: async () => await ask("🔐 2FA password (if enabled): "),
    onError: (err) => console.error("Login error:", err),
  });

  rl.close();

  if (!process.env.TG_SESSION) {
    const sessionStr = client.session.save();
    console.log("\n===== SAVE THIS SESSION STRING (KEEP SECRET) =====\n");
    console.log(sessionStr);
    console.log("\n=================================================\n");
    console.log("Put that into TG_SESSION (env var or .env) so you don't have to login again.");
  }

  console.log("👂 Listening for new messages...");

  client.addEventHandler(
    async (event) => {
      try {
        const msg = event.message;
        if (!msg) return;

        const chat = await msg.getChat();
        const chatId = normalizeChatId(chat);
        if (!chatId) return;

        if (!ALLOWED_CHAT_IDS.has(chatId)) return;

        const text = msg.message ?? "";
        const parsed = parseTradeMessage(text);

        const when = safeIso(msg.date);
        const channelName = chat?.title || `Chat ${chatId}`;
        const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;

        const alertObj = {
          id,
          when,
          channelName,
          chatId,
          type: parsed.type,
          rawText: parsed.rawText ?? text,
          editedText: null,
          editedAt: null,
          parsedAt: new Date().toISOString(),
          trade: parsed.type === "trade" ? parsed.trade : null,
          ticketText:
            parsed.type === "trade"
              ? formatOrderTicket(parsed.trade, channelName)
              : parsed.rawText ?? text,
        };

        alerts.unshift(alertObj);
        alerts = alerts.slice(0, 500);
        persistAlerts();

        sseBroadcast({ type: "new_alert", id });

        console.log("\n================ NEW ALERT ================");
        console.log(`Time:    ${when}`);
        console.log(`Channel: ${channelName}`);
        console.log(`Type:    ${alertObj.type}`);
        console.log("------------------------------------------");
        console.log(alertObj.ticketText);
        console.log("==========================================\n");
      } catch (e) {
        console.error("⚠️ Listener handler error:", e?.message || e);
      }
    },
    new NewMessage({})
  );
}

// =====================
// BOOT
// =====================
startApiServer(PORT);

startTelegram().catch((e) => {
  console.error("❌ Fatal:", e);
  process.exit(1);
});
