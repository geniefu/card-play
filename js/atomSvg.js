// Dynamic Bohr Model Atom SVG Generator
(function (global) {
  const CardPlay = (global.CardPlay = global.CardPlay || {});

  const CATEGORY_COLORS = {
    "nonmetal": { nucleus: "#10b981", ring: "#6ee7b7", electron: "#047857" },
    "noble-gas": { nucleus: "#8b5cf6", ring: "#c4b5fd", electron: "#5b21b6" },
    "alkali-metal": { nucleus: "#ef4444", ring: "#fca5a5", electron: "#b91c1c" },
    "alkaline-earth": { nucleus: "#f97316", ring: "#fdba74", electron: "#c2410c" },
    "metalloid": { nucleus: "#06b6d4", ring: "#67e8f9", electron: "#0e7490" },
    "halogen": { nucleus: "#eab308", ring: "#fde047", electron: "#a16207" },
    "metal": { nucleus: "#3b82f6", ring: "#93c5fd", electron: "#1d4ed8" },
    "transition-metal": { nucleus: "#6366f1", ring: "#a5b4fc", electron: "#4338ca" }
  };

  function createAtomSvg(element, size) {
    const px = size || 120;
    const cx = 60;
    const cy = 60;
    const palette = CATEGORY_COLORS[element.category] || CATEGORY_COLORS.nonmetal;
    const shells = element.shells || [1];
    const maxRadius = 52;
    const minRadius = 20;
    const step = shells.length > 1 ? (maxRadius - minRadius) / (shells.length - 1) : 0;

    let ringsMarkup = "";
    let electronsMarkup = "";

    shells.forEach(function (count, idx) {
      const r = shells.length === 1 ? 34 : minRadius + idx * step;
      ringsMarkup +=
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + r.toFixed(1) +
        '" fill="none" stroke="' + palette.ring + '" stroke-width="1.4" stroke-dasharray="3 2" />';

      for (let i = 0; i < count; i++) {
        const angle = (2 * Math.PI * i) / count - Math.PI / 2;
        const ex = cx + r * Math.cos(angle);
        const ey = cy + r * Math.sin(angle);
        electronsMarkup +=
          '<circle cx="' + ex.toFixed(1) + '" cy="' + ey.toFixed(1) +
          '" r="2.7" fill="' + palette.electron + '" stroke="#ffffff" stroke-width="0.7" />';
      }
    });

    return (
      '<svg viewBox="0 0 120 120" width="' + px + '" height="' + px +
      '" class="atom-svg" role="img" aria-label="' + element.nameEn + ' Bohr model">' +
      ringsMarkup +
      '<circle cx="' + cx + '" cy="' + cy + '" r="13" fill="' + palette.nucleus + '" />' +
      '<text x="' + cx + '" y="' + (cy + 4.5) +
      '" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="700" font-family="system-ui, sans-serif">' +
      element.symbol + "</text>" +
      electronsMarkup +
      "</svg>"
    );
  }

  CardPlay.createAtomSvg = createAtomSvg;
  CardPlay.CATEGORY_COLORS = CATEGORY_COLORS;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { createAtomSvg, CATEGORY_COLORS };
  }
})(typeof window !== "undefined" ? window : globalThis);
