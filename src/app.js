// PokerWallet: UI. State lives in localStorage on this device only.
import * as G from "./game.js";
import { detectLang, LANGS, lang, setLang, t } from "./i18n.js";

const STORAGE_KEY = "pokerwallet.v1";
const COLORS = ["#ef4444", "#3b82f6", "#f59e0b", "#a855f7"];
const root = document.getElementById("app");

let state = load() ?? G.freshState();
const undoStack = [];
let installPrompt = null;

setLang(state.settings.lang || detectLang());

// ---------- persistence and undo ----------

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return s && s.v === 1 ? s : null;
  } catch {
    return null;
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the game still runs in memory
  }
}

/** Every change goes through here: snapshot for undo, change, save, redraw. */
function commit(change) {
  undoStack.push(JSON.stringify(state));
  if (undoStack.length > 200) undoStack.shift();
  change();
  save();
  render();
}

function undo() {
  const prev = undoStack.pop();
  if (!prev) return;
  state = JSON.parse(prev);
  save();
  render();
}

// ---------- DOM helpers ----------

function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "style") for (const [prop, val] of Object.entries(v)) el.style.setProperty(prop, val);
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k in el && k !== "list") el[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

const money = (n) => new Intl.NumberFormat(lang()).format(n);
const colorOf = (id) => COLORS[(Number(id.slice(1)) - 1) % COLORS.length];

function openDialog(title, body, actions = []) {
  const dlg = h(
    "dialog",
    { class: "dialog", "aria-label": title },
    h("form", { method: "dialog", class: "dialog-head" }, h("h2", {}, title), h("button", { class: "icon-btn", "aria-label": t("common.close") }, "✕")),
    h("div", { class: "dialog-body" }, body),
    actions.length ? h("div", { class: "dialog-actions" }, actions) : null,
  );
  dlg.addEventListener("close", () => dlg.remove());
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) dlg.close();
  });
  document.body.append(dlg);
  dlg.showModal();
  return dlg;
}

function numberField(label, value, { min = 0, step = 1, id } = {}) {
  const input = h("input", { type: "number", inputMode: "numeric", min, step, value, id, required: true });
  return { input, field: h("label", { class: "field" }, h("span", {}, label), input) };
}

// ---------- screens ----------

function render() {
  root.replaceChildren(state.phase === "setup" ? setupView() : tableView());
}

