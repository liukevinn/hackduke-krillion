// Lightweight single-run driver for the descent engine.
// Mirrors the phase flow of the live daily game:
//   intro → preview (3s) → answering (timer) → feedback (plunge) → … → done
(function () {
  "use strict";

  const CFG = window.KRILLION_CONFIG || {};
  const { createDescentEngine, playSfx, outcomeToPlunge } = window.KrillionEngine;
  const { TIERS, SCORE_BANDS, bandFor, MAX_DAY_SCORE, MISS_EMOJI } = window.KrillionTiers;

  const ROUNDS = 7;
  const PREVIEW_MS = 3000;
  const ANSWER_MS = Math.max(1, Number(CFG.answerSeconds) || 25) * 1000;
  const TIER_KEYS = Object.keys(TIERS);

  const prompts = (CFG.prompts || []).slice(0, ROUNDS);
  if (!prompts.length) prompts.push({ text: "Name anything", answers: {} });
  // Fewer than 7 prompts → after the last one, DESCEND resets to the start screen.

  const root = document.querySelector(".ds-root");
  const host = document.getElementById("engine-host");
  const overlay = document.getElementById("overlay");
  const menuBtn = document.querySelector(".SiteMenu-module__22gvxa__trigger");

  const engine = createDescentEngine(host, {});

  // ── state ──────────────────────────────────────────────────
  const S = {
    phase: "intro",
    round: 0,
    results: [],
    previewEndsAt: 0,
    answerEndsAt: 0,
    frozenRemaining: null, // timer pause (skit helper)
    submitting: false,
    plungeDone: false,
    forcedTier: null, // skit helper: Ctrl/Alt+1..7
  };

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const norm = (s) =>
    String(s)
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const titleCase = (s) => s.trim().replace(/^\p{L}/u, (c) => c.toUpperCase());
  const totalScore = () => S.results.reduce((a, r) => a + r.score, 0);

  function lookup(prompt, raw) {
    const n = norm(raw);
    if (!n) return null;
    const entries = Object.entries(prompt.answers || {});
    const variants = [n, n.replace(/^(the|a|an) /, ""), n.replace(/s$/, ""), n.replace(/es$/, "")];
    for (const [k, v] of entries) {
      const kn = norm(k);
      const kv = [kn, kn.replace(/^(the|a|an) /, ""), kn.replace(/s$/, "")];
      if (variants.some((x) => kv.includes(x))) {
        const spec = typeof v === "string" ? { tier: v } : v || {};
        return { key: k, ...spec };
      }
    }
    return null;
  }

  // ── rendering helpers ──────────────────────────────────────
  function setPhase(p) {
    S.phase = p;
    root.dataset.phase = p;
    if (p === "intro") menuBtn.removeAttribute("data-diving");
    else menuBtn.setAttribute("data-diving", "true");
  }

  const GEAR =
    '<svg viewBox="0 0 20 20" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M6 4H14V6H16V14H14V16H6V14H4V6H6Z M8 1H12V4H8Z M8 16H12V19H8Z M1 8H4V12H1Z M16 8H19V12H16Z M3 3H6V6H3Z M14 3H17V6H14Z M3 14H6V17H3Z M14 14H17V17H14Z M8 8H12V12H8Z"></path></svg>';
  const SHIRT =
    '<svg viewBox="0 0 20 20" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M4 3H8V5H4Z M12 3H16V5H12Z M2 5H18V9H2Z M5 9H15V17H5Z M9 5H11V7H9Z"></path></svg>';

  function renderIntro() {
    const puffer = CFG.showPufferParty === false
      ? ""
      : `<a href="#" class="GameDiscovery-module__sRLeRq__link GameDiscovery-module__sRLeRq__home" onclick="return false">
           <span class="GameDiscovery-module__sRLeRq__newMode">Beta · limited time</span>
           <span class="GameDiscovery-module__sRLeRq__heading">
             <span class="GameDiscovery-module__sRLeRq__puffer" aria-hidden="true"><img src="gen/party/puffer-0.png" width="52" height="52" alt=""></span>
             <span class="GameDiscovery-module__sRLeRq__title">Puffer Party</span>
           </span>
           <span class="GameDiscovery-module__sRLeRq__activity"><span class="GameDiscovery-module__sRLeRq__live" aria-hidden="true"></span>${Number(CFG.pufferPartyPlaying ?? 7495).toLocaleString("en-US")} playing</span>
         </a>`;
    overlay.innerHTML = `
      <button type="button" class="SettingsControl-module__MfdTzG__trigger" aria-label="Open settings">${GEAR}</button>
      <button type="button" class="CharacterControl-module__6oQ2ua__trigger" aria-label="Open wardrobe">${SHIRT}</button>
      <div class="ds-intro">
        <div class="ds-intro-inner">
          <details class="ds-howto">
            <summary>how to play</summary>
            <ul>
              <li>7 prompts a day. same for everyone.</li>
              <li>${Math.round(ANSWER_MS / 1000)} seconds to name one thing.</li>
              <li>rare answers score big. obvious ones float.</li>
              <li>the pick that feels clever? the school thought of it too.</li>
              <li>every point sinks you 10 metres. 700 is the trench.</li>
              <li>one dive per day. no second chances.</li>
            </ul>
          </details>
          <div class="DailyIntro-module__e61tQq__actions">
            ${puffer}
            <button class="ds-begin-btn">▼ BEGIN DESCENT ▼</button>
          </div>
          <div class="ds-intro-meta" style="flex-wrap:wrap">
            <span>dive #${esc(CFG.diveNumber ?? 144)}${CFG.streak != null ? ` · streak ${esc(CFG.streak)}` : ""}</span>
            <div class="flex flex-wrap items-center gap-[10px]">
              <a href="#" onclick="return false">ARCHIVE ⟲</a>
              <a href="#" onclick="return false">THEMED PACKS</a>
              <a href="#" onclick="return false">UNLIMITED ∞</a>
            </div>
          </div>
        </div>
      </div>`;
    overlay.querySelector(".ds-begin-btn").addEventListener("click", () => {
      playSfx("begin");
      startRound(0);
    });
  }

  function renderPreview() {
    const secs = Math.max(0, Math.ceil((S.previewEndsAt - performance.now()) / 1000));
    let pill = overlay.querySelector(".ds-preview-pill");
    if (!pill) {
      overlay.innerHTML = `<div class="ds-preview-pill ds-px">descending · the clock starts in <b></b></div>`;
      pill = overlay.querySelector(".ds-preview-pill");
    }
    const b = pill.querySelector("b");
    if (b.textContent !== String(secs)) b.textContent = String(secs);
  }

  let rejectKey = 0;
  function renderDock() {
    overlay.innerHTML = `
      <div class="ds-reject-slot"></div>
      <form class="ds-dock" autocomplete="off">
        <div class="ds-dock-inner">
          <div class="ds-sonar-wrap">
            <div class="ds-sonar-scope"><div class="ds-sweep"></div></div>
            <div class="ds-time-digits">${Math.ceil(ANSWER_MS / 1000)}</div>
          </div>
          <div class="ds-input-col">
            <input class="ds-input" placeholder="type one answer…" autocomplete="off" autocorrect="off"
              autocapitalize="off" spellcheck="false" enterkeyhint="send" maxlength="256" aria-label="Your answer">
            <div class="ds-fuse"><div class="ds-fuse-fill" style="transform:scaleX(1)"></div></div>
          </div>
          <button type="submit" class="ds-dive-btn" disabled>DIVE</button>
        </div>
      </form>`;
    const form = overlay.querySelector(".ds-dock");
    const input = overlay.querySelector(".ds-input");
    const btn = overlay.querySelector(".ds-dive-btn");
    btn.addEventListener("mousedown", (e) => e.preventDefault());
    input.addEventListener("input", () => {
      if (S.submitting) return;
      clearReject();
      btn.disabled = !input.value.trim();
      const r = input.getBoundingClientRect();
      const x = r.left + 14 + Math.min(11 * input.value.length, r.width - 28);
      engine.typeFx(x, r.top);
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const t = input.value.trim();
      if (t && !S.submitting) submit(t, false);
    });
    requestAnimationFrame(() => input.focus());
  }

  function showReject(msg) {
    const slot = overlay.querySelector(".ds-reject-slot");
    if (!slot) return;
    rejectKey++;
    slot.innerHTML = `<div class="ds-reject ds-reject-shake" aria-live="polite" data-k="${rejectKey}">${esc(msg)}</div>`;
  }
  function clearReject() {
    const slot = overlay.querySelector(".ds-reject-slot");
    if (slot) slot.innerHTML = "";
  }

  function tickDock() {
    const dock = overlay.querySelector(".ds-dock");
    if (!dock) return;
    const remaining = S.frozenRemaining ?? Math.max(0, S.answerEndsAt - performance.now());
    const hot = remaining <= 3050;
    dock.classList.toggle("hot", hot);
    overlay.querySelector(".ds-sweep").classList.toggle("hot", hot);
    const digits = overlay.querySelector(".ds-time-digits");
    digits.classList.toggle("hot", hot);
    const n = String(Math.ceil(remaining / 1000));
    if (digits.textContent !== n) digits.textContent = n;
    overlay.querySelector(".ds-fuse-fill").style.transform = `scaleX(${remaining / ANSWER_MS})`;
    engine.setUrgency(1 - remaining / ANSWER_MS);
    return remaining;
  }

  function renderFeedbackButton() {
    const last = S.round >= ROUNDS - 1;
    overlay.innerHTML = `<div class="ds-next-wrap"><button class="ds-next-btn">${last ? "SURFACE ▲" : "DESCEND ▼"}</button></div>`;
    overlay.querySelector(".ds-next-btn").addEventListener("click", advance);
  }

  // ── flow ──────────────────────────────────────────────────
  function startRound(i) {
    S.round = i;
    S.plungeDone = false;
    S.forcedTier = null;
    S.frozenRemaining = null;
    S.previewEndsAt = performance.now() + PREVIEW_MS;
    setPhase("preview");
    overlay.innerHTML = "";
    renderPreview();
    engine.descendToRound(i, prompts[i].text, 2400);
  }

  function startAnswering() {
    S.answerEndsAt = performance.now() + ANSWER_MS;
    setPhase("answering");
    renderDock();
    tickDock();
  }

  function missResult(raw, quip) {
    return { promptText: prompts[S.round].text, rawAnswer: raw, answer: null, tier: null, score: 0, ...(quip ? { quip } : {}) };
  }

  function submit(text, final) {
    const input = overlay.querySelector(".ds-input");
    S.submitting = true;
    const btn = overlay.querySelector(".ds-dive-btn");
    if (btn) { btn.textContent = "…"; btn.disabled = true; }
    clearReject();
    if (input) engine.submitFx(input.getBoundingClientRect());

    setTimeout(() => {
      S.submitting = false;
      if (S.phase !== "answering") return;
      const prompt = prompts[S.round];
      let hit = lookup(prompt, text);
      if (S.forcedTier) hit = { ...(hit || {}), tier: S.forcedTier === "miss" ? null : S.forcedTier, forced: true };
      const unknown = CFG.unknownAnswer || "reject";

      if (hit && hit.tier && TIERS[hit.tier]) {
        return finish({
          promptText: prompt.text,
          rawAnswer: text,
          answer: hit.display || titleCase(text),
          tier: hit.tier,
          score: TIERS[hit.tier].score,
          quip: hit.quip,
        });
      }
      if (hit && hit.forced) return finish(missResult(text, hit.quip));
      if (!hit && TIERS[unknown]) {
        return finish({ promptText: prompt.text, rawAnswer: text, answer: titleCase(text), tier: unknown, score: TIERS[unknown].score });
      }
      if (final || unknown === "miss" || (hit && !hit.tier)) return finish(missResult(text, hit && hit.quip));

      // rejected: stay in answering
      if (btn) { btn.textContent = "DIVE"; btn.disabled = !input.value.trim(); }
      showReject(`"${text}": no echo. try again`);
      engine.rejectFx();
      input && input.focus();
    }, 260);
  }

  function finish(result) {
    S.results.push(result);
    setPhase("feedback");
    engine.setUrgency(0);
    overlay.innerHTML = "";
    const r = outcomeToPlunge(result, totalScore());
    engine.plunge(r, () => {
      S.plungeDone = true;
      renderFeedbackButton();
    });
  }

  function advance() {
    if (S.phase !== "feedback" || !S.plungeDone) return;
    if (S.round >= ROUNDS - 1) return surface();
    if (S.round >= prompts.length - 1) return location.reload();
    playSfx("descend");
    startRound(S.round + 1);
  }

  function surface() {
    setPhase("done");
    overlay.innerHTML = "";
    engine.finale();
    renderDone();
  }

  // ── results screen ─────────────────────────────────────────
  function tierIcon(tier, size, glow) {
    const color = tier === "miss" ? "var(--tier-miss)" : `var(--tier-${tier})`;
    const f = glow ? `drop-shadow(0 0 ${Math.max(4, size / 4)}px ${color})` : "";
    if (tier === "miss")
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" style="${glow ? `filter:${f}` : ""}"><circle cx="12" cy="12" r="7.5" stroke-dasharray="2.8 4"></circle></svg>`;
    return `<img src="tiers/${tier}.png" alt="" width="${size}" height="${size}" aria-hidden="true" draggable="false" style="image-rendering:pixelated;${glow ? `filter:${f}` : ""}">`;
  }

  function renderDone() {
    const score = totalScore();
    const band = bandFor(score);
    const log = S.results
      .map((e, n) => {
        const t = e.tier ? TIERS[e.tier] : null;
        const depth = t ? t.depth : 0.03;
        const color = t ? t.color : "var(--tier-miss)";
        return `<div class="relative">
          <div aria-hidden="true" class="absolute left-1/2 -translate-x-1/2 w-px" style="top:0;height:calc(${100 * depth}% - 8px);background:linear-gradient(180deg, transparent, ${color});opacity:.45"></div>
          <div class="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 animate-sink" style="top:${100 * depth}%;animation-delay:${90 * n}ms" title="Round ${n + 1}: ${esc(e.answer ?? "miss")}, ${e.score} pts">${tierIcon(e.tier ?? "miss", 19, !!t)}</div>
          <span class="absolute -bottom-5 left-1/2 -translate-x-1/2 font-mono-ui text-[11px] text-drift/70">${n + 1}</span>
        </div>`;
      })
      .join("");
    const grid = [0, 0.25, 0.5, 0.75, 1]
      .map(
        (v) => `<div>
          <div aria-hidden="true" class="absolute left-6 right-0 border-t border-dashed" style="top:${100 * v}%;border-color:var(--hairline);opacity:${v === 0 ? 1 : 0.5}"></div>
          <span class="absolute left-0 font-mono-ui text-[10px] text-drift/60 tabular-nums -translate-y-1/2" style="top:${100 * v}%">${v === 0 ? "0m" : `-${100 * v}`}</span>
        </div>`
      )
      .join("");
    const bands = SCORE_BANDS.map(
      (b) => `<li class="flex items-center gap-3 px-1.5 py-2 border-b last:border-b-0" style="border-color:var(--hairline)">
        ${tierIcon(b.tier, 17)}
        <span class="font-mono-ui text-[13px] tabular-nums w-[4.5rem] shrink-0" style="color:${TIERS[b.tier].color}">${b.range}</span>
        <span class="text-[15px] flex-1 min-w-0 ${band === b ? "text-foam" : "text-drift/70"}">${b.verdict}</span>
      </li>`
    ).join("");
    const catchList = S.results
      .map(
        (a, s) => `<li class="py-2.5 border-b last:border-b-0" style="border-color:var(--hairline)">
        <button type="button" class="flex items-center gap-3 w-full text-left">
          <span class="font-mono-ui text-[12px] text-drift/60 w-3 shrink-0">${s + 1}</span>
          ${tierIcon(a.tier ?? "miss", 19)}
          <div class="min-w-0 flex-1">
            <p class="font-mono-ui text-[12px] text-drift/70 truncate uppercase tracking-[0.05em]">${esc(a.promptText)}</p>
            <p class="text-[17px] text-foam truncate">${esc(a.answer ?? (a.rawAnswer ? `"${a.rawAnswer}"` : "—"))}</p>
          </div>
          <span class="font-mono-ui text-sm tabular-nums" style="color:${a.tier ? TIERS[a.tier].color : "var(--tier-miss)"}">${a.score}</span>
          <span class="font-mono-ui text-[11px] text-drift/50 w-3">+</span>
        </button>
      </li>`
      )
      .join("");
    const better =
      CFG.betterThan != null
        ? `<p class="font-mono-ui text-[13px] tracking-[0.14em] uppercase text-lumen-cyan mt-2">better than ${esc(CFG.betterThan)}% of today's players</p>`
        : "";
    const share = `Krillion #${CFG.diveNumber ?? 144} 🦐\n${score}\n\n${S.results.map((r) => (r.tier ? TIERS[r.tier].emoji : MISS_EMOJI)).join("")}`;

    overlay.innerHTML = `
      <div class="ds-done"><div class="ds-done-inner">
        <div class="flex flex-col gap-9 mt-1 pb-12 w-full">
          <div>
            <div class="flex items-baseline justify-between">
              <span class="ds-done-krill">KRILLION</span>
              <span class="font-mono-ui text-[13px] tracking-[0.14em] text-drift uppercase">Dive #${esc(CFG.diveNumber ?? 144)} complete</span>
            </div>
            <div class="flex items-baseline gap-2 mt-4">
              <span class="font-display text-[5rem] leading-none text-foam tabular-nums">${score}</span>
              <span class="font-mono-ui text-sm text-lumen-cyan tabular-nums ml-2">-${(10 * score).toLocaleString("en-US")}m</span>
            </div>
            ${better}
          </div>
          <div>
            <p class="fathom mb-3"><span>dive log</span><span class="fathom-depth">deeper = rarer</span></p>
            <div class="relative h-60">${grid}<div class="absolute inset-y-0 left-8 right-0 grid grid-cols-7">${log}</div></div>
            <div class="h-5"></div>
          </div>
          <section>
            <p class="fathom mb-1"><span>the bearing</span></p>
            <ul>${bands}</ul>
          </section>
          <div class="flex flex-col gap-4">
            <div class="flex gap-3"><button class="btn-descend flex-1 js-copy">Copy result</button></div>
            <div class="flex flex-col gap-6">
              <a href="#" class="DoneView-module__Ao4LTq__keepDiving js-again">KEEP DIVING ∞</a>
              <div class="flex flex-col gap-3">
                <a href="#" class="btn-quiet inline-block self-start" onclick="return false">ARCHIVE ⟲</a>
                <a href="#" class="btn-quiet inline-block self-start" onclick="return false">THEMED PACKS →</a>
              </div>
            </div>
          </div>
          <section>
            <p class="fathom mb-1"><span>the catch</span><span class="fathom-depth">tap a round for every answer</span></p>
            <ul>${catchList}</ul>
          </section>
          <section>
            <p class="fathom mb-2"><span>logbook</span></p>
            <p class="font-mono-ui text-[14px] tracking-[0.1em] text-drift uppercase tabular-nums">streak <span class="text-foam">${esc((CFG.streak ?? 0) + 1)}</span></p>
          </section>
        </div>
      </div></div>`;
    const copyBtn = overlay.querySelector(".js-copy");
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(share);
        copyBtn.textContent = "Copied ✓";
        setTimeout(() => (copyBtn.textContent = "Copy result"), 2000);
      } catch {}
    });
    overlay.querySelector(".js-again").addEventListener("click", (e) => {
      e.preventDefault();
      location.reload();
    });
  }

  // ── main loop ──────────────────────────────────────────────
  function loop() {
    const now = performance.now();
    if (S.phase === "preview") {
      if (now >= S.previewEndsAt) startAnswering();
      else renderPreview();
    } else if (S.phase === "answering") {
      const remaining = tickDock();
      if (remaining <= 0 && !S.submitting && S.frozenRemaining == null) {
        const input = overlay.querySelector(".ds-input");
        const t = input ? input.value.trim() : "";
        if (t) submit(t, true);
        else finish(missResult(null));
      }
    }
    requestAnimationFrame(loop);
  }

  // ── keyboard ───────────────────────────────────────────────
  window.addEventListener("keydown", (e) => {
    // Enter advances after a plunge (like the real game)
    if (e.key === "Enter" && S.phase === "feedback" && S.plungeDone && !e.repeat) {
      const t = e.target;
      if (!(t && /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(t.tagName))) {
        e.preventDefault();
        advance();
      }
      return;
    }
    // Invisible skit helpers (nothing shows on screen):
    //   Ctrl+1..6 → force the next submitted answer's tier
    //               (1 plankton, 2 too clever, 3 schooler, 4 rare, 5 deep cut, 6 krillion)
    //   Ctrl+0    → force a miss · Ctrl+Backspace → clear the forced tier
    //   Ctrl+P    → pause / resume the clock
    if (!e.ctrlKey) return;
    const k = e.key;
    if (/^[1-6]$/.test(k)) { S.forcedTier = TIER_KEYS[Number(k) - 1]; e.preventDefault(); }
    else if (k === "0") { S.forcedTier = "miss"; e.preventDefault(); }
    else if (k === "Backspace") { S.forcedTier = null; e.preventDefault(); }
    else if (k.toLowerCase() === "p" && S.phase === "answering") {
      e.preventDefault();
      if (S.frozenRemaining == null) S.frozenRemaining = Math.max(0, S.answerEndsAt - performance.now());
      else { S.answerEndsAt = performance.now() + S.frozenRemaining; S.frozenRemaining = null; }
    }
  });

  engine.intro();
  setPhase("intro");
  renderIntro();
  requestAnimationFrame(loop);
})();
