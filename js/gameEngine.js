// Core Single-Player Game Engine for "Who is different?" (CLIL Chemistry Card Game)
(function (global) {
  const CardPlay = (global.CardPlay = global.CardPlay || {});

  const AI_PROFILES = [
    { id: "ai1", name: "Alex", avatar: "🧑‍🔬", style: "analytical" },
    { id: "ai2", name: "Bella", avatar: "👩‍🎓", style: "careful" },
    { id: "ai3", name: "Chloe", avatar: "🧪", style: "observant" },
    { id: "ai4", name: "David", avatar: "🔬", style: "bold" }
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function getElementsModule() {
    if (CardPlay.ELEMENTS) return CardPlay;
    if (typeof require === "function") {
      return require("../data/elements.js");
    }
    return {};
  }

  function getScaffoldsModule() {
    if (CardPlay.SCAFFOLD_TEMPLATES) return CardPlay;
    if (typeof require === "function") {
      return require("../data/scaffolds.js");
    }
    return {};
  }

  // Generate all valid true clues for a given element
  function generateCandidateClues(element, otherElement) {
    const candidates = [];

    // 1. State at room temperature
    candidates.push({
      en: "My element is a " + element.state + " at room temperature.",
      zh: "我的元素在常溫下是" + element.stateZh + "。",
      category: "physical",
      categoryZh: "物理性質",
      clueKey: "state:" + element.state,
      isAdvanced: false,
      overlapsOther: otherElement ? otherElement.state === element.state : false
    });

    // 2. Color
    const colorDisplay = element.color === "red-or-white" ? "red or white" : element.color;
    candidates.push({
      en: "My element is " + colorDisplay + ".",
      zh: "我的元素是" + element.colorZh + "的。",
      category: "physical",
      categoryZh: "物理性質",
      clueKey: "color:" + element.color,
      isAdvanced: false,
      overlapsOther: otherElement ? otherElement.color === element.color : false
    });

    // 3. Reactivity
    candidates.push({
      en: "My element " + element.reactivity + " easily with other substances.",
      zh: element.reactivity === "reacts"
        ? "我的元素容易與其他物質發生反應。"
        : "我的元素不易與其他物質發生反應。",
      category: "chemical",
      categoryZh: "化學性質",
      clueKey: "reactivity:" + element.reactivity,
      isAdvanced: false,
      overlapsOther: otherElement ? otherElement.reactivity === element.reactivity : false
    });

    // 4. Protons / Electrons / Neutrons comparisons
    const thresholds = [5, 10, 15, 20, 30];
    thresholds.forEach(function (t) {
      if (element.protons < t && t - element.protons <= 12) {
        candidates.push({
          en: "The number of protons is less than " + t + ".",
          zh: "質子數小於 " + t + "。",
          category: "particle",
          categoryZh: "基本粒子數",
          clueKey: "particle:protons:less than:" + t,
          isAdvanced: true,
          overlapsOther: otherElement ? otherElement.protons < t : false
        });
      }
      if (element.protons > t && element.protons - t <= 20) {
        candidates.push({
          en: "The number of protons is more than " + t + ".",
          zh: "質子數大於 " + t + "。",
          category: "particle",
          categoryZh: "基本粒子數",
          clueKey: "particle:protons:more than:" + t,
          isAdvanced: true,
          overlapsOther: otherElement ? otherElement.protons > t : false
        });
      }
      if (element.electrons < t && t - element.electrons <= 12) {
        candidates.push({
          en: "The number of electrons is less than " + t + ".",
          zh: "電子數小於 " + t + "。",
          category: "particle",
          categoryZh: "基本粒子數",
          clueKey: "particle:electrons:less than:" + t,
          isAdvanced: true,
          overlapsOther: otherElement ? otherElement.electrons < t : false
        });
      }
      if (element.neutrons > t && element.neutrons - t <= 20) {
        candidates.push({
          en: "The number of neutrons is more than " + t + ".",
          zh: "中子數大於 " + t + "。",
          category: "particle",
          categoryZh: "基本粒子數",
          clueKey: "particle:neutrons:more than:" + t,
          isAdvanced: true,
          overlapsOther: otherElement ? otherElement.neutrons > t : false
        });
      }
    });

    // Exact mass comparison
    const massThresholds = [10, 20, 30, 40, 60];
    massThresholds.forEach(function (m) {
      if (element.massNumber < m && m - element.massNumber <= 18) {
        candidates.push({
          en: "The mass number is less than " + m + ".",
          zh: "質量數小於 " + m + "。",
          category: "particle",
          categoryZh: "質量數",
          clueKey: "mass:less than:" + m,
          isAdvanced: true,
          overlapsOther: otherElement ? otherElement.massNumber < m : false
        });
      }
      if (element.massNumber > m && element.massNumber - m <= 35) {
        candidates.push({
          en: "The mass number is more than " + m + ".",
          zh: "質量數大於 " + m + "。",
          category: "particle",
          categoryZh: "質量數",
          clueKey: "mass:more than:" + m,
          isAdvanced: true,
          overlapsOther: otherElement ? otherElement.massNumber > m : false
        });
      }
    });

    // 5. Period & Group
    candidates.push({
      en: "My element is in Period " + element.period + ".",
      zh: "我的元素位於第 " + element.period + " 週期。",
      category: "particle",
      categoryZh: "週期表位置",
      clueKey: "pos:Period:" + element.period,
      isAdvanced: true,
      overlapsOther: otherElement ? otherElement.period === element.period : false
    });
    candidates.push({
      en: "My element is in Group " + element.group + ".",
      zh: "我的元素位於第 " + element.group + " 族。",
      category: "particle",
      categoryZh: "週期表位置",
      clueKey: "pos:Group:" + element.group,
      isAdvanced: true,
      overlapsOther: otherElement ? otherElement.group === element.group : false
    });

    // 6. Specific physical properties
    element.physicalProps.forEach(function (p) {
      candidates.push({
        en: "One physical property of the element is that " + p.en + ".",
        zh: "此元素的一項物理性質是：" + p.zh + "。",
        category: "physical",
        categoryZh: "物理性質",
        clueKey: "phys:" + p.en.toLowerCase(),
        isAdvanced: true,
        overlapsOther: false
      });
    });

    // 7. Specific chemical properties
    element.chemicalProps.forEach(function (c) {
      candidates.push({
        en: "One chemical property of the element is that " + c.en + ".",
        zh: "此元素的一項化學性質是：" + c.zh + "。",
        category: "chemical",
        categoryZh: "化學性質",
        clueKey: "chem:" + c.en.toLowerCase(),
        isAdvanced: true,
        overlapsOther: false
      });
    });

    return candidates;
  }

  // Evaluate whether a clueKey is true for a given element
  function isClueTrueForElement(clueKey, element) {
    if (!clueKey || !element) return false;
    const parts = clueKey.split(":");
    const type = parts[0];
    if (type === "state") return element.state === parts[1];
    if (type === "color") return element.color === parts[1];
    if (type === "reactivity") return element.reactivity === parts[1];
    if (type === "particle") {
      const actual = element[parts[1]];
      const cmp = parts[2];
      const num = Number(parts[3]);
      if (cmp === "less than") return actual < num;
      if (cmp === "more than") return actual > num;
      if (cmp === "equal to") return actual === num;
    }
    if (type === "mass") {
      const cmp = parts[1];
      const num = Number(parts[2]);
      if (cmp === "less than") return element.massNumber < num;
      if (cmp === "more than") return element.massNumber > num;
      if (cmp === "equal to") return element.massNumber === num;
    }
    if (type === "pos") {
      const axis = parts[1];
      const num = Number(parts[2]);
      return axis === "Period" ? element.period === num : element.group === num;
    }
    if (type === "phys") {
      return element.physicalProps.some(function (p) { return p.en.toLowerCase() === parts.slice(1).join(":"); });
    }
    if (type === "chem") {
      return element.chemicalProps.some(function (c) { return c.en.toLowerCase() === parts.slice(1).join(":"); });
    }
    return false;
  }

  function createMatch(options) {
    const opts = options || {};
    const deckTier = opts.deckTier === "advanced" ? "advanced" : "basic";
    const roleMode = opts.roleMode || "detective"; // "detective" | "imposter" | "random"
    const enableSpecialCards = typeof opts.enableSpecialCards === "boolean"
      ? opts.enableSpecialCards
      : deckTier === "advanced";

    const elMod = getElementsModule();
    const scMod = getScaffoldsModule();
    const pool = elMod.MATCHUP_POOLS[deckTier] || elMod.MATCHUP_POOLS.basic;
    const pair = opts.customPair || pickRandom(pool);

    // Randomly decide which of the pair is majority vs imposter
    const swap = Math.random() < 0.5;
    const majorityEl = elMod.getElementBySymbol(swap ? pair[1] : pair[0]);
    const imposterEl = elMod.getElementBySymbol(swap ? pair[0] : pair[1]);

    const playerIsImposter =
      roleMode === "imposter" ? true :
      roleMode === "detective" ? false :
      Math.random() < 0.35;

    const imposterIndex = playerIsImposter ? 0 : randInt(1, 4);

    // Roll dice for speaking order (PDF Rule 三)
    const diceRolls = [randInt(1, 6), randInt(1, 6), randInt(1, 6), randInt(1, 6), randInt(1, 6)];
    let highestRoll = -1;
    let startIdx = 0;
    diceRolls.forEach(function (r, idx) {
      if (r > highestRoll) {
        highestRoll = r;
        startIdx = idx;
      }
    });

    const players = [
      {
        id: "human",
        name: "你 (You)",
        avatar: "🧑‍🎓",
        isHuman: true,
        isImposter: imposterIndex === 0,
        element: imposterIndex === 0 ? imposterEl : majorityEl,
        eliminated: false,
        score: 0,
        languageScore: 0,
        diceRoll: diceRolls[0],
        specialCards: enableSpecialCards ? [pickRandom(scMod.SPECIAL_CARDS)] : [],
        shieldActive: false,
        skippedThisRound: false,
        userTag: "neutral" // detective notes: "neutral" | "safe" | "suspect"
      }
    ];

    AI_PROFILES.forEach(function (prof, i) {
      const idx = i + 1;
      players.push({
        id: prof.id,
        name: prof.name,
        avatar: prof.avatar,
        isHuman: false,
        isImposter: imposterIndex === idx,
        element: imposterIndex === idx ? imposterEl : majorityEl,
        eliminated: false,
        score: 0,
        languageScore: 0,
        diceRoll: diceRolls[idx],
        specialCards: [],
        shieldActive: false,
        skippedThisRound: false,
        userTag: "neutral"
      });
    });

    const speakingOrder = [];
    for (let k = 0; k < 5; k++) {
      speakingOrder.push(players[(startIdx + k) % 5].id);
    }

    return {
      deckTier: deckTier,
      roleMode: roleMode,
      enableSpecialCards: enableSpecialCards,
      majorityElement: majorityEl,
      imposterElement: imposterEl,
      players: players,
      round: 1,
      phase: "speaking", // "speaking" | "voting" | "round_result" | "finished"
      speakingOrder: speakingOrder,
      currentSpeakerCursor: 0,
      usedClueKeys: [],
      clues: [],
      inspectedClues: [],
      lastVoteSummary: null,
      imposterSurvivedRounds: 0,
      winner: null, // "majority" | "imposter"
      playerCluesUsed: []
    };
  }

  function getActivePlayers(state) {
    return state.players.filter(function (p) { return !p.eliminated; });
  }

  function getPlayerById(state, id) {
    return state.players.find(function (p) { return p.id === id; });
  }

  function getCurrentSpeaker(state) {
    while (state.currentSpeakerCursor < state.speakingOrder.length) {
      const pid = state.speakingOrder[state.currentSpeakerCursor];
      const p = getPlayerById(state, pid);
      if (p && !p.eliminated && !p.skippedThisRound) {
        return p;
      }
      state.currentSpeakerCursor++;
    }
    return null;
  }

  // AI picks a truthful, non-repeating clue
  function pickAiClue(state, aiPlayer) {
    const otherEl = aiPlayer.isImposter ? state.majorityElement : state.imposterElement;
    const all = generateCandidateClues(aiPlayer.element, otherEl).filter(function (c) {
      return state.usedClueKeys.indexOf(c.clueKey) === -1;
    });

    if (!all.length) {
      // Fallback exact fact
      const el = aiPlayer.element;
      return {
        en: "The atomic number is " + el.atomicNumber + ".",
        zh: "原子序是 " + el.atomicNumber + "。",
        category: "particle",
        categoryZh: "基本粒子數",
        clueKey: "atomic:" + el.atomicNumber + ":r" + state.round,
        isAdvanced: true
      };
    }

    if (aiPlayer.isImposter) {
      // Imposter AI tries to blend in on round 1 using overlapping true clues if available,
      // but if round >= 2 or with 45% chance gives a subtly distinguishing true clue so game stays solvable!
      const overlapping = all.filter(function (c) { return c.overlapsOther; });
      const distinguishing = all.filter(function (c) { return !c.overlapsOther; });
      if (state.round === 1 && overlapping.length && Math.random() < 0.45) {
        return pickRandom(overlapping);
      }
      if (distinguishing.length) {
        return pickRandom(distinguishing);
      }
      return pickRandom(all);
    } else {
      // Majority AI picks a natural mix of basic and advanced clues
      const preferred = state.round === 1
        ? all.filter(function (c) { return !c.isAdvanced || c.category === "particle" || c.category === "physical"; })
        : all;
      return pickRandom(preferred.length ? preferred : all);
    }
  }

  function recordClue(state, player, clueObj) {
    state.usedClueKeys.push(clueObj.clueKey);
    const entry = {
      id: "clue_" + (state.clues.length + 1),
      playerId: player.id,
      playerName: player.name,
      playerAvatar: player.avatar,
      round: state.round,
      en: clueObj.en,
      zh: clueObj.zh,
      category: clueObj.category,
      categoryZh: clueObj.categoryZh,
      clueKey: clueObj.clueKey,
      isAdvanced: Boolean(clueObj.isAdvanced),
      matchesMajority: isClueTrueForElement(clueObj.clueKey, state.majorityElement),
      matchesImposter: isClueTrueForElement(clueObj.clueKey, state.imposterElement)
    };
    state.clues.push(entry);
    if (player.isHuman) {
      state.playerCluesUsed.push(entry);
      if (clueObj.isAdvanced) {
        player.languageScore += 1;
      }
    }
    return entry;
  }

  function submitHumanClue(state, templateId, slotValues) {
    const scMod = getScaffoldsModule();
    const human = getPlayerById(state, "human");
    const tpl = scMod.SCAFFOLD_TEMPLATES.find(function (t) { return t.id === templateId; });
    if (!tpl) return { ok: false, error: "找不到指定的句型模板。" };

    const isTrue = tpl.validate(human.element, slotValues);
    if (!isTrue) {
      return {
        ok: false,
        error: "這項敘述與你手上的「" + human.element.nameZh + " (" + human.element.symbol + ")」元素卡事實不符！遊戲規則不得說謊，請再核對一次卡牌資訊。"
      };
    }

    const key = tpl.clueKey(slotValues, human.element);
    if (state.usedClueKeys.indexOf(key) !== -1) {
      return {
        ok: false,
        error: "這項線索本局已經有人說過了！依規則不得重複陳述相同事實，請換一個數值或性質。"
      };
    }

    const clueObj = {
      en: tpl.build(slotValues, human.element),
      zh: tpl.buildZh(slotValues, human.element),
      category: tpl.category,
      categoryZh: tpl.categoryZh,
      clueKey: key,
      isAdvanced: tpl.level === "advanced",
      upgradeTip: tpl.upgradeTip
    };

    const recorded = recordClue(state, human, clueObj);
    state.currentSpeakerCursor++;
    return { ok: true, clue: recorded, upgradeTip: tpl.upgradeTip };
  }

  function advanceAiSpeaker(state) {
    const speaker = getCurrentSpeaker(state);
    if (!speaker || speaker.isHuman) return null;
    const chosen = pickAiClue(state, speaker);
    const recorded = recordClue(state, speaker, chosen);
    state.currentSpeakerCursor++;
    return recorded;
  }

  // Use a special card during speaking or voting phase
  function useSpecialCard(state, cardIndex, targetPlayerId) {
    const human = getPlayerById(state, "human");
    if (!human || !human.specialCards[cardIndex]) {
      return { ok: false, error: "找不到該張特殊卡。" };
    }
    const card = human.specialCards[cardIndex];
    const target = targetPlayerId ? getPlayerById(state, targetPlayerId) : null;

    if (card.id === "shield") {
      human.shieldActive = true;
      human.specialCards.splice(cardIndex, 1);
      return {
        ok: true,
        card: card,
        message: "🛡️ 已啟動「平衡護盾」！本回合若你獲得最高票，將免疫一次淘汰。"
      };
    }

    if (!target || target.eliminated || target.isHuman) {
      return { ok: false, error: "請選擇一位仍在場上的 AI 玩家作為目標。" };
    }

    if (card.id === "bow") {
      // Inspect 1 extra true clue from target's element
      const otherEl = target.isImposter ? state.majorityElement : state.imposterElement;
      const pool = generateCandidateClues(target.element, otherEl).filter(function (c) {
        return state.usedClueKeys.indexOf(c.clueKey) === -1;
      });
      const extra = pool.length ? pickRandom(pool) : {
        en: "The atomic number is " + target.element.atomicNumber + ".",
        zh: "原子序是 " + target.element.atomicNumber + "。",
        clueKey: "inspect:" + target.id + ":" + state.round
      };
      human.specialCards.splice(cardIndex, 1);
      const record = {
        targetId: target.id,
        targetName: target.name,
        en: extra.en,
        zh: extra.zh
      };
      state.inspectedClues.push(record);
      return {
        ok: true,
        card: card,
        inspected: record,
        message: "🏹 弓箭卡命中 " + target.name + "！偵查到額外真實線索：" + extra.en
      };
    }

    if (card.id === "police") {
      target.skippedThisRound = true;
      human.specialCards.splice(cardIndex, 1);
      return {
        ok: true,
        card: card,
        message: "👮 警察卡生效！已指定 " + target.name + " 本回合跳過發言。"
      };
    }

    return { ok: false, error: "未知的特殊卡類型。" };
  }

  // Resolve voting phase (PDF Rules 五-八)
  function resolveVotes(state, humanVoteTargetId) {
    const active = getActivePlayers(state);
    const votes = {}; // voterId -> targetId
    const tally = {}; // targetId -> count
    active.forEach(function (p) { tally[p.id] = 0; });

    const human = getPlayerById(state, "human");
    if (!human.eliminated) {
      votes.human = humanVoteTargetId;
      tally[humanVoteTargetId] = (tally[humanVoteTargetId] || 0) + 1;
    }

    // AI voting based on clues spoken so far
    active.forEach(function (ai) {
      if (ai.isHuman) return;
      const candidates = active.filter(function (p) { return p.id !== ai.id; });
      if (!ai.isImposter) {
        // Majority AI checks who gave clues contradicting majorityElement
        const suspicious = candidates.filter(function (c) {
          return state.clues.some(function (cl) {
            return cl.playerId === c.id && !cl.matchesMajority;
          });
        });
        const target = suspicious.length && Math.random() < 0.8
          ? pickRandom(suspicious)
          : pickRandom(candidates);
        votes[ai.id] = target.id;
        tally[target.id] = (tally[target.id] || 0) + 1;
      } else {
        // Imposter AI votes for a random majority player to deflect suspicion
        const target = pickRandom(candidates);
        votes[ai.id] = target.id;
        tally[target.id] = (tally[target.id] || 0) + 1;
      }
    });

    // Find most-voted player(s)
    let maxVotes = -1;
    let topIds = [];
    Object.keys(tally).forEach(function (pid) {
      if (tally[pid] > maxVotes) {
        maxVotes = tally[pid];
        topIds = [pid];
      } else if (tally[pid] === maxVotes) {
        topIds.push(pid);
      }
    });
    const accusedId = pickRandom(topIds);
    const accused = getPlayerById(state, accusedId);

    const summary = {
      round: state.round,
      votes: votes,
      tally: tally,
      accusedId: accusedId,
      accusedName: accused.name,
      wasImposter: accused.isImposter,
      shieldBlocked: false,
      humanVotedCorrectly: false
    };

    // Check if accused has Balance Shield
    if (accused.shieldActive) {
      accused.shieldActive = false;
      summary.shieldBlocked = true;
      state.imposterSurvivedRounds += 1;
      state.lastVoteSummary = summary;
      state.phase = "round_result";
      return summary;
    }

    if (accused.isImposter) {
      // PDF Rule (六): Correct judgment! Round & game end immediately
      active.forEach(function (p) {
        if (p.isImposter) return;
        const votedTarget = getPlayerById(state, votes[p.id]);
        if (votedTarget && votedTarget.isImposter) {
          p.score += 1;
          if (p.isHuman) summary.humanVotedCorrectly = true;
        } else {
          p.score -= 1;
        }
      });
      // Award imposter survival points from earlier rounds
      const imp = state.players.find(function (p) { return p.isImposter; });
      if (imp) imp.score += state.imposterSurvivedRounds;

      state.winner = "majority";
      state.phase = "finished";
      state.lastVoteSummary = summary;
      return summary;
    } else {
      // PDF Rule (七) & (八): Misidentified!
      active.forEach(function (p) {
        if (p.isImposter) return;
        const votedTarget = getPlayerById(state, votes[p.id]);
        if (!votedTarget || !votedTarget.isImposter) {
          p.score -= 1;
        }
      });
      accused.eliminated = true;
      state.imposterSurvivedRounds += 1;

      const remaining = getActivePlayers(state);
      // If only 2 players left (1 majority + 1 imposter) or human eliminated in detective mode, end game
      if (remaining.length <= 2) {
        const imp = state.players.find(function (p) { return p.isImposter; });
        if (imp) imp.score += state.imposterSurvivedRounds;
        state.winner = "imposter";
        state.phase = "finished";
      } else {
        state.phase = "round_result";
      }
      state.lastVoteSummary = summary;
      return summary;
    }
  }

  // Start next round (with PDF Rule 十: dice roll >= 4 draws 1 special card)
  function startNextRound(state) {
    const scMod = getScaffoldsModule();
    state.round += 1;
    state.currentSpeakerCursor = 0;
    state.phase = "speaking";
    state.players.forEach(function (p) {
      p.skippedThisRound = false;
    });

    let diceDrawResult = null;
    if (state.enableSpecialCards) {
      const human = getPlayerById(state, "human");
      const roll = randInt(1, 6);
      let drawnCard = null;
      if (roll >= 4 && human.specialCards.length < 2) {
        const hasShield = human.specialCards.some(function (c) { return c.id === "shield"; });
        const eligible = scMod.SPECIAL_CARDS.filter(function (c) {
          return !(hasShield && c.id === "shield");
        });
        drawnCard = pickRandom(eligible);
        human.specialCards.push(drawnCard);
      }
      diceDrawResult = { roll: roll, drawnCard: drawnCard };
    }
    return diceDrawResult;
  }

  // Generate 3 CLIL reflection questions for the end-of-game panel (PDF p.10)
  function generateReflectionQuestions(state) {
    const maj = state.majorityElement;
    const imp = state.imposterElement;
    const questions = [];

    // Q1: Physical vs Chemical property classification
    const propClue = state.clues.find(function (c) {
      return c.category === "physical" || c.category === "chemical";
    });
    if (propClue) {
      questions.push({
        id: "q1",
        prompt: "回顧本局出現過的英文線索：「" + propClue.en + "」，這屬於哪一種性質？",
        options: [
          { label: "物理性質 (Physical property)", value: "physical" },
          { label: "化學性質 (Chemical property)", value: "chemical" }
        ],
        answer: propClue.category,
        explanation: propClue.category === "physical"
          ? "狀態、顏色、密度、導電性等不改變物質本質的特徵屬於物理性質。"
          : "可燃性、助燃性、與水或酸的反應性等涉及新物質生成的特徵屬於化學性質。"
      });
    }

    // Q2: Atomic structure calculation (ensure 3 distinct option labels & values)
    const q2Values = [imp.neutrons];
    [imp.protons, imp.massNumber, imp.neutrons + 1, imp.neutrons + 2, imp.neutrons + 3].forEach(function (v) {
      if (q2Values.length < 3 && q2Values.indexOf(v) === -1) {
        q2Values.push(v);
      }
    });
    questions.push({
      id: "q2",
      prompt: "本局的「" + imp.nameZh + " (" + imp.symbol + ")」原子序為 " + imp.atomicNumber + "、質量數為 " + imp.massNumber + "，請問它的中子數 (number of neutrons) 是多少？",
      options: q2Values.map(function (v) {
        return { label: String(v), value: String(v) };
      }).sort(function () { return Math.random() - 0.5; }),
      answer: String(imp.neutrons),
      explanation: "中子數 = 質量數 − 質子數 = " + imp.massNumber + " − " + imp.protons + " = " + imp.neutrons + "。"
    });

    // Q3: Comparing the two elements in English
    const moreProtonsEl = maj.protons > imp.protons ? maj : imp;
    const fewerProtonsEl = maj.protons > imp.protons ? imp : maj;
    questions.push({
      id: "q3",
      prompt: "比較「" + maj.nameEn + " (" + maj.symbol + ")」與「" + imp.nameEn + " (" + imp.symbol + ")」，下列哪一句英文描述正確？",
      options: [
        {
          label: moreProtonsEl.nameEn + " has more protons than " + fewerProtonsEl.nameEn + ".",
          value: "correct"
        },
        {
          label: fewerProtonsEl.nameEn + " has more protons than " + moreProtonsEl.nameEn + ".",
          value: "wrong"
        }
      ].sort(function () { return Math.random() - 0.5; }),
      answer: "correct",
      explanation: moreProtonsEl.nameEn + " 有 " + moreProtonsEl.protons + " 個質子，多於 " + fewerProtonsEl.nameEn + " 的 " + fewerProtonsEl.protons + " 個質子。"
    });

    return questions;
  }

  CardPlay.Engine = {
    createMatch: createMatch,
    getActivePlayers: getActivePlayers,
    getPlayerById: getPlayerById,
    getCurrentSpeaker: getCurrentSpeaker,
    generateCandidateClues: generateCandidateClues,
    isClueTrueForElement: isClueTrueForElement,
    submitHumanClue: submitHumanClue,
    advanceAiSpeaker: advanceAiSpeaker,
    useSpecialCard: useSpecialCard,
    resolveVotes: resolveVotes,
    startNextRound: startNextRound,
    generateReflectionQuestions: generateReflectionQuestions
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = CardPlay.Engine;
  }
})(typeof window !== "undefined" ? window : globalThis);