function setupView() {
  const prevNames = state.players.map((p) => p.name);
  let count = Math.max(G.MIN_PLAYERS, Math.min(G.MAX_PLAYERS, prevNames.length || G.MIN_PLAYERS));
  const names = Array.from({ length: G.MAX_PLAYERS }, (_, i) => prevNames[i] || "");
  const list = h("div", { class: "name-list" });
  const addBtn = h("button", { type: "button", class: "btn ghost", onclick: () => { count++; drawNames(); } }, `＋ ${t("setup.add")}`);

  function drawNames() {
    list.replaceChildren(
      ...Array.from({ length: count }, (_, i) =>
        h(
          "div",
          { class: "name-row" },
          h("span", { class: "chip-dot", style: { background: COLORS[i] } }),
          h("input", {
            type: "text",
            value: names[i],
            placeholder: t("setup.playerN", { n: i + 1 }),
            maxLength: 16,
            autocomplete: "off",
            "aria-label": t("setup.playerN", { n: i + 1 }),
            oninput: (e) => { names[i] = e.target.value; },
          }),
          count > G.MIN_PLAYERS
            ? h("button", {
                type: "button",
                class: "icon-btn",
                "aria-label": t("setup.remove", { n: i + 1 }),
                onclick: () => { names.splice(i, 1); names.push(""); count--; drawNames(); },
              }, "✕")
            : null,
        ),
      ),
    );
    addBtn.hidden = count >= G.MAX_PLAYERS;
  }
  drawNames();

  const s = state.settings;
  const stack = numberField(t("setup.stack"), s.startStack, { min: 1 });
  const sb = numberField(t("setup.sb"), s.sb, { min: 1 });
  const bb = numberField(t("setup.bb"), s.bb, { min: 1 });
  const error = h("p", { class: "error", role: "alert" });

  const form = h(
    "form",
    {
      class: "setup",
      onsubmit: (e) => {
        e.preventDefault();
        const v = { startStack: +stack.input.value, sb: +sb.input.value, bb: +bb.input.value };
        if (!(v.startStack > 0 && v.sb > 0 && v.bb >= v.sb) || ![v.startStack, v.sb, v.bb].every(Number.isInteger)) {
          error.textContent = t("setup.invalid");
          return;
        }
        const final = names.slice(0, count).map((n, i) => n.trim() || t("setup.playerN", { n: i + 1 }));
        commit(() => G.newGame(state, final, v));
      },
    },
    h("section", { class: "card" }, h("h2", {}, t("setup.players")), list, addBtn),
    h("section", { class: "card" }, h("h2", {}, t("setup.money")), stack.field, h("div", { class: "row2" }, sb.field, bb.field)),
    error,
    h("button", { type: "submit", class: "btn primary big" }, t("setup.start")),
    h("p", { class: "hint" }, t("setup.hint")),
  );

  return h(
    "div",
    { class: "screen" },
    h("header", { class: "brand" }, h("img", { src: "icons/logo.svg", alt: "", width: 64, height: 64 }), h("div", {}, h("h1", {}, "PokerWallet"), h("p", {}, t("app.tagline")))),
    form,
  );
}

function topBar() {
  const hd = state.hand;
  return h(
    "header",
    { class: "topbar" },
    h(
      "div",
      { class: "topbar-title" },
      h("strong", {}, "PokerWallet"),
      h("span", {}, hd ? `${t("table.hand", { n: hd.no })} · ${t(`street.${hd.street}`)}` : `${money(state.settings.sb)}/${money(state.settings.bb)}`),
    ),
    h(
      "nav",
      { class: "topbar-actions" },
      installPrompt ? h("button", { class: "btn small", onclick: install }, t("menu.install")) : null,
      h("button", { class: "icon-btn", title: t("menu.undo"), "aria-label": t("menu.undo"), disabled: !undoStack.length, onclick: undo }, "↶"),
      h("button", { class: "icon-btn", title: t("menu.log"), "aria-label": t("menu.log"), onclick: showLog }, "☰"),
      h("button", { class: "icon-btn", title: t("menu.settings"), "aria-label": t("menu.settings"), onclick: showSettings }, "⚙"),
    ),
  );
}

function badges(p) {
  const hd = state.hand;
  const out = [];
  if (state.players[state.dealer]?.id === p.id) out.push(h("span", { class: "badge dealer", title: "Dealer" }, "D"));
  if (hd?.sbId === p.id) out.push(h("span", { class: "badge" }, "SB"));
  if (hd?.bbId === p.id) out.push(h("span", { class: "badge" }, "BB"));
  return out;
}

function seatView(p) {
  const hd = state.hand;
  const inHand = hd?.inHand.includes(p.id);
  const folded = inHand && hd.folded[p.id];
  const allin = inHand && !folded && p.stack === 0;
  const out = !inHand && p.stack === 0;
  const live = inHand && !folded && !allin;
  const bet = hd?.bets[p.id] || 0;
  let status = null;
  if (folded) status = t("status.folded");
  else if (allin) status = t("status.allin");
  else if (out) status = t("status.out");

  return h(
    "button",
    {
      class: `seat${folded ? " folded" : ""}${out ? " out" : ""}${allin ? " allin" : ""}`,
      style: { "--seat": colorOf(p.id) },
      disabled: !live && !(out && !hd),
      onclick: () => (live ? showActions(p.id) : out && !hd ? confirmRebuy(p) : null),
    },
    h("span", { class: "seat-head" }, h("span", { class: "seat-name" }, p.name), h("span", { class: "badges" }, badges(p))),
    h("span", { class: "seat-stack" }, money(p.stack)),
    h(
      "span",
      { class: "seat-foot" },
      status
        ? h("span", { class: "status" }, status)
        : hd
          ? h("span", { class: "bet" }, `${t("table.betThisRound")}: ${money(bet)}`)
          : null,
      out && !hd ? h("span", { class: "status" }, t("table.rebuy", { amount: money(state.settings.startStack) })) : null,
    ),
  );
}

