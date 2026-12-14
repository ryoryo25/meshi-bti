(function () {
  "use strict";

  const DATA = window.MESHI_BTI_DATA;
  if (!DATA) return;

  const { GENRES, COMBINATIONS } = DATA;
  const HISTORY_KEY = "meshi-bti-history-v1";
  const MAX_HISTORY = 8;

  const state = {
    selected: [null, null, null],
    locked: [false, false, false],
    hasResult: false,
    isRolling: false,
    selectedDish: null,
    history: []
  };

  const dom = {
    slotsGrid: document.getElementById("slots-grid"),
    rollButton: document.getElementById("roll-button"),
    unlockAllButton: document.getElementById("unlock-all-button"),
    resultCode: document.getElementById("result-code"),
    resultEmoji: document.getElementById("result-emoji"),
    resultTitle: document.getElementById("result-title"),
    resultTagline: document.getElementById("result-tagline"),
    dishesPanel: document.getElementById("dishes-panel"),
    dishesList: document.getElementById("dishes-list"),
    dishActionBar: document.getElementById("dish-action-bar"),
    dishActionTitle: document.getElementById("dish-action-title"),
    dishActionClose: document.getElementById("dish-action-close"),
    googleSearchLink: document.getElementById("google-search-link"),
    ubereatsSearchLink: document.getElementById("ubereats-search-link"),
    copyButton: document.getElementById("copy-button"),
    copyFeedback: document.getElementById("copy-feedback"),
    shareXLink: document.getElementById("share-x-link"),
    historyList: document.getElementById("history-list"),
    clearHistoryButton: document.getElementById("clear-history-button"),
    encyclopediaGrid: document.getElementById("encyclopedia-grid")
  };

  function getOption(slotIndex, optionIndex) {
    return GENRES[slotIndex].options[optionIndex];
  }

  function getCurrentCode(indices = state.selected) {
    if (indices.some((idx) => idx === null)) return null;
    return indices.map((optIdx, slotIdx) => getOption(slotIdx, optIdx).code).join("");
  }

  function getFormattedCode(indices = state.selected) {
    return indices
      .map((optIdx, slotIdx) => (optIdx === null ? "?" : getOption(slotIdx, optIdx).code))
      .join("-");
  }

  function getComboLabels(indices = state.selected) {
    if (indices.some((idx) => idx === null)) return [];
    return indices.map((optIdx, slotIdx) => getOption(slotIdx, optIdx).label);
  }

  function indicesFromCode(code) {
    if (!code || typeof code !== "string") return null;
    const clean = code.toUpperCase().replace(/[^A-Z]/g, "");
    if (clean.length !== 3 || !COMBINATIONS[clean]) return null;

    const result = [];
    for (let i = 0; i < 3; i += 1) {
      const idx = GENRES[i].options.findIndex((opt) => opt.code === clean[i]);
      if (idx === -1) return null;
      result.push(idx);
    }
    return result;
  }

  function pickRandomIndex(slotIndex) {
    const count = GENRES[slotIndex].options.length;
    return Math.floor(Math.random() * count);
  }

  function loadHistory() {
    try {
      const raw = window.localStorage.getItem(HISTORY_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((code) => typeof code === "string" && Boolean(COMBINATIONS[code])).slice(0, MAX_HISTORY);
    } catch {
      return [];
    }
  }

  function saveHistory() {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history));
    } catch {
      // Ignore storage errors in private browsing or restricted contexts
    }
  }

  function pushHistory(code) {
    const filtered = state.history.filter((item) => item !== code);
    state.history = [code, ...filtered].slice(0, MAX_HISTORY);
    saveHistory();
    renderHistory();
  }

  function updateShareLinks(code) {
    const combo = COMBINATIONS[code];
    const labels = getComboLabels();
    const formatted = getFormattedCode();

    let shareUrl = "";
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("type", code);
      shareUrl = url.toString();
    } catch {
      shareUrl = window.location.href;
    }

    const tweetText = `今日の飯BTIは【${formatted}：${combo.title}】(${labels.join(" × ")})！\nおすすめ: ${combo.dishes.slice(0, 2).join(" / ")} #飯BTI`;
    const intent = new URL("https://twitter.com/intent/tweet");
    intent.searchParams.set("text", tweetText);
    if (shareUrl.startsWith("http")) {
      intent.searchParams.set("url", shareUrl);
    }
    dom.shareXLink.href = intent.toString();
  }

  function updateUrlParam(code) {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("type", code);
      window.history.replaceState(null, "", url.toString());
    } catch {
      // Ignore history API errors on restricted origins
    }
  }

  function buildSlots() {
    dom.slotsGrid.innerHTML = "";

    GENRES.forEach((genre, slotIdx) => {
      const card = document.createElement("article");
      card.className = "slot-card";
      card.dataset.slot = String(slotIdx);

      const top = document.createElement("div");
      top.className = "slot-top";

      const meta = document.createElement("div");
      meta.className = "slot-meta";
      meta.innerHTML = `<span class="slot-name">${genre.label}</span><span class="slot-subtitle">${genre.subtitle}</span>`;

      const lockBtn = document.createElement("button");
      lockBtn.type = "button";
      lockBtn.className = "lock-btn";
      lockBtn.setAttribute("aria-pressed", "false");
      lockBtn.textContent = "🔓 固定";
      lockBtn.addEventListener("click", () => {
        if (state.isRolling || state.selected[slotIdx] === null) return;
        state.locked[slotIdx] = !state.locked[slotIdx];
        renderSlots();
      });

      top.append(meta, lockBtn);

      const valueWrap = document.createElement("div");
      valueWrap.className = "slot-value-wrap";
      valueWrap.innerHTML = `
        <span class="slot-emoji" aria-hidden="true"></span>
        <div class="slot-value-text">
          <span class="slot-value"></span>
          <span class="slot-code-label"></span>
        </div>
      `;

      const pills = document.createElement("div");
      pills.className = "slot-pills";
      genre.options.forEach((opt, optIdx) => {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "option-pill";
        pill.textContent = opt.label;
        pill.addEventListener("click", () => {
          if (state.isRolling) return;
          const wasSame = state.selected[slotIdx] === optIdx;
          state.selected[slotIdx] = optIdx;
          state.locked[slotIdx] = wasSame ? !state.locked[slotIdx] : true;
          if (state.selected.every((v) => v !== null)) {
            state.hasResult = true;
            const code = getCurrentCode();
            if (code) updateUrlParam(code);
          } else {
            state.hasResult = false;
          }
          renderAll();
        });
        pills.appendChild(pill);
      });

      card.append(top, valueWrap, pills);
      dom.slotsGrid.appendChild(card);
    });
  }

  function renderSlots(overrideIndices = null) {
    const activeIndices = overrideIndices || state.selected;
    const slotCards = dom.slotsGrid.querySelectorAll(".slot-card");

    slotCards.forEach((card, slotIdx) => {
      const optIdx = activeIndices[slotIdx];
      const isLocked = state.locked[slotIdx];
      const lockBtn = card.querySelector(".lock-btn");
      const pills = card.querySelectorAll(".option-pill");

      GENRES[slotIdx].options.forEach((o) => card.classList.remove(o.colorClass));

      if (optIdx === null || optIdx === undefined) {
        card.classList.add("is-empty");
        card.classList.remove("is-locked");
        lockBtn.disabled = true;
        lockBtn.setAttribute("aria-pressed", "false");
        lockBtn.textContent = "🔓 固定";

        card.querySelector(".slot-emoji").textContent = "？";
        card.querySelector(".slot-value").textContent = "？？？";
        card.querySelector(".slot-code-label").textContent = "未診断";

        pills.forEach((pill) => {
          pill.classList.remove("is-active");
        });
        return;
      }

      const option = getOption(slotIdx, optIdx);
      card.classList.remove("is-empty");
      card.classList.toggle("is-locked", isLocked);
      card.classList.add(option.colorClass);

      lockBtn.disabled = false;
      lockBtn.setAttribute("aria-pressed", String(isLocked));
      lockBtn.textContent = isLocked ? "🔒 固定中" : "🔓 固定";

      card.querySelector(".slot-emoji").textContent = option.emoji;
      card.querySelector(".slot-value").textContent = option.label;
      card.querySelector(".slot-code-label").textContent = `${option.code} ・ ${option.en}`;

      pills.forEach((pill, i) => {
        pill.classList.toggle("is-active", i === optIdx);
      });
    });

    const anyLocked = state.locked.some(Boolean);
    dom.unlockAllButton.hidden = !anyLocked;
  }

  function extractSearchQuery(dish) {
    return dish.replace(/（[^）]*）/g, "").replace(/\([^)]*\)/g, "").trim();
  }

  function renderDishActionBar() {
    const chips = dom.dishesList.querySelectorAll(".dish-chip");

    if (!state.hasResult || !state.selectedDish) {
      dom.dishActionBar.hidden = true;
      chips.forEach((chip) => {
        chip.classList.remove("is-selected");
        chip.setAttribute("aria-pressed", "false");
      });
      return;
    }

    const query = extractSearchQuery(state.selectedDish);
    dom.dishActionTitle.textContent = `「${state.selectedDish}」のお店を探す`;
    dom.googleSearchLink.href = `https://www.google.com/search?q=${encodeURIComponent(`${query} 近く`)}`;
    dom.ubereatsSearchLink.href = `https://www.ubereats.com/jp/search?q=${encodeURIComponent(query)}`;
    dom.dishActionBar.hidden = false;

    chips.forEach((chip) => {
      const isSelected = chip.dataset.dish === state.selectedDish;
      chip.classList.toggle("is-selected", isSelected);
      chip.setAttribute("aria-pressed", String(isSelected));
    });
  }

  function renderResult() {
    state.selectedDish = null;

    if (!state.hasResult) {
      dom.resultCode.textContent = "?-?-?";
      dom.resultCode.classList.add("is-placeholder");
      dom.resultEmoji.textContent = "🍽️";
      dom.resultTitle.textContent = "今日の飯BTIを診断しよう";
      dom.resultTagline.textContent = "ボタンを押すと、系統・主食・メインの3ジャンルからランダムに決まります。";
      dom.dishesPanel.hidden = true;
      dom.dishesList.innerHTML = "";
      dom.copyFeedback.textContent = "";
      renderDishActionBar();
      renderEncyclopediaSelection(null);
      return;
    }

    const code = getCurrentCode();
    const combo = code ? COMBINATIONS[code] : null;
    if (!combo) return;

    dom.resultCode.classList.remove("is-placeholder");
    dom.dishesPanel.hidden = false;
    dom.resultCode.textContent = getFormattedCode();
    dom.resultEmoji.textContent = combo.emoji;
    dom.resultTitle.textContent = combo.title;
    dom.resultTagline.textContent = combo.tagline;

    dom.dishesList.innerHTML = "";
    combo.dishes.forEach((dish) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dish-chip";
      btn.dataset.dish = dish;
      btn.setAttribute("aria-pressed", "false");
      btn.innerHTML = `<span>${dish}</span><span class="dish-chip-icon" aria-hidden="true">🔍</span>`;
      btn.addEventListener("click", () => {
        if (state.isRolling) return;
        state.selectedDish = state.selectedDish === dish ? null : dish;
        renderDishActionBar();
      });
      li.appendChild(btn);
      dom.dishesList.appendChild(li);
    });

    renderDishActionBar();
    updateShareLinks(code);
    renderEncyclopediaSelection(code);
  }

  function renderHistory() {
    dom.historyList.innerHTML = "";
    if (state.history.length === 0) {
      dom.clearHistoryButton.hidden = true;
      const p = document.createElement("p");
      p.className = "empty-note";
      p.textContent = "まだ履歴がありません。上のボタンから診断してみましょう！";
      dom.historyList.appendChild(p);
      return;
    }

    dom.clearHistoryButton.hidden = false;
    state.history.forEach((code) => {
      const combo = COMBINATIONS[code];
      const indices = indicesFromCode(code);
      if (!combo || !indices) return;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "history-item";
      const labels = getComboLabels(indices).join(" × ");
      btn.innerHTML = `<span>${combo.emoji}</span><span class="history-code">${code.split("").join("-")}</span><span>${labels}</span>`;
      btn.addEventListener("click", () => {
        if (state.isRolling) return;
        state.selected = indices;
        state.hasResult = true;
        updateUrlParam(code);
        renderAll();
      });
      dom.historyList.appendChild(btn);
    });
  }

  function renderEncyclopedia() {
    dom.encyclopediaGrid.innerHTML = "";

    Object.entries(COMBINATIONS).forEach(([code, combo]) => {
      const indices = indicesFromCode(code);
      if (!indices) return;

      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "type-tile";
      tile.dataset.code = code;
      const labels = getComboLabels(indices).join(" × ");
      tile.innerHTML = `
        <div class="type-tile-head">
          <span class="type-tile-code">${code.split("").join("-")}</span>
          <span>${combo.emoji}</span>
        </div>
        <div class="type-tile-title">${combo.title}</div>
        <div class="type-tile-combo">${labels}</div>
      `;

      tile.addEventListener("click", () => {
        if (state.isRolling) return;
        state.selected = indices;
        state.hasResult = true;
        updateUrlParam(code);
        renderAll();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });

      dom.encyclopediaGrid.appendChild(tile);
    });
  }

  function renderEncyclopediaSelection(activeCode) {
    const tiles = dom.encyclopediaGrid.querySelectorAll(".type-tile");
    tiles.forEach((tile) => {
      tile.classList.toggle("is-selected", tile.dataset.code === activeCode);
    });
  }

  function renderAll() {
    renderSlots();
    renderResult();
  }

  function roll() {
    if (state.isRolling) return;

    state.selectedDish = null;
    renderDishActionBar();

    const target = state.selected.map((current, slotIdx) =>
      state.locked[slotIdx] && current !== null ? current : pickRandomIndex(slotIdx)
    );

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      state.selected = target;
      state.hasResult = true;
      const code = getCurrentCode();
      updateUrlParam(code);
      renderAll();
      pushHistory(code);
      return;
    }

    state.isRolling = true;
    dom.rollButton.disabled = true;
    dom.copyFeedback.textContent = "";
    if (!state.hasResult) {
      dom.resultTitle.textContent = "診断中...";
    }

    const slotCards = Array.from(dom.slotsGrid.querySelectorAll(".slot-card"));
    const displayIndices = state.selected.map((v, i) =>
      state.locked[i] && v !== null ? v : pickRandomIndex(i)
    );
    const settleTimes = [280, 460, 640];
    const settled = [false, false, false];
    const startTime = performance.now();

    slotCards.forEach((card, i) => {
      card.classList.remove("is-settled");
      if (!state.locked[i]) {
        card.classList.add("is-spinning");
      }
    });

    const intervalId = window.setInterval(() => {
      const elapsed = performance.now() - startTime;

      for (let i = 0; i < 3; i += 1) {
        if (settled[i]) continue;

        if (state.locked[i] || elapsed >= settleTimes[i]) {
          settled[i] = true;
          displayIndices[i] = target[i];
          slotCards[i].classList.remove("is-spinning");
          if (!state.locked[i]) {
            slotCards[i].classList.add("is-settled");
          }
        } else {
          displayIndices[i] = pickRandomIndex(i);
        }
      }

      renderSlots(displayIndices);

      if (settled.every(Boolean)) {
        window.clearInterval(intervalId);
        state.selected = target;
        state.hasResult = true;
        state.isRolling = false;
        dom.rollButton.disabled = false;

        const code = getCurrentCode();
        updateUrlParam(code);
        renderAll();
        pushHistory(code);
      }
    }, 65);
  }

  async function copyResult() {
    if (!state.hasResult) return;
    const code = getCurrentCode();
    const combo = code ? COMBINATIONS[code] : null;
    if (!combo) return;
    const labels = getComboLabels().join(" × ");
    const formatted = getFormattedCode();
    const text = `【飯BTI診断結果】${formatted}：${combo.title}（${labels}）\nおすすめ例：${combo.dishes.join("・")}`;

    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        copied = document.execCommand("copy");
      } catch {
        copied = false;
      }
      document.body.removeChild(textarea);
    }

    dom.copyFeedback.textContent = copied
      ? "診断結果をクリップボードにコピーしました！"
      : "コピーに失敗しました。ブラウザの権限をご確認ください。";
  }

  function init() {
    buildSlots();
    renderEncyclopedia();
    state.history = loadHistory();
    renderHistory();

    let initialIndices = null;
    try {
      const params = new URLSearchParams(window.location.search);
      initialIndices = indicesFromCode(params.get("type"));
    } catch {
      initialIndices = null;
    }

    if (initialIndices) {
      state.selected = initialIndices;
      state.hasResult = true;
    } else {
      state.selected = [null, null, null];
      state.hasResult = false;
    }

    renderAll();

    dom.rollButton.addEventListener("click", roll);

    dom.unlockAllButton.addEventListener("click", () => {
      if (state.isRolling) return;
      state.locked = [false, false, false];
      renderSlots();
    });

    dom.copyButton.addEventListener("click", copyResult);

    dom.dishActionClose.addEventListener("click", () => {
      state.selectedDish = null;
      renderDishActionBar();
    });

    dom.clearHistoryButton.addEventListener("click", () => {
      state.history = [];
      saveHistory();
      renderHistory();
    });

    document.addEventListener("keydown", (event) => {
      const tag = event.target && event.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON" || tag === "A" || tag === "SUMMARY") {
        return;
      }
      if (event.code === "Space" || event.code === "Enter") {
        event.preventDefault();
        roll();
      }
    });
  }

  init();
})();
