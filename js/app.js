// Main UI Controller for "Who is different?" Single-Player CLIL Chemistry Card Game
(function (global) {
  const CardPlay = global.CardPlay;
  const ELEMENTS = CardPlay.ELEMENTS;
  const VOCABULARY = CardPlay.VOCABULARY;
  const SCAFFOLD_TEMPLATES = CardPlay.SCAFFOLD_TEMPLATES;
  const Engine = CardPlay.Engine;
  const Speech = CardPlay.Speech;
  const createAtomSvg = CardPlay.createAtomSvg;

  const STORAGE_KEY = "clil_cardplay_stats_v1";

  const uiState = {
    view: "home",
    scaffoldLevel: "guided", // "bilingual" | "guided" | "immersion"
    setup: {
      roleMode: "detective",
      deckTier: "basic",
      enableSpecialCards: false
    },
    warmupFilter: "all",
    warmupSelectedSymbol: "O",
    match: null,
    selectedTemplateId: "state",
    slotValues: {},
    sttAwardedThisTurn: false,
    builderError: "",
    sttMessage: "",
    reflectionQuestions: [],
    reflectionAnswered: {},
    aiTimer: null,
    isSpeakingTurn: false,
    speakingLabel: "",
    turnSessionId: 0
  };

  function loadStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { matches: 0, wins: 0, sentencesSpoken: 0, languagePoints: 0 };
  }

  function saveStats(stats) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch (e) {}
  }

  let toastTimeout = null;
  function showToast(msg, duration) {
    const box = document.getElementById("toastBox");
    box.textContent = msg;
    box.classList.remove("hidden");
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(function () {
      box.classList.add("hidden");
    }, duration || 4200);
  }

  function showZh() {
    return uiState.scaffoldLevel === "bilingual";
  }

  function showGuidedZh() {
    return uiState.scaffoldLevel !== "immersion";
  }

  // Render an Element Card (PDF Fig. 2 & Fig. 4 style, 100% accurate data)
  function renderElementCardHtml(el, opts) {
    const options = opts || {};
    const zhVisible = options.forceBilingual || showGuidedZh();
    const propZhVisible = options.forceBilingual || showZh();

    const physHtml = el.physicalProps.map(function (p) {
      return (
        '<li class="prop-item prop-physical">' +
        '<span class="prop-label">Physical Property' + (zhVisible ? "・物理性質" : "") + "</span>" +
        "<span>" + p.en + "</span> " +
        '<button type="button" class="speak-mini-btn" data-speak="' + escapeAttr("One physical property of the element is that " + p.en + ".") + '">🔊</button>' +
        (propZhVisible ? '<span class="prop-zh">' + p.zh + "</span>" : "") +
        "</li>"
      );
    }).join("");

    const chemHtml = el.chemicalProps.map(function (c) {
      return (
        '<li class="prop-item prop-chemical">' +
        '<span class="prop-label">Chemical Property' + (zhVisible ? "・化學性質" : "") + "</span>" +
        "<span>" + c.en + "</span> " +
        '<button type="button" class="speak-mini-btn" data-speak="' + escapeAttr("One chemical property of the element is that " + c.en + ".") + '">🔊</button>' +
        (propZhVisible ? '<span class="prop-zh">' + c.zh + "</span>" : "") +
        "</li>"
      );
    }).join("");

    return (
      '<div class="element-card">' +
      '  <div class="element-card-top">' +
      '    <div class="symbol-block">' +
      '      <div class="nuclide-nums">' +
      '        <span title="質量數 (Mass number)">' + el.massNumber + "</span>" +
      '        <span title="原子序 (Atomic number)">' + el.atomicNumber + "</span>" +
      "      </div>" +
      '      <div class="symbol-main">' + el.symbol + "</div>" +
      "    </div>" +
      '    <div class="element-names">' +
      '      <div class="element-name-en">' + el.nameEn +
      '        <button type="button" class="speak-mini-btn" data-speak="' + escapeAttr(el.nameEn) + '">🔊</button>' +
      "      </div>" +
      (zhVisible ? '<div class="element-name-zh">' + el.nameZh + "・" + el.categoryZh + "</div>" : '<div class="element-name-zh">' + el.categoryEn + "</div>") +
      '      <span class="period-group-tag">Period ' + el.period + " · Group " + el.group + "</span>" +
      "    </div>" +
      '    <div class="atom-box">' + createAtomSvg(el, 88) + "</div>" +
      "  </div>" +
      '  <div class="particle-box">' +
      '    <div class="particle-item"><span>Protons' + (zhVisible ? "<br>質子" : "") + "</span><strong>" + el.protons + "</strong></div>" +
      '    <div class="particle-item"><span>Electrons' + (zhVisible ? "<br>電子" : "") + "</span><strong>" + el.electrons + "</strong></div>" +
      '    <div class="particle-item"><span>Neutrons' + (zhVisible ? "<br>中子" : "") + "</span><strong>" + el.neutrons + "</strong></div>" +
      '    <div class="particle-item"><span>Mass' + (zhVisible ? "<br>質量數" : "") + "</span><strong>" + el.massNumber + "</strong></div>" +
      "  </div>" +
      '  <ul class="prop-list">' +
      physHtml +
      chemHtml +
      '    <li class="prop-item prop-uses">' +
      '      <span class="prop-label">Uses' + (zhVisible ? "・常見用途" : "") + "</span>" +
      "      <span>" + el.uses.en + "</span>" +
      (propZhVisible ? '<span class="prop-zh">' + el.uses.zh + "</span>" : "") +
      "    </li>" +
      "  </ul>" +
      "</div>"
    );
  }

  function escapeAttr(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  // ==================== NAVIGATION ====================
  function switchView(viewName) {
    uiState.view = viewName;
    document.querySelectorAll(".view").forEach(function (el) {
      el.classList.remove("active");
    });
    const target = document.getElementById("view-" + viewName);
    if (target) target.classList.add("active");

    document.querySelectorAll(".nav-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    if (viewName === "home") renderHome();
    if (viewName === "rules") {
      const backBtn = document.getElementById("rulesBackToGameBtn");
      if (backBtn) backBtn.classList.toggle("hidden", !uiState.match);
    }
    if (viewName === "warmup") renderWarmup();
    if (viewName === "game") renderGame();
  }

  // ==================== HOME VIEW ====================
  function renderHome() {
    const stats = loadStats();
    const winRate = stats.matches ? Math.round((stats.wins / stats.matches) * 100) : 0;
    document.getElementById("homeStatsBar").innerHTML =
      '<div class="stat-chip">已遊玩 <strong>' + stats.matches + "</strong> 局</div>" +
      '<div class="stat-chip">勝率 <strong>' + winRate + "%</strong></div>" +
      '<div class="stat-chip">累計說出英文線索 <strong>' + stats.sentencesSpoken + "</strong> 句</div>" +
      '<div class="stat-chip">累計語言表現分 <strong>' + stats.languagePoints + "</strong> 分</div>";

    const sampleO = CardPlay.getElementBySymbol("O");
    document.getElementById("heroSampleCard").innerHTML = renderElementCardHtml(sampleO, { forceBilingual: false });
  }

  // ==================== WARM-UP VIEW ====================
  function renderWarmup() {
    // Vocabulary chips
    const vocabContainer = document.getElementById("vocabChips");
    vocabContainer.innerHTML = Object.keys(VOCABULARY).map(function (word) {
      const info = VOCABULARY[word];
      return (
        '<button type="button" class="vocab-chip" data-speak="' + escapeAttr(word) + '" title="' + info.pos + " " + info.zh + '">' +
        "🔊 <strong>" + word + "</strong>" + (showGuidedZh() ? " " + info.zh : "") +
        "</button>"
      );
    }).join("");

    // Mini grid
    const list = ELEMENTS.filter(function (el) {
      if (uiState.warmupFilter === "all") return true;
      return el.deckTier === uiState.warmupFilter;
    });

    const grid = document.getElementById("elementMiniGrid");
    grid.innerHTML = list.map(function (el) {
      return (
        '<button type="button" class="element-mini-tile ' + (el.symbol === uiState.warmupSelectedSymbol ? "active" : "") + '" data-symbol="' + el.symbol + '">' +
        '  <div class="mini-num">' + el.atomicNumber + "</div>" +
        '  <div class="mini-sym">' + el.symbol + "</div>" +
        '  <div class="mini-name">' + el.nameZh + " " + el.nameEn + "</div>" +
        "</button>"
      );
    }).join("");

    // Detail card + practice sentence
    const selected = CardPlay.getElementBySymbol(uiState.warmupSelectedSymbol) || ELEMENTS[0];
    const sampleSentence = "My element is a " + selected.state + " at room temperature.";
    const detailPanel = document.getElementById("elementDetailPanel");
    detailPanel.innerHTML =
      renderElementCardHtml(selected, { forceBilingual: showGuidedZh() }) +
      '<div class="warmup-practice-box">' +
      '  <div style="font-weight:700; margin-bottom:6px;">🗣️ 口說暖身練習（PDF p.10 漸進式開口暖身）</div>' +
      '  <div style="margin-bottom:8px; color:#1e3a8a; font-weight:600;">"' + sampleSentence + '"</div>' +
      '  <div class="action-btn-row">' +
      '    <button type="button" class="btn btn-sm btn-secondary" data-speak="' + escapeAttr(sampleSentence) + '">🔊 聽標準發音</button>' +
      '    <button type="button" class="btn btn-sm btn-purple" id="warmupSttBtn">🎤 跟讀檢測</button>' +
      "  </div>" +
      '  <div id="warmupSttResult" class="stt-feedback hidden"></div>' +
      "</div>";

    const sttBtn = document.getElementById("warmupSttBtn");
    if (sttBtn) {
      sttBtn.addEventListener("click", function () {
        const resEl = document.getElementById("warmupSttResult");
        resEl.classList.remove("hidden");
        Speech.startPronunciationCheck(sampleSentence, {
          onStart: function () {
            resEl.textContent = "🎙️ 聆聽中... 請唸出：" + sampleSentence;
          },
          onResult: function (r) {
            resEl.textContent =
              '辨識結果：「' + r.transcript + '」— 相似度 ' + r.score + "% " +
              (r.passed ? "🎉 發音清楚，很棒！" : "💪 再試一次，放慢語速唸更清楚！");
          },
          onError: function (err) {
            resEl.textContent = "無法使用麥克風（" + err + "），請確認瀏覽器麥克風權限或直接使用 🔊 朗讀練習。";
          },
          onUnsupported: function (msg) {
            resEl.textContent = msg;
          }
        });
      });
    }
  }

  // ==================== GAME VIEW ====================
  function clearTurnTimers() {
    if (uiState.aiTimer) {
      clearTimeout(uiState.aiTimer);
      uiState.aiTimer = null;
    }
    uiState.isSpeakingTurn = false;
    uiState.speakingLabel = "";
    Speech.stopSpeaking();
  }

  function startNewMatch() {
    clearTurnTimers();
    uiState.turnSessionId += 1;
    uiState.match = Engine.createMatch({
      deckTier: uiState.setup.deckTier,
      roleMode: uiState.setup.roleMode,
      enableSpecialCards: uiState.setup.enableSpecialCards
    });
    uiState.selectedTemplateId = "state";
    uiState.slotValues = {};
    uiState.builderError = "";
    uiState.sttMessage = "";
    uiState.sttAwardedThisTurn = false;
    uiState.reflectionQuestions = [];
    uiState.reflectionAnswered = {};

    initDefaultSlotValues();
    switchView("game");
    showToast("🎲 發牌完成！由擲骰點數最高者開始順時針發言。");
    scheduleNextAiIfNeeded(650);
  }

  function initDefaultSlotValues() {
    const tpl = SCAFFOLD_TEMPLATES.find(function (t) { return t.id === uiState.selectedTemplateId; }) || SCAFFOLD_TEMPLATES[0];
    const vals = {};
    if (tpl.dynamicFromCard && uiState.match) {
      vals.propIndex = "0";
    } else {
      tpl.slots.forEach(function (s) {
        vals[s.key] = s.options[0].value;
      });
    }
    uiState.slotValues = vals;
  }

  function scheduleNextAiIfNeeded(initialDelayMs) {
    if (uiState.aiTimer) {
      clearTimeout(uiState.aiTimer);
      uiState.aiTimer = null;
    }
    const state = uiState.match;
    const sessionId = uiState.turnSessionId;
    if (!state || state.phase !== "speaking") return;

    const speaker = Engine.getCurrentSpeaker(state);
    if (!speaker) {
      // Everyone spoke -> enter voting phase!
      uiState.isSpeakingTurn = false;
      uiState.speakingLabel = "";
      state.phase = "voting";
      renderGame();
      showToast("🗳️ 所有玩家都已完成發言！主審宣布：「請判斷誰不一樣？」");
      return;
    }

    if (!speaker.isHuman) {
      const waitBeforeStart = initialDelayMs != null ? initialDelayMs : 700;
      uiState.aiTimer = setTimeout(function () {
        if (sessionId !== uiState.turnSessionId || !uiState.match || uiState.match.phase !== "speaking") return;
        const clue = Engine.advanceAiSpeaker(state);
        if (!clue) {
          scheduleNextAiIfNeeded(300);
          return;
        }
        uiState.isSpeakingTurn = true;
        uiState.speakingLabel = clue.playerName;
        renderGame();

        Speech.speak(clue.en, {
          silentDelayMs: 1800,
          onEnd: function () {
            if (sessionId !== uiState.turnSessionId) return;
            uiState.isSpeakingTurn = false;
            uiState.speakingLabel = "";
            // Natural pause after finishing the full sentence before next clue appears
            scheduleNextAiIfNeeded(700);
          }
        });
      }, waitBeforeStart);
    } else {
      uiState.isSpeakingTurn = false;
      uiState.speakingLabel = "";
      renderGame();
    }
  }

  function renderGame() {
    const state = uiState.match;
    const emptyEl = document.getElementById("gameEmptyState");
    const boardEl = document.getElementById("gameBoard");

    if (!state) {
      emptyEl.classList.remove("hidden");
      boardEl.classList.add("hidden");
      return;
    }
    emptyEl.classList.add("hidden");
    boardEl.classList.remove("hidden");

    const human = Engine.getPlayerById(state, "human");
    const currentSpeaker = state.phase === "speaking" ? Engine.getCurrentSpeaker(state) : null;

    // HUD
    document.getElementById("hudRound").textContent = "第 " + state.round + " 回合";
    const phaseMap = {
      speaking: "🗣️ 發言階段",
      voting: "🗳️ 投票推理階段",
      round_result: "⚖️ 主審判定",
      finished: "🏁 本局結束"
    };
    document.getElementById("hudPhase").textContent = phaseMap[state.phase] || state.phase;
    document.getElementById("hudTier").textContent = state.deckTier === "advanced" ? "進階同族混淆組" : "基礎常見組";
    document.getElementById("hudScore").textContent = String(human.score);
    document.getElementById("hudLangScore").textContent = String(human.languageScore);

    const orderNames = state.speakingOrder.map(function (id) {
      const p = Engine.getPlayerById(state, id);
      return (currentSpeaker && currentSpeaker.id === id ? "▶ " : "") + p.name + "(" + p.diceRoll + "點)";
    });
    document.getElementById("hudOrderText").textContent = "發言順序：" + orderNames.join(" → ");

    // Role hint pill
    const rolePill = document.getElementById("playerRoleHint");
    if (state.roleMode === "random" && state.phase !== "finished") {
      rolePill.textContent = "🎲 隨機身分（靠線索推斷）";
      rolePill.className = "role-hint-pill";
    } else if (human.isImposter) {
      rolePill.textContent = "🎭 臥底（你持有不同元素）";
      rolePill.className = "role-hint-pill imposter";
    } else {
      rolePill.textContent = "🕵️ 平民偵探（找出 1 位異類）";
      rolePill.className = "role-hint-pill";
    }

    // Player Element Card
    document.getElementById("humanElementCard").innerHTML = renderElementCardHtml(human.element);

    // Special Cards Panel
    renderSpecialCards(state, human);

    // AI Row
    renderAiRow(state, currentSpeaker);

    // Clue Log
    renderClueLog(state);

    // Action Panel
    renderActionPanel(state, human, currentSpeaker);
  }

  function renderAiRow(state, currentSpeaker) {
    const row = document.getElementById("aiPlayersRow");
    const aiPlayers = state.players.filter(function (p) { return !p.isHuman; });

    row.innerHTML = aiPlayers.map(function (ai) {
      const isSpeaking = currentSpeaker && currentSpeaker.id === ai.id;
      const aiClues = state.clues.filter(function (c) { return c.playerId === ai.id; });
      const latest = aiClues[aiClues.length - 1];
      const tagClass = ai.userTag === "safe" ? "tag-safe" : ai.userTag === "suspect" ? "tag-suspect" : "";
      const tagLabel = ai.userTag === "safe" ? "✅ 感覺相同" : ai.userTag === "suspect" ? "⚠️ 可疑臥底" : "⬜ 標記筆記";

      let statusText = "🎲 " + ai.diceRoll + " 點";
      if (ai.eliminated) statusText = "❌ 已蓋牌淘汰";
      else if (ai.skippedThisRound) statusText = "👮 本回合跳過";
      else if (isSpeaking) statusText = "💬 發言中...";

      const revealEl = state.phase === "finished"
        ? '<span class="clue-cat-tag" style="background:' + (ai.isImposter ? "#fee2e2;color:#b91c1c;" : "#dcfce7;color:#166534;") + '">' +
          ai.element.symbol + " " + ai.element.nameZh + (ai.isImposter ? " (不同)" : "") + "</span>"
        : "";

      return (
        '<div class="ai-card ' + (isSpeaking ? "speaking " : "") + (ai.eliminated ? "eliminated " : "") + tagClass + '">' +
        '  <div class="ai-header">' +
        '    <div class="ai-identity">' +
        '      <span class="ai-avatar">' + ai.avatar + "</span>" +
        '      <div><div class="ai-name">' + ai.name + revealEl + '</div><div class="ai-meta">' + statusText + "</div></div>" +
        "    </div>" +
        (latest ? '<button type="button" class="speak-mini-btn" data-speak="' + escapeAttr(latest.en) + '" title="重聽發音">🔊</button>' : "") +
        "  </div>" +
        '  <div class="ai-bubble">' +
        (latest
          ? '<span>"' + latest.en + '"</span>' + (showZh() ? '<span class="ai-bubble-zh">' + latest.zh + "</span>" : "")
          : '<span class="muted-sm">' + (ai.skippedThisRound ? "已被警察卡指定跳過本回合發言" : "等待輪到發言...") + "</span>") +
        "  </div>" +
        '  <div class="ai-footer">' +
        '    <span class="muted-sm">已發言 ' + aiClues.length + " 句</span>" +
        '    <button type="button" class="tag-btn" data-tag-player="' + ai.id + '">' + tagLabel + "</button>" +
        "  </div>" +
        "</div>"
      );
    }).join("");
  }

  function renderSpecialCards(state, human) {
    const panel = document.getElementById("specialCardsPanel");
    if (!state.enableSpecialCards) {
      panel.classList.add("hidden");
      return;
    }
    panel.classList.remove("hidden");

    const listEl = document.getElementById("specialCardsList");
    const activeAis = state.players.filter(function (p) { return !p.isHuman && !p.eliminated; });
    const canUseNow = (state.phase === "speaking" || state.phase === "voting") && !human.eliminated;

    if (!human.specialCards.length) {
      listEl.innerHTML =
        '<div class="muted-sm">' +
        (human.shieldActive ? "🛡️ 平衡護盾已啟動中！" : "目前沒有特殊卡（第 2 回合起擲骰 ≥ 4 點可抽取 1 張）。") +
        "</div>";
      return;
    }

    listEl.innerHTML = human.specialCards.map(function (card, idx) {
      const needsTarget = card.id === "bow" || card.id === "police";
      const selectHtml = needsTarget
        ? '<select id="spTarget_' + idx + '">' +
          activeAis.map(function (ai) { return '<option value="' + ai.id + '">' + ai.name + "</option>"; }).join("") +
          "</select>"
        : "";
      return (
        '<div class="special-card-item">' +
        '  <div class="special-card-top"><strong>' + card.icon + " " + card.nameEn + " (" + card.nameZh + ")</strong></div>" +
        '  <div style="font-size:0.8rem;color:#78350f;">' + (showGuidedZh() ? card.descZh : card.descEn) + "</div>" +
        '  <div class="special-target-row">' +
        selectHtml +
        '    <button type="button" class="btn btn-sm btn-primary" data-use-special="' + idx + '" ' + (canUseNow ? "" : "disabled") + ">使用</button>" +
        "  </div>" +
        "</div>"
      );
    }).join("");
  }

  function renderClueLog(state) {
    const listEl = document.getElementById("clueLogList");
    if (!state.clues.length && !state.inspectedClues.length) {
      listEl.innerHTML = '<div class="muted-sm">尚無線索，等待第一位玩家發言...</div>';
      return;
    }

    let html = state.clues.map(function (c) {
      return (
        '<div class="clue-entry ' + (c.playerId === "human" ? "is-human" : "") + '">' +
        "  <div>" +
        "    <strong>R" + c.round + " " + c.playerAvatar + " " + c.playerName + "</strong>" +
        '    <span class="clue-cat-tag">' + c.categoryZh + "</span>" +
        '    <div style="margin-top:2px;">' + c.en + "</div>" +
        (showZh() ? '<div class="ai-bubble-zh">' + c.zh + "</div>" : "") +
        "  </div>" +
        '  <button type="button" class="speak-mini-btn" data-speak="' + escapeAttr(c.en) + '" title="重聽發音">🔊</button>' +
        "</div>"
      );
    }).join("");

    state.inspectedClues.forEach(function (ins) {
      html +=
        '<div class="clue-entry is-inspect">' +
        "  <div>" +
        "    <strong>🏹 弓箭偵查 → " + ins.targetName + "</strong>" +
        '    <div style="margin-top:2px;">' + ins.en + "</div>" +
        (showGuidedZh() ? '<div class="ai-bubble-zh">' + ins.zh + "</div>" : "") +
        "  </div>" +
        '  <button type="button" class="speak-mini-btn" data-speak="' + escapeAttr(ins.en) + '">🔊</button>' +
        "</div>";
    });

    listEl.innerHTML = html;
    listEl.scrollTop = listEl.scrollHeight;
  }

  function renderActionPanel(state, human, currentSpeaker) {
    const panel = document.getElementById("actionPanel");

    // 1. SPEAKING PHASE
    if (state.phase === "speaking") {
      if (uiState.isSpeakingTurn || !currentSpeaker || !currentSpeaker.isHuman) {
        const activeName = uiState.isSpeakingTurn
          ? uiState.speakingLabel
          : (currentSpeaker ? currentSpeaker.name : "");
        panel.innerHTML =
          '<div style="text-align:center; padding:22px 10px;">' +
          '  <div style="font-size:1.4rem; margin-bottom:6px;">🎧</div>' +
          "  <strong>" + (activeName ? "🔊 正在朗讀 " + activeName + " 的英文線索..." : "正在準備下一位發言...") + "</strong>" +
          '  <p class="muted-sm" style="margin:6px 0 12px;">等待這句線索完整唸完後，才會自動出現下一位線索。</p>' +
          '  <button type="button" class="btn btn-sm btn-secondary" id="skipSpeakWaitBtn">⏭️ 略過朗讀・直接下一位</button>' +
          "</div>";
        return;
      }

      // Human's turn to construct an English clue using scaffolds!
      const tpl = SCAFFOLD_TEMPLATES.find(function (t) { return t.id === uiState.selectedTemplateId; }) || SCAFFOLD_TEMPLATES[0];
      const previewEn = tpl.build(uiState.slotValues, human.element);
      const previewZh = tpl.buildZh(uiState.slotValues, human.element);

      const tabsHtml = SCAFFOLD_TEMPLATES.map(function (t) {
        const active = t.id === tpl.id ? "active" : "";
        const adv = t.level === "advanced" ? "adv-tab" : "";
        return (
          '<button type="button" class="scaffold-tab ' + adv + " " + active + '" data-tpl="' + t.id + '">' +
          (t.level === "advanced" ? "⭐ " : "") + t.labelZh +
          "</button>"
        );
      }).join("");

      let slotsHtml = "";
      if (tpl.dynamicFromCard) {
        const items = human.element[tpl.dynamicFromCard] || [];
        slotsHtml =
          '<div class="slot-field">' +
          "  <label>" + tpl.slots[0].label + "</label>" +
          '  <select data-slot="propIndex">' +
          items.map(function (item, idx) {
            const sel = String(uiState.slotValues.propIndex) === String(idx) ? "selected" : "";
            return '<option value="' + idx + '" ' + sel + ">" + item.en + (showGuidedZh() ? " (" + item.zh + ")" : "") + "</option>";
          }).join("") +
          "  </select>" +
          "</div>";
      } else {
        slotsHtml = tpl.slots.map(function (s) {
          const curVal = uiState.slotValues[s.key] || s.options[0].value;
          if (s.type === "number") {
            return (
              '<div class="slot-field">' +
              "  <label>" + s.label + "（可直接輸入或選預設值）</label>" +
              '  <input type="number" min="0" max="150" data-slot="' + s.key + '" value="' + escapeAttr(curVal) + '" />' +
              "</div>"
            );
          }
          return (
            '<div class="slot-field">' +
            "  <label>" + s.label + "</label>" +
            '  <select data-slot="' + s.key + '">' +
            s.options.map(function (opt) {
              const sel = curVal === opt.value ? "selected" : "";
              return '<option value="' + opt.value + '" ' + sel + ">" + opt.labelEn + (showGuidedZh() ? " (" + opt.labelZh + ")" : "") + "</option>";
            }).join("") +
            "  </select>" +
            "</div>"
          );
        }).join("");
      }

      panel.innerHTML =
        '<div class="panel-title-row">' +
        "  <h3>✍️ 輪到你發言！組裝英文句型描述元素</h3>" +
        '  <span class="badge ' + (tpl.level === "advanced" ? "score-lang" : "badge-tier") + '">' + tpl.levelZh + "</span>" +
        "</div>" +
        '<div class="scaffold-tabs">' + tabsHtml + "</div>" +
        '<div class="scaffold-pattern-hint">句型鷹架：' + tpl.patternDisplay + "</div>" +
        '<div class="slot-controls">' + slotsHtml + "</div>" +
        '<div class="sentence-preview">' +
        '  <div class="preview-en">"' + previewEn + '"</div>' +
        (showGuidedZh() ? '<div class="preview-zh">' + previewZh + "</div>" : "") +
        "</div>" +
        '<div class="action-btn-row">' +
        '  <button type="button" class="btn btn-primary" id="submitClueBtn">✅ 說出此線索</button>' +
        '  <button type="button" class="btn btn-secondary" data-speak="' + escapeAttr(previewEn) + '">🔊 試聽發音</button>' +
        '  <button type="button" class="btn btn-purple" id="turnSttBtn">🎤 跟讀口說練習' + (uiState.sttAwardedThisTurn ? " (已得 +1)" : " (+1 語言分)") + "</button>" +
        "</div>" +
        (uiState.sttMessage ? '<div class="stt-feedback">' + uiState.sttMessage + "</div>" : "") +
        (uiState.builderError ? '<div class="error-banner">⚠️ ' + uiState.builderError + "</div>" : "");

      bindBuilderEvents(previewEn);
      return;
    }

    // 2. VOTING PHASE
    if (state.phase === "voting") {
      const candidates = Engine.getActivePlayers(state).filter(function (p) { return !p.isHuman; });
      panel.innerHTML =
        "<h3>🗳️ 主審宣布：「請判斷誰的元素不一樣？」</h3>" +
        '<p class="muted-sm">' +
        (human.isImposter
          ? "你是臥底！請選擇一位 AI 投票以掩飾身分（並看看大家有沒有懷疑你）。"
          : "請根據上方線索紀錄與你的元素卡，點擊你認為持有「不同元素卡」的同學！") +
        "</p>" +
        '<div class="vote-grid">' +
        candidates.map(function (c) {
          return (
            '<button type="button" class="vote-card" data-vote="' + c.id + '">' +
            '  <div style="font-size:1.8rem;">' + c.avatar + "</div>" +
            '  <div style="font-weight:700; margin-top:4px;">' + c.name + "</div>" +
            '  <div class="muted-sm">投給他</div>' +
            "</button>"
          );
        }).join("") +
        "</div>";
      return;
    }

    // 3. ROUND RESULT (Game continues to next round)
    if (state.phase === "round_result") {
      const s = state.lastVoteSummary;
      let msg = "";
      if (s.shieldBlocked) {
        msg = "🛡️ <strong>" + s.accusedName + "</strong> 獲得最高票，但「平衡護盾」擋下了這次淘汰！遊戲進入下一回合。";
      } else {
        msg =
          "⚖️ 主審判定：<strong>" + s.accusedName + "</strong> 獲得最高票，但<strong>並非</strong>持有不同元素者！<br>" +
          "依規則（七），" + s.accusedName + " 蓋牌淘汰（不公開底牌），投錯者各扣 1 分，持有不同元素者成功躲過 1 回合（存活 +1 分）。";
      }
      panel.innerHTML =
        '<div class="result-banner lose">' + msg + "</div>" +
        '<button type="button" class="btn btn-primary" id="nextRoundBtn">🎲 進入第 ' + (state.round + 1) + " 回合" +
        (state.enableSpecialCards ? "（擲骰抽特殊卡）" : "") + "</button>";
      return;
    }

    // 4. FINISHED (Comparison Table + CLIL Reflection)
    if (state.phase === "finished") {
      if (!uiState.reflectionQuestions.length) {
        uiState.reflectionQuestions = Engine.generateReflectionQuestions(state);
        // Save stats once per finished match
        const stats = loadStats();
        const playerWon = (human.isImposter && state.winner === "imposter") ||
          (!human.isImposter && state.winner === "majority");
        stats.matches += 1;
        if (playerWon) stats.wins += 1;
        stats.sentencesSpoken += state.playerCluesUsed.length;
        stats.languagePoints += human.languageScore;
        saveStats(stats);
      }

      const impPlayer = state.players.find(function (p) { return p.isImposter; });
      const playerWon = (human.isImposter && state.winner === "imposter") ||
        (!human.isImposter && state.winner === "majority");
      const maj = state.majorityElement;
      const imp = state.imposterElement;

      const reflHtml = uiState.reflectionQuestions.map(function (q, qIdx) {
        const chosen = uiState.reflectionAnswered[q.id];
        const optsHtml = q.options.map(function (opt) {
          let cls = "refl-btn";
          if (chosen !== undefined) {
            if (opt.value === q.answer) cls += " correct";
            else if (opt.value === chosen) cls += " wrong";
          }
          return '<button type="button" class="' + cls + '" data-refl-q="' + q.id + '" data-refl-val="' + escapeAttr(opt.value) + '" ' + (chosen !== undefined ? "disabled" : "") + ">" + opt.label + "</button>";
        }).join("");

        return (
          '<div class="reflection-q">' +
          "  <div><strong>反思題 " + (qIdx + 1) + "：</strong>" + q.prompt + "</div>" +
          '  <div class="reflection-opts">' + optsHtml + "</div>" +
          (chosen !== undefined
            ? '<div class="refl-exp">' + (chosen === q.answer ? "✅ 答對了！+1 語言學習分 — " : "💡 解析：") + q.explanation + "</div>"
            : "") +
          "</div>"
        );
      }).join("");

      panel.innerHTML =
        '<div class="result-banner ' + (playerWon ? "win" : "lose") + '">' +
        '  <h3 style="margin:0 0 6px;">' + (playerWon ? "🎉 恭喜獲勝！" : "💡 挑戰結束，一起複習吧！") + "</h3>" +
        "  <div>持有不同元素卡的是：<strong>" + impPlayer.name + "（" + imp.nameZh + " " + imp.symbol + "）</strong>；多數玩家持有：<strong>" + maj.nameZh + "（" + maj.symbol + "）</strong>。</div>" +
        '  <div style="margin-top:6px;">本局推理分：<strong>' + human.score + "</strong> ｜ CLIL 語言表現分：<strong>" + human.languageScore + "</strong></div>" +
        "</div>" +
        "<h4>🔬 雙元素性質對照表（強化化學概念記憶）</h4>" +
        '<table class="compare-table">' +
        "  <thead><tr><th>比較項目</th><th>多數元素：" + maj.nameZh + " (" + maj.symbol + " / " + maj.nameEn + ")</th><th>異類元素：" + imp.nameZh + " (" + imp.symbol + " / " + imp.nameEn + ")</th></tr></thead>" +
        "  <tbody>" +
        "    <tr><td>週期與族</td><td>Period " + maj.period + ", Group " + maj.group + "</td><td>Period " + imp.period + ", Group " + imp.group + "</td></tr>" +
        "    <tr><td>粒子數 (p / e / n / 質量數)</td><td>" + maj.protons + " / " + maj.electrons + " / " + maj.neutrons + " / " + maj.massNumber + "</td><td>" + imp.protons + " / " + imp.electrons + " / " + imp.neutrons + " / " + imp.massNumber + "</td></tr>" +
        "    <tr><td>常溫狀態與顏色</td><td>" + maj.state + " (" + maj.stateZh + "), " + maj.color + "</td><td>" + imp.state + " (" + imp.stateZh + "), " + imp.color + "</td></tr>" +
        "    <tr><td>核心物理性質</td><td>" + maj.physicalProps[0].en + " (" + maj.physicalProps[0].zh + ")</td><td>" + imp.physicalProps[0].en + " (" + imp.physicalProps[0].zh + ")</td></tr>" +
        "    <tr><td>核心化學性質</td><td>" + maj.chemicalProps[0].en + " (" + maj.chemicalProps[0].zh + ")</td><td>" + imp.chemicalProps[0].en + " (" + imp.chemicalProps[0].zh + ")</td></tr>" +
        "  </tbody>" +
        "</table>" +
        '<div class="reflection-box">' +
        '  <h4 style="margin:0 0 8px;">📝 CLIL 自我反思檢核（對應論文 p.10）</h4>' +
        reflHtml +
        "</div>" +
        '<div class="action-btn-row">' +
        '  <button type="button" class="btn btn-primary" id="playAgainBtn">🔄 再玩一局</button>' +
        '  <button type="button" class="btn btn-secondary" id="backHomeBtn">🏠 回首頁切換模式</button>' +
        "</div>";
    }
  }

  function bindBuilderEvents(previewEn) {
    const submitBtn = document.getElementById("submitClueBtn");
    if (submitBtn) {
      submitBtn.addEventListener("click", function () {
        const res = Engine.submitHumanClue(uiState.match, uiState.selectedTemplateId, uiState.slotValues);
        if (!res.ok) {
          uiState.builderError = res.error;
          renderGame();
          return;
        }
        uiState.builderError = "";
        uiState.sttMessage = "";
        uiState.sttAwardedThisTurn = false;
        uiState.isSpeakingTurn = true;
        uiState.speakingLabel = "你 (You)";
        const sessionId = uiState.turnSessionId;
        showToast("💡 教師回饋：" + res.upgradeTip, 5200);
        renderGame();
        Speech.speak(res.clue.en, {
          silentDelayMs: 1200,
          onEnd: function () {
            if (sessionId !== uiState.turnSessionId) return;
            uiState.isSpeakingTurn = false;
            uiState.speakingLabel = "";
            scheduleNextAiIfNeeded(700);
          }
        });
      });
    }

    const sttBtn = document.getElementById("turnSttBtn");
    if (sttBtn) {
      sttBtn.addEventListener("click", function () {
        Speech.startPronunciationCheck(previewEn, {
          onStart: function () {
            uiState.sttMessage = "🎙️ 聆聽中... 請唸出：" + previewEn;
            renderGame();
          },
          onResult: function (r) {
            if (r.passed && !uiState.sttAwardedThisTurn) {
              uiState.sttAwardedThisTurn = true;
              const human = Engine.getPlayerById(uiState.match, "human");
              human.languageScore += 1;
            }
            uiState.sttMessage =
              '辨識結果：「' + r.transcript + '」（相似度 ' + r.score + "%）" +
              (r.passed ? " 🎉 口說清楚，獲得 +1 語言分！" : " 💪 差一點點，可先按 🔊 聽示範再試一次！");
            renderGame();
          },
          onError: function (err) {
            uiState.sttMessage = "無法啟動麥克風（" + err + "），請確認權限或直接點「說出此線索」。";
            renderGame();
          },
          onUnsupported: function (msg) {
            uiState.sttMessage = msg;
            renderGame();
          }
        });
      });
    }
  }

  // ==================== GLOBAL EVENT DELEGATION ====================
  function bindEvents() {
    // Nav tabs
    document.querySelectorAll(".nav-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchView(btn.dataset.view);
      });
    });

    document.getElementById("brandHome").addEventListener("click", function () {
      switchView("home");
    });

    // Global Scaffold & TTS controls
    document.getElementById("scaffoldLevelSelect").addEventListener("change", function (e) {
      uiState.scaffoldLevel = e.target.value;
      if (uiState.view === "home") renderHome();
      if (uiState.view === "warmup") renderWarmup();
      if (uiState.view === "game") renderGame();
    });

    document.getElementById("ttsRateSelect").addEventListener("change", function (e) {
      const val = Number(e.target.value);
      if (val === 0) {
        Speech.setTtsEnabled(false);
      } else {
        Speech.setTtsEnabled(true);
        Speech.setRate(val);
      }
    });

    // Setup option cards
    document.querySelectorAll("#roleModeOptions .option-card").forEach(function (btn) {
      btn.addEventListener("click", function () {
        uiState.setup.roleMode = btn.dataset.value;
        document.querySelectorAll("#roleModeOptions .option-card").forEach(function (b) {
          b.classList.toggle("selected", b === btn);
        });
      });
    });

    document.querySelectorAll("#deckTierOptions .option-card").forEach(function (btn) {
      btn.addEventListener("click", function () {
        uiState.setup.deckTier = btn.dataset.value;
        document.querySelectorAll("#deckTierOptions .option-card").forEach(function (b) {
          b.classList.toggle("selected", b === btn);
        });
        // Auto toggle special cards: OFF in basic, ON in advanced (user can still override)
        uiState.setup.enableSpecialCards = uiState.setup.deckTier === "advanced";
        document.getElementById("specialCardsToggle").checked = uiState.setup.enableSpecialCards;
      });
    });

    document.getElementById("specialCardsToggle").addEventListener("change", function (e) {
      uiState.setup.enableSpecialCards = e.target.checked;
    });

    document.getElementById("startMatchBtn").addEventListener("click", startNewMatch);
    document.getElementById("goRulesBtn").addEventListener("click", function () { switchView("rules"); });
    document.getElementById("goWarmupBtn").addEventListener("click", function () { switchView("warmup"); });
    document.getElementById("rulesBackToGameBtn").addEventListener("click", function () { switchView("game"); });
    document.getElementById("rulesStartBtn").addEventListener("click", startNewMatch);
    document.getElementById("rulesBottomStartBtn").addEventListener("click", startNewMatch);
    document.getElementById("rulesGoWarmupBtn").addEventListener("click", function () { switchView("warmup"); });
    document.getElementById("hudRulesBtn").addEventListener("click", function () { switchView("rules"); });
    document.getElementById("emptyGoHomeBtn").addEventListener("click", function () { switchView("home"); });
    document.getElementById("restartGameBtn").addEventListener("click", startNewMatch);

    // Warmup filters
    document.querySelectorAll("#warmupFilterPills .pill-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        uiState.warmupFilter = btn.dataset.filter;
        document.querySelectorAll("#warmupFilterPills .pill-btn").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        renderWarmup();
      });
    });

    // Document-level delegation for dynamic buttons & inputs
    document.addEventListener("click", function (e) {
      const speakBtn = e.target.closest("[data-speak]");
      if (speakBtn) {
        if (uiState.isSpeakingTurn && uiState.match && uiState.match.phase === "speaking") {
          const sessionId = uiState.turnSessionId;
          Speech.speak(speakBtn.dataset.speak, {
            force: true,
            onEnd: function () {
              if (sessionId !== uiState.turnSessionId) return;
              uiState.isSpeakingTurn = false;
              uiState.speakingLabel = "";
              scheduleNextAiIfNeeded(600);
            }
          });
        } else {
          Speech.speak(speakBtn.dataset.speak, { force: true });
        }
        return;
      }

      const miniTile = e.target.closest("[data-symbol]");
      if (miniTile) {
        uiState.warmupSelectedSymbol = miniTile.dataset.symbol;
        renderWarmup();
        return;
      }

      const tplBtn = e.target.closest("[data-tpl]");
      if (tplBtn) {
        uiState.selectedTemplateId = tplBtn.dataset.tpl;
        uiState.builderError = "";
        uiState.sttMessage = "";
        initDefaultSlotValues();
        renderGame();
        return;
      }

      const tagBtn = e.target.closest("[data-tag-player]");
      if (tagBtn && uiState.match) {
        const p = Engine.getPlayerById(uiState.match, tagBtn.dataset.tagPlayer);
        if (p) {
          const cycle = { neutral: "safe", safe: "suspect", suspect: "neutral" };
          p.userTag = cycle[p.userTag] || "neutral";
          renderGame();
        }
        return;
      }

      const useSpBtn = e.target.closest("[data-use-special]");
      if (useSpBtn && uiState.match) {
        const idx = Number(useSpBtn.dataset.useSpecial);
        const targetSelect = document.getElementById("spTarget_" + idx);
        const targetId = targetSelect ? targetSelect.value : null;
        const res = Engine.useSpecialCard(uiState.match, idx, targetId);
        showToast(res.ok ? res.message : "⚠️ " + res.error, 4800);
        renderGame();
        return;
      }

      const voteBtn = e.target.closest("[data-vote]");
      if (voteBtn && uiState.match && uiState.match.phase === "voting") {
        Engine.resolveVotes(uiState.match, voteBtn.dataset.vote);
        renderGame();
        return;
      }

      if (e.target.closest("#skipSpeakWaitBtn") && uiState.match && uiState.match.phase === "speaking") {
        clearTurnTimers();
        scheduleNextAiIfNeeded(100);
        return;
      }

      if (e.target.closest("#nextRoundBtn") && uiState.match) {
        clearTurnTimers();
        uiState.turnSessionId += 1;
        const draw = Engine.startNextRound(uiState.match);
        if (draw) {
          const msg = draw.drawnCard
            ? "🎲 擲出 " + draw.roll + " 點（≥ 4）！獲得特殊卡：" + draw.drawnCard.icon + " " + draw.drawnCard.nameEn
            : "🎲 擲出 " + draw.roll + " 點，本回合未獲得新特殊卡。";
          showToast(msg, 4500);
        }
        renderGame();
        scheduleNextAiIfNeeded(700);
        return;
      }

      const reflBtn = e.target.closest("[data-refl-q]");
      if (reflBtn && uiState.match) {
        const qId = reflBtn.dataset.reflQ;
        const val = reflBtn.dataset.reflVal;
        if (uiState.reflectionAnswered[qId] === undefined) {
          uiState.reflectionAnswered[qId] = val;
          const qObj = uiState.reflectionQuestions.find(function (q) { return q.id === qId; });
          if (qObj && qObj.answer === val) {
            const human = Engine.getPlayerById(uiState.match, "human");
            human.languageScore += 1;
          }
          renderGame();
        }
        return;
      }

      if (e.target.closest("#playAgainBtn")) {
        startNewMatch();
        return;
      }
      if (e.target.closest("#backHomeBtn")) {
        switchView("home");
      }
    });

    document.addEventListener("change", function (e) {
      const slotEl = e.target.closest("[data-slot]");
      if (slotEl) {
        uiState.slotValues[slotEl.dataset.slot] = slotEl.value;
        uiState.builderError = "";
        renderGame();
      }
    });

    document.addEventListener("input", function (e) {
      const slotEl = e.target.closest("input[data-slot]");
      if (slotEl) {
        uiState.slotValues[slotEl.dataset.slot] = slotEl.value;
        uiState.builderError = "";
        // Update preview text without losing input focus
        const tpl = SCAFFOLD_TEMPLATES.find(function (t) { return t.id === uiState.selectedTemplateId; });
        const human = uiState.match ? Engine.getPlayerById(uiState.match, "human") : null;
        if (tpl && human) {
          const enEl = document.querySelector(".preview-en");
          const zhEl = document.querySelector(".preview-zh");
          if (enEl) enEl.textContent = '"' + tpl.build(uiState.slotValues, human.element) + '"';
          if (zhEl) zhEl.textContent = tpl.buildZh(uiState.slotValues, human.element);
        }
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    bindEvents();
    renderHome();
  });
})(window);