function tableView() {
  const hd = state.hand;
  const pot = G.potTotal(state);
  const champ = G.champion(state);
  const live = G.liveIds(state);
  const controls = [];

  if (!hd) {
    if (champ) controls.push(h("p", { class: "banner" }, t("table.gameOver", { name: champ.name })));
    if (G.canStartHand(state)) {
      controls.push(h("button", { class: "btn primary big", onclick: () => commit(() => G.startHand(state)) }, t(state.handNo ? "table.newHand" : "table.firstHand")));
    } else if (!champ) {
      controls.push(h("p", { class: "hint" }, t("table.notEnough")));
    }
  } else if (live.length === 1) {
    const w = G.player(state, live[0]);
    controls.push(
      h("button", { class: "btn primary big", onclick: () => commit(() => G.award(state, G.computePots(state).map(() => [w.id]))) }, t("table.winsAll", { name: w.name, amount: money(pot) })),
    );
  } else {
    if (hd.street < 3) {
      controls.push(h("button", { class: "btn big", onclick: () => commit(() => G.nextStreet(state)) }, t("table.next", { street: t(`street.${hd.street + 1}`) })));
    }
    controls.push(h("button", { class: "btn primary big", onclick: showAward }, t("table.award")));
  }

  return h(
    "div",
    { class: "screen table-screen" },
    topBar(),
    h(
      "section",
      { class: "felt" },
      h(
        "div",
        { class: `seats n${state.players.length}` },
        state.players.map(seatView),
        h(
          "div",
          { class: "pot", "aria-label": `${t("table.pot")} ${money(pot)}` },
          h("span", { class: "pot-label" }, t("table.pot")),
          h("span", { class: "pot-amount" }, money(pot)),
          hd ? h("span", { class: "street" }, t(`street.${hd.street}`)) : null,
        ),
      ),
    ),
    hd && live.length > 1 ? h("p", { class: "hint" }, t("table.tapHint")) : null,
    h("div", { class: "controls" }, controls),
  );
}

// ---------- dialogs ----------

