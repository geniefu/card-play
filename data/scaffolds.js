// CLIL Bilingual Sentence Scaffolds (based on PDF Table 1 & Page 10)
// Includes Basic/Advanced templates, vocabulary glossary, and teacher-style feedback tips.
(function (global) {
  const CardPlay = (global.CardPlay = global.CardPlay || {});

  const VOCABULARY = {
    "atomic number": { zh: "原子序", pos: "n." },
    "proton": { zh: "質子", pos: "n." },
    "protons": { zh: "質子（複數）", pos: "n." },
    "electron": { zh: "電子", pos: "n." },
    "electrons": { zh: "電子（複數）", pos: "n." },
    "neutron": { zh: "中子", pos: "n." },
    "neutrons": { zh: "中子（複數）", pos: "n." },
    "mass number": { zh: "質量數", pos: "n." },
    "period": { zh: "週期", pos: "n." },
    "group": { zh: "族", pos: "n." },
    "solid": { zh: "固態／固體", pos: "n./adj." },
    "liquid": { zh: "液態／液體", pos: "n./adj." },
    "gas": { zh: "氣態／氣體", pos: "n." },
    "room temperature": { zh: "常溫／室溫", pos: "n." },
    "colorless": { zh: "無色的", pos: "adj." },
    "silvery-white": { zh: "銀白色的", pos: "adj." },
    "yellow": { zh: "黃色的", pos: "adj." },
    "yellow-green": { zh: "黃綠色的", pos: "adj." },
    "reddish-brown": { zh: "紅棕色的", pos: "adj." },
    "flammable": { zh: "可燃的", pos: "adj." },
    "inert": { zh: "惰性的／不活潑的", pos: "adj." },
    "reactive": { zh: "有反應性的／活潑的", pos: "adj." },
    "combustion": { zh: "燃燒", pos: "n." },
    "supports combustion": { zh: "助燃（幫助燃燒）", pos: "v." },
    "physical property": { zh: "物理性質", pos: "n." },
    "chemical property": { zh: "化學性質", pos: "n." },
    "hydrochloric acid": { zh: "鹽酸", pos: "n." },
    "metal": { zh: "金屬", pos: "n." },
    "nonmetal": { zh: "非金屬", pos: "n." },
    "metalloid": { zh: "類金屬", pos: "n." },
    "noble gas": { zh: "惰性氣體", pos: "n." },
    "halogen": { zh: "鹵素", pos: "n." },
    "alkali metal": { zh: "鹼金屬", pos: "n." },
    "conductor": { zh: "導體", pos: "n." },
    "rust": { zh: "生鏽", pos: "v./n." },
    "more than": { zh: "大於／多於", pos: "prep." },
    "less than": { zh: "小於／少於", pos: "prep." },
    "equal to": { zh: "等於", pos: "adj." }
  };

  // Sentence scaffold definitions matching PDF Table 1 & Page 10
  const SCAFFOLD_TEMPLATES = [
    {
      id: "state",
      level: "basic",
      levelZh: "基礎句型",
      category: "physical",
      categoryZh: "物理性質",
      labelEn: "State at Room Temperature",
      labelZh: "常溫狀態描述",
      patternDisplay: "My element is a [solid / liquid / gas] at room temperature.",
      slots: [
        {
          key: "state",
          label: "狀態 (State)",
          options: [
            { value: "solid", labelEn: "solid", labelZh: "固體" },
            { value: "liquid", labelEn: "liquid", labelZh: "液體" },
            { value: "gas", labelEn: "gas", labelZh: "氣體" }
          ]
        }
      ],
      build: function (vals) {
        return "My element is a " + vals.state + " at room temperature.";
      },
      buildZh: function (vals) {
        const map = { solid: "固體", liquid: "液體", gas: "氣體" };
        return "我的元素在常溫下是" + (map[vals.state] || vals.state) + "。";
      },
      validate: function (el, vals) {
        return el.state === vals.state;
      },
      clueKey: function (vals) {
        return "state:" + vals.state;
      },
      upgradeTip: "進階表達可用：One physical property of the element is that it is a [state] at room temperature."
    },
    {
      id: "color",
      level: "basic",
      levelZh: "基礎句型",
      category: "physical",
      categoryZh: "物理性質",
      labelEn: "Color / Appearance",
      labelZh: "外觀顏色描述",
      patternDisplay: "My element is [color].",
      slots: [
        {
          key: "color",
          label: "顏色 (Color)",
          options: [
            { value: "colorless", labelEn: "colorless", labelZh: "無色" },
            { value: "silvery-white", labelEn: "silvery-white", labelZh: "銀白色" },
            { value: "silvery-gray", labelEn: "silvery-gray", labelZh: "銀灰色" },
            { value: "yellow", labelEn: "yellow", labelZh: "黃色" },
            { value: "pale-yellow", labelEn: "pale-yellow", labelZh: "淡黃色" },
            { value: "yellow-green", labelEn: "yellow-green", labelZh: "黃綠色" },
            { value: "reddish-brown", labelEn: "reddish-brown", labelZh: "紅棕色" },
            { value: "black", labelEn: "black", labelZh: "黑色" },
            { value: "bluish-silver", labelEn: "bluish-silver", labelZh: "藍銀色" },
            { value: "blue-gray", labelEn: "blue-gray", labelZh: "藍灰色" },
            { value: "steel-gray", labelEn: "steel-gray", labelZh: "鋼灰色" },
            { value: "dark-brown", labelEn: "dark-brown", labelZh: "深棕色" },
            { value: "red-or-white", labelEn: "red or white", labelZh: "紅或白色" }
          ]
        }
      ],
      build: function (vals) {
        const display = vals.color === "red-or-white" ? "red or white" : vals.color;
        return "My element is " + display + ".";
      },
      buildZh: function (vals) {
        const opt = this.slots[0].options.find(function (o) { return o.value === vals.color; });
        return "我的元素是" + (opt ? opt.labelZh : vals.color) + "的。";
      },
      validate: function (el, vals) {
        return el.color === vals.color;
      },
      clueKey: function (vals) {
        return "color:" + vals.color;
      },
      upgradeTip: "更學術的說法：One physical property of the element is that it is " + "[color]."
    },
    {
      id: "reactivity",
      level: "basic",
      levelZh: "基礎句型",
      category: "chemical",
      categoryZh: "化學性質",
      labelEn: "Chemical Reactivity",
      labelZh: "化學反應性描述",
      patternDisplay: "My element [reacts / does not react] easily with other substances.",
      slots: [
        {
          key: "reactivity",
          label: "反應性 (Reactivity)",
          options: [
            { value: "reacts", labelEn: "reacts", labelZh: "容易反應" },
            { value: "does not react", labelEn: "does not react", labelZh: "不易反應" }
          ]
        }
      ],
      build: function (vals) {
        return "My element " + vals.reactivity + " easily with other substances.";
      },
      buildZh: function (vals) {
        return vals.reactivity === "reacts"
          ? "我的元素容易與其他物質發生反應。"
          : "我的元素不易與其他物質發生反應。";
      },
      validate: function (el, vals) {
        return el.reactivity === vals.reactivity;
      },
      clueKey: function (vals) {
        return "reactivity:" + vals.reactivity;
      },
      upgradeTip: "對應論文 p.10 教師回饋：避免說 'is not easy to react'，使用 'does not react easily' 最自然！"
    },
    {
      id: "particle_compare",
      level: "advanced",
      levelZh: "進階句型 (+1 語言分)",
      category: "particle",
      categoryZh: "基本粒子數",
      labelEn: "Particle Number Comparison",
      labelZh: "粒子數比較句型",
      patternDisplay: "The number of [protons / electrons / neutrons] is [less than / more than / equal to] [number].",
      slots: [
        {
          key: "particle",
          label: "粒子 (Particle)",
          options: [
            { value: "protons", labelEn: "protons", labelZh: "質子數" },
            { value: "electrons", labelEn: "electrons", labelZh: "電子數" },
            { value: "neutrons", labelEn: "neutrons", labelZh: "中子數" }
          ]
        },
        {
          key: "comparator",
          label: "比較 (Compare)",
          options: [
            { value: "less than", labelEn: "less than", labelZh: "小於" },
            { value: "more than", labelEn: "more than", labelZh: "大於" },
            { value: "equal to", labelEn: "equal to", labelZh: "等於" }
          ]
        },
        {
          key: "number",
          label: "數值 (Number)",
          type: "number",
          options: [
            { value: "5", labelEn: "5", labelZh: "5" },
            { value: "10", labelEn: "10", labelZh: "10" },
            { value: "15", labelEn: "15", labelZh: "15" },
            { value: "20", labelEn: "20", labelZh: "20" },
            { value: "30", labelEn: "30", labelZh: "30" }
          ]
        }
      ],
      build: function (vals) {
        return "The number of " + vals.particle + " is " + vals.comparator + " " + vals.number + ".";
      },
      buildZh: function (vals) {
        const pMap = { protons: "質子數", electrons: "電子數", neutrons: "中子數" };
        const cMap = { "less than": "小於", "more than": "大於", "equal to": "等於" };
        return pMap[vals.particle] + cMap[vals.comparator] + " " + vals.number + "。";
      },
      validate: function (el, vals) {
        const actual = el[vals.particle];
        const target = Number(vals.number);
        if (Number.isNaN(target) || target < 0) return false;
        if (vals.comparator === "less than") return actual < target;
        if (vals.comparator === "more than") return actual > target;
        if (vals.comparator === "equal to") return actual === target;
        return false;
      },
      clueKey: function (vals) {
        return "particle:" + vals.particle + ":" + vals.comparator + ":" + vals.number;
      },
      upgradeTip: "原子序 = 質子數 = 電子數！善用 less than / more than 可在臥底模式中巧妙給出範圍線索。"
    },
    {
      id: "mass_compare",
      level: "advanced",
      levelZh: "進階句型 (+1 語言分)",
      category: "particle",
      categoryZh: "質量數",
      labelEn: "Mass Number Comparison",
      labelZh: "質量數比較句型",
      patternDisplay: "The mass number is [less than / more than / equal to] [number].",
      slots: [
        {
          key: "comparator",
          label: "比較 (Compare)",
          options: [
            { value: "less than", labelEn: "less than", labelZh: "小於" },
            { value: "more than", labelEn: "more than", labelZh: "大於" },
            { value: "equal to", labelEn: "equal to", labelZh: "等於" }
          ]
        },
        {
          key: "number",
          label: "數值 (Number)",
          type: "number",
          options: [
            { value: "10", labelEn: "10", labelZh: "10" },
            { value: "20", labelEn: "20", labelZh: "20" },
            { value: "30", labelEn: "30", labelZh: "30" },
            { value: "40", labelEn: "40", labelZh: "40" },
            { value: "60", labelEn: "60", labelZh: "60" }
          ]
        }
      ],
      build: function (vals) {
        return "The mass number is " + vals.comparator + " " + vals.number + ".";
      },
      buildZh: function (vals) {
        const cMap = { "less than": "小於", "more than": "大於", "equal to": "等於" };
        return "質量數" + cMap[vals.comparator] + " " + vals.number + "。";
      },
      validate: function (el, vals) {
        const target = Number(vals.number);
        if (Number.isNaN(target) || target < 0) return false;
        if (vals.comparator === "less than") return el.massNumber < target;
        if (vals.comparator === "more than") return el.massNumber > target;
        if (vals.comparator === "equal to") return el.massNumber === target;
        return false;
      },
      clueKey: function (vals) {
        return "mass:" + vals.comparator + ":" + vals.number;
      },
      upgradeTip: "質量數 = 質子數 + 中子數（Mass number = protons + neutrons）。"
    },
    {
      id: "period_group",
      level: "advanced",
      levelZh: "進階句型 (+1 語言分)",
      category: "particle",
      categoryZh: "週期表位置",
      labelEn: "Period / Group Position",
      labelZh: "週期與族位置描述",
      patternDisplay: "My element is in [Period / Group] [number].",
      slots: [
        {
          key: "axis",
          label: "週期或族",
          options: [
            { value: "Period", labelEn: "Period", labelZh: "週期 (Period)" },
            { value: "Group", labelEn: "Group", labelZh: "族 (Group)" }
          ]
        },
        {
          key: "number",
          label: "編號",
          type: "number",
          options: [
            { value: "1", labelEn: "1", labelZh: "1" },
            { value: "2", labelEn: "2", labelZh: "2" },
            { value: "3", labelEn: "3", labelZh: "3" },
            { value: "4", labelEn: "4", labelZh: "4" },
            { value: "16", labelEn: "16", labelZh: "16" },
            { value: "17", labelEn: "17", labelZh: "17" },
            { value: "18", labelEn: "18", labelZh: "18" }
          ]
        }
      ],
      build: function (vals) {
        return "My element is in " + vals.axis + " " + vals.number + ".";
      },
      buildZh: function (vals) {
        return vals.axis === "Period"
          ? "我的元素位於第 " + vals.number + " 週期。"
          : "我的元素位於第 " + vals.number + " 族。";
      },
      validate: function (el, vals) {
        const num = Number(vals.number);
        return vals.axis === "Period" ? el.period === num : el.group === num;
      },
      clueKey: function (vals) {
        return "pos:" + vals.axis + ":" + vals.number;
      },
      upgradeTip: "同族（same group）元素通常具有相似的化學性質；同週期（same period）則具有相同的電子殼層數。"
    },
    {
      id: "physical_detail",
      level: "advanced",
      levelZh: "進階句型 (+1 語言分)",
      category: "physical",
      categoryZh: "物理性質",
      labelEn: "Physical Property Statement",
      labelZh: "物理性質完整句型",
      patternDisplay: "One physical property of the element is that [property].",
      dynamicFromCard: "physicalProps",
      slots: [
        {
          key: "propIndex",
          label: "選擇卡牌物理性質",
          options: []
        }
      ],
      build: function (vals, el) {
        const item = el.physicalProps[Number(vals.propIndex)] || el.physicalProps[0];
        return "One physical property of the element is that " + item.en + ".";
      },
      buildZh: function (vals, el) {
        const item = el.physicalProps[Number(vals.propIndex)] || el.physicalProps[0];
        return "此元素的一項物理性質是：" + item.zh + "。";
      },
      validate: function (el, vals) {
        return Boolean(el.physicalProps[Number(vals.propIndex)]);
      },
      clueKey: function (vals, el) {
        const item = el.physicalProps[Number(vals.propIndex)] || el.physicalProps[0];
        return "phys:" + item.en.toLowerCase();
      },
      upgradeTip: "漂亮！你正確使用了論文表 1 的進階物理性質句型 'One physical property of the element is that ...'。"
    },
    {
      id: "chemical_detail",
      level: "advanced",
      levelZh: "進階句型 (+1 語言分)",
      category: "chemical",
      categoryZh: "化學性質",
      labelEn: "Chemical Property Statement",
      labelZh: "化學性質完整句型",
      patternDisplay: "One chemical property of the element is that [property].",
      dynamicFromCard: "chemicalProps",
      slots: [
        {
          key: "propIndex",
          label: "選擇卡牌化學性質",
          options: []
        }
      ],
      build: function (vals, el) {
        const item = el.chemicalProps[Number(vals.propIndex)] || el.chemicalProps[0];
        return "One chemical property of the element is that " + item.en + ".";
      },
      buildZh: function (vals, el) {
        const item = el.chemicalProps[Number(vals.propIndex)] || el.chemicalProps[0];
        return "此元素的一項化學性質是：" + item.zh + "。";
      },
      validate: function (el, vals) {
        return Boolean(el.chemicalProps[Number(vals.propIndex)]);
      },
      clueKey: function (vals, el) {
        const item = el.chemicalProps[Number(vals.propIndex)] || el.chemicalProps[0];
        return "chem:" + item.en.toLowerCase();
      },
      upgradeTip: "太棒了！你成功用學術英語描述化學性質（如 supports combustion / reacts with hydrochloric acid）。"
    }
  ];

  // Special cards (from PDF Fig. 3, balanced per student feedback on p.13)
  const SPECIAL_CARDS = [
    {
      id: "bow",
      nameEn: "Bow and arrow",
      nameZh: "弓箭卡",
      icon: "🏹",
      descEn: "Target a specific player to inspect 1 extra true clue from their card. Ineffective after use.",
      descZh: "指定一位 AI 玩家，強制揭露該玩家元素卡上的 1 項額外真實線索。使用後即失效。"
    },
    {
      id: "police",
      nameEn: "Police",
      nameZh: "警察卡",
      icon: "👮",
      descEn: "Designate a player to skip speaking for one turn. Ineffective after use.",
      descZh: "指定一位 AI 玩家本回合跳過發言（臥底時可封鎖線索、平民時可測試反應）。使用後即失效。"
    },
    {
      id: "shield",
      nameEn: "Balance Shield",
      nameZh: "平衡護盾",
      icon: "🛡️",
      descEn: "Protects you from being voted out once (max 1 in hand to keep game balanced). Ineffective after use.",
      descZh: "免疫一次被多數票投出（為修正原版過強問題，每人最多持有 1 張）。使用後即失效。"
    }
  ];

  CardPlay.VOCABULARY = VOCABULARY;
  CardPlay.SCAFFOLD_TEMPLATES = SCAFFOLD_TEMPLATES;
  CardPlay.SPECIAL_CARDS = SPECIAL_CARDS;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { VOCABULARY, SCAFFOLD_TEMPLATES, SPECIAL_CARDS };
  }
})(typeof window !== "undefined" ? window : globalThis);