function showActions(id) {
  const p = G.player(state, id);
  const hd = state.hand;
  const call = G.toCall(state, id);
  const pot = G.potTotal(state);
  const step = state.settings.bb;
  const clamp = (n) => Math.max(0, Math.min(p.stack, Math.round(n)));
  const amount = numberField(t("act.amount"), clamp(call + hd.minRaise), { min: 0, step });
  const betBtn = h("button", { class: "btn primary", type: "button" });
  const refresh = () => {
    const v = clamp(+amount.input.value || 0);
    betBtn.textContent = v >= p.stack ? t("act.allin", { amount: money(p.stack) }) : t("act.bet", { amount: money(v) });
    betBtn.disabled = v <= 0;
  };
  amount.input.addEventListener("input", refresh);
  const setAmount = (n) => { amount.input.value = clamp(n); refresh(); };
  refresh();

  let dlg;
  const act = (fn) => { dlg.close(); commit(fn); };
  betBtn.addEventListener("click", () => act(() => G.bet(state, id, clamp(+amount.input.value || 0))));

  const body = h(
    "div",
    { class: "actions" },
    h("p", { class: "act-info" }, h("span", {}, money(p.stack)), h("span", {}, t("act.toCall", { amount: money(call) }))),
    h(
      "div",
      { class: "row2" },
      h("button", { class: "btn danger", type: "button", onclick: () => act(() => G.fold(state, id)) }, t("act.fold")),
      h("button", { class: "btn", type: "button", onclick: () => act(() => G.bet(state, id, call)) }, call ? t("act.call", { amount: money(call) }) : t("act.check")),
    ),
    h(
      "div",
      { class: "quick" },
      h("button", { class: "btn small", type: "button", onclick: () => setAmount(call + hd.minRaise) }, t("act.minraise")),
      h("button", { class: "btn small", type: "button", onclick: () => setAmount(call + (pot + call) / 2) }, t("act.half")),
      h("button", { class: "btn small", type: "button", onclick: () => setAmount(call + pot + call) }, t("act.pot")),
      h("button", { class: "btn small", type: "button", onclick: () => setAmount(p.stack) }, "All-in"),
    ),
    h(
      "div",
      { class: "stepper" },
      h("button", { class: "icon-btn", type: "button", "aria-label": t("act.less"), onclick: () => setAmount((+amount.input.value || 0) - step) }, "−"),
      amount.field,
      h("button", { class: "icon-btn", type: "button", "aria-label": t("act.more"), onclick: () => setAmount((+amount.input.value || 0) + step) }, "＋"),
    ),
    betBtn,
  );
  dlg = openDialog(p.name, body);
  dlg.style.setProperty("--seat", colorOf(id));
}

function showAward() {
  const pots = G.computePots(state);
  const picks = pots.map((pot) => new Set(pot.eligible.length === 1 ? pot.eligible : []));
  const confirm = h("button", { class: "btn primary big", type: "button" }, t("award.confirm"));
  const sections = h("div", { class: "pots" });
  let sideNo = 0;

  const draw = () => {
    sideNo = 0;
    sections.replaceChildren(
      ...pots.map((pot, i) => {
        const title = i === 0 ? t("award.main") : t("award.side", { n: ++sideNo });
        if (pot.eligible.length === 1) {
          return h("div", { class: "pot-pick" }, h("h3", {}, `${title} · ${money(pot.amount)}`), h("p", { class: "hint" }, t("award.back", { name: G.player(state, pot.eligible[0]).name })));
        }
        return h(
          "div",
          { class: "pot-pick" },
          h("h3", {}, `${title} · ${money(pot.amount)}`),
          h(
            "div",
            { class: "pick-list" },
            pot.eligible.map((id) =>
              h(
                "button",
                {
                  type: "button",
                  class: `pick${picks[i].has(id) ? " on" : ""}`,
                  style: { "--seat": colorOf(id) },
                  "aria-pressed": String(picks[i].has(id)),
                  onclick: () => {
                    picks[i].has(id) ? picks[i].delete(id) : picks[i].add(id);
                    draw();
                  },
                },
                G.player(state, id).name,
              ),
            ),
          ),
        );
      }),
    );
    confirm.disabled = picks.some((s) => s.size === 0);
  };
  draw();

  const dlg = openDialog(t("award.title"), h("div", {}, h("p", { class: "hint" }, t("award.hint")), sections), [confirm]);
  confirm.addEventListener("click", () => {
    dlg.close();
    commit(() => G.award(state, picks.map((s) => [...s])));
  });
}

function confirmRebuy(p) {
  const amount = state.settings.startStack;
  const ok = h("button", { class: "btn primary", type: "button" }, t("table.rebuy", { amount: money(amount) }));
  const dlg = openDialog(p.name, h("p", {}, t("table.rebuy", { amount: money(amount) })), [ok]);
  ok.addEventListener("click", () => {
    dlg.close();
    commit(() => G.rebuy(state, p.id, amount));
  });
}

function showLog() {
  const fmtTime = (ms) => new Intl.DateTimeFormat(lang(), { hour: "2-digit", minute: "2-digit" }).format(ms);
  const items = state.log.map((e) => {
    if (e.type === "cancel") return h("li", {}, h("small", {}, fmtTime(e.at)), t("log.cancelled", { n: e.no }));
    if (e.type === "rebuy") return h("li", {}, h("small", {}, fmtTime(e.at)), t("log.rebuy", { name: e.name, amount: money(e.amount) }));
    return h(
      "li",
      {},
      h("small", {}, fmtTime(e.at)),
      h("strong", {}, `${t("log.hand", { n: e.no })} · ${t("table.pot")} ${money(e.pot)}`),
      h(
        "span",
        { class: "deltas" },
        e.results.map((r) => h("span", { class: r.delta > 0 ? "plus" : r.delta < 0 ? "minus" : "" }, `${r.name} ${r.delta > 0 ? "+" : ""}${money(r.delta)}`)),
      ),
    );
  });
  openDialog(t("log.title"), items.length ? h("ol", { class: "log" }, items) : h("p", { class: "hint" }, t("log.empty")));
}

function showSettings() {
  const s = state.settings;
  const locked = !!state.hand;
  const sb = numberField(t("setup.sb"), s.sb, { min: 1 });
  const bb = numberField(t("setup.bb"), s.bb, { min: 1 });
  const rows = state.players.map((p) => {
    const name = h("input", { type: "text", value: p.name, maxLength: 16, "aria-label": t("settings.name") });
    const stack = h("input", { type: "number", inputMode: "numeric", min: 0, value: p.stack, disabled: locked, "aria-label": `${t("settings.stack")} ${p.name}` });
    return { p, name, stack, el: h("div", { class: "name-row" }, h("span", { class: "chip-dot", style: { background: colorOf(p.id) } }), name, stack) };
  });
  const langSel = h("select", { "aria-label": t("settings.language") }, Object.entries(LANGS).map(([code, label]) => h("option", { value: code, selected: code === lang() }, label)));
  const error = h("p", { class: "error", role: "alert" });

  const saveBtn = h("button", { class: "btn primary", type: "button" }, t("settings.save"));
  const body = h(
    "div",
    { class: "settings" },
    h("h3", {}, t("settings.blinds")),
    h("div", { class: "row2" }, sb.field, bb.field),
    h("h3", {}, t("settings.players")),
    rows.map((r) => r.el),
    locked ? h("p", { class: "hint" }, t("settings.stackLocked")) : null,
    h("h3", {}, t("settings.language")),
    langSel,
    error,
    h(
      "div",
      { class: "danger-zone" },
      locked ? h("button", { class: "btn", type: "button", onclick: () => { dlg.close(); commit(() => G.cancelHand(state)); } }, t("settings.cancelHand")) : null,
      h(
        "button",
        {
          class: "btn danger",
          type: "button",
          onclick: () => {
            if (!window.confirm(t("settings.confirmNew"))) return;
            dlg.close();
            commit(() => { state.phase = "setup"; state.hand = null; });
          },
        },
        t("settings.newGame"),
      ),
    ),
  );
  const dlg = openDialog(t("settings.title"), body, [saveBtn]);
  saveBtn.addEventListener("click", () => {
    const v = { sb: +sb.input.value, bb: +bb.input.value };
    const stacksOk = rows.every((r) => Number.isInteger(+r.stack.value) && +r.stack.value >= 0);
    if (!(v.sb > 0 && v.bb >= v.sb && Number.isInteger(v.sb) && Number.isInteger(v.bb)) || !stacksOk) {
      error.textContent = t("setup.invalid");
      return;
    }
    dlg.close();
    commit(() => {
      state.settings.sb = v.sb;
      state.settings.bb = v.bb;
      state.settings.lang = langSel.value;
      setLang(langSel.value);
      for (const r of rows) {
        r.p.name = r.name.value.trim() || r.p.name;
        if (!locked) r.p.stack = +r.stack.value;
      }
    });
  });
}

// ---------- install and offline ----------

async function install() {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  render();
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installPrompt = e;
  render();
});

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

render();
