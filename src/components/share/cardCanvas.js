import { platformDetails } from "../platformApi/api";

export const THEMES = [
  { id: "lime", name: "Lime", bg: "#d6ff4a", ink: "#10140f", soft: "#39431b", cells: ["#c3ea3b", "#95b82c", "#557017", "#10140f"] },
  { id: "night", name: "Night", bg: "#10140f", ink: "#f3f0e6", soft: "#c9c4b6", cells: ["#222a1e", "#55752f", "#9cc93f", "#d6ff4a"], accent: "#d6ff4a" },
  { id: "paper", name: "Paper", bg: "#f3f0e6", ink: "#10140f", soft: "#55523f", cells: ["#e2ddcc", "#a9c08a", "#5f8a4a", "#23451f"] },
  { id: "mint", name: "Mint", bg: "#8ee0b0", ink: "#0e1f16", soft: "#244a35", cells: ["#7ad09e", "#4c9d70", "#256344", "#0e1f16"] },
  { id: "amber", name: "Amber", bg: "#f0c36a", ink: "#1d1503", soft: "#544013", cells: ["#e2b254", "#b98427", "#74500f", "#1d1503"] },
  { id: "coral", name: "Coral", bg: "#ff8b70", ink: "#260a04", soft: "#5a2012", cells: ["#f0795d", "#c4523a", "#7d2a19", "#260a04"] },
];

// Each gradient keeps the same ink and cells at both ends, so the type stays readable.
export const GRADIENTS = [
  { id: "meadow", name: "Meadow", angle: 135, stops: ["#d6ff4a", "#8ee0b0"], bg: "#d6ff4a", ink: "#10140f", soft: "#244a35", cells: ["#c3ea3b", "#7ad09e", "#4c9d70", "#10140f"] },
  { id: "harvest", name: "Harvest", angle: 140, stops: ["#f0c36a", "#ff8b70"], bg: "#f0c36a", ink: "#260a04", soft: "#5a2012", cells: ["#e2b254", "#c4523a", "#7d2a19", "#260a04"] },
  { id: "dusk", name: "Dusk", angle: 150, stops: ["#10140f", "#24331a"], bg: "#10140f", ink: "#f3f0e6", soft: "#c9c4b6", cells: ["#222a1e", "#55752f", "#9cc93f", "#d6ff4a"], accent: "#d6ff4a" },
  { id: "grove", name: "Grove", angle: 135, stops: ["#f3f0e6", "#8ee0b0"], bg: "#f3f0e6", ink: "#10140f", soft: "#244a35", cells: ["#e2ddcc", "#7ad09e", "#4c9d70", "#0e1f16"] },
];

export const gradientFill = (item) => `linear-gradient(${item.angle}deg, ${item.stops.join(", ")})`;

/** Solid theme or gradient palette for the current card options. */
export const cardPalette = (options = {}) => {
  if (options.fill === "gradient") return GRADIENTS.find((item) => item.id === options.gradient) || GRADIENTS[0];
  return THEMES.find((item) => item.id === options.theme) || THEMES[0];
};

export const SHAPES = [
  { id: "wide", name: "Wide", hint: "LinkedIn, X", width: 1200, height: 630 },
  { id: "square", name: "Square", hint: "Instagram", width: 1080, height: 1080 },
  { id: "story", name: "Story", hint: "Stories, status", width: 1080, height: 1920 },
];

export const PARTS = [
  { id: "photo", label: "Photo" },
  { id: "stats", label: "Numbers" },
  { id: "activity", label: "Activity" },
  { id: "platforms", label: "Platforms" },
  { id: "github", label: "GitHub languages" },
  { id: "skills", label: "Skills" },
  { id: "link", label: "Profile link" },
];

/** The numbers this person actually has. Zeros are left out. */
export const cardNumbers = (profile) =>
  [
    { id: "solved", label: "Problems solved", value: profile.stats.solved },
    { id: "rating", label: "Best contest rating", value: profile.stats.rating },
    { id: "bestStreak", label: "Best streak", value: profile.stats.bestStreak },
    { id: "activeDays", label: "Active days", value: profile.stats.activeDays },
    { id: "repos", label: "GitHub projects", value: profile.repoCount },
  ].filter((item) => item.value > 0);

/** Which parts have something to show for this person. */
export const availableParts = (profile) =>
  PARTS.filter(({ id }) => ({
    photo: Boolean(profile.photo),
    stats: cardNumbers(profile).length > 0,
    activity: profile.calendar.length > 0,
    platforms: profile.platforms.some((platform) => platform.solved > 0),
    github: profile.languages.length > 0,
    skills: profile.skills.length > 0 || profile.openToWork,
    link: Boolean(profile.link),
  })[id]);

const loadImage = (src) =>
  new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const image = new Image();
    // Without this a photo from another site would block the download.
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });

/** Fonts and images have to be ready before drawing. */
export const loadCardAssets = async (profile) => {
  const [photo, ...logos] = await Promise.all([
    loadImage(profile.photo),
    ...profile.platforms.map((platform) => loadImage(platformDetails.find((item) => item.platformName === platform.name)?.logo)),
    ...['800 40px Syne', '700 40px Syne', '600 20px "IBM Plex Sans"', '400 20px "IBM Plex Sans"', '500 20px "IBM Plex Mono"'].map((font) => document.fonts.load(font).catch(() => null)),
  ]);
  return { photo, logos: logos.slice(0, profile.platforms.length) };
};

const DISPLAY = "Syne, sans-serif";
const BODY = '"IBM Plex Sans", sans-serif';
const MONO = '"IBM Plex Mono", monospace';
const DAY = 24 * 60 * 60 * 1000;

/** Fills the card with a solid colour or a CSS-style linear gradient. */
const paintBackground = (ctx, width, height, palette) => {
  if (!palette.stops?.length) {
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, width, height);
    return;
  }
  const angle = ((palette.angle ?? 135) * Math.PI) / 180;
  const dx = Math.sin(angle);
  const dy = -Math.cos(angle);
  const length = Math.abs(width * dx) + Math.abs(height * dy);
  const cx = width / 2;
  const cy = height / 2;
  const gradient = ctx.createLinearGradient(cx - (dx * length) / 2, cy - (dy * length) / 2, cx + (dx * length) / 2, cy + (dy * length) / 2);
  palette.stops.forEach((color, index) => {
    gradient.addColorStop(palette.stops.length === 1 ? 0 : index / (palette.stops.length - 1), color);
  });
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
};

export function drawCard(canvas, profile, options, assets) {
  const shape = SHAPES.find((item) => item.id === options.shape) || SHAPES[0];
  const theme = cardPalette(options);
  const accent = options.accent || theme.accent || theme.ink;
  const radius = options.corners === "sharp" ? 0 : 1;
  const shown = new Set(availableParts(profile).map((part) => part.id).filter((id) => !options.hidden.includes(id)));

  canvas.width = shape.width;
  canvas.height = shape.height;
  const ctx = canvas.getContext("2d");
  paintBackground(ctx, shape.width, shape.height, theme);
  ctx.textBaseline = "alphabetic";

  const setFont = (weight, size, family) => {
    ctx.font = `${weight} ${size}px ${family}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = family === DISPLAY ? `${-0.04 * size}px` : "0px";
  };

  /** Draws one line, shrinking and then trimming it so it never leaves its box. */
  const text = (value, x, y, width, { weight = 400, size, family = BODY, color = theme.ink, min = size * 0.6 }) => {
    let fitted = size;
    setFont(weight, fitted, family);
    while (ctx.measureText(value).width > width && fitted > min) {
      fitted -= 1;
      setFont(weight, fitted, family);
    }
    let line = value;
    while (ctx.measureText(line).width > width && line.length > 1) line = `${line.replace(/…$/, "").slice(0, -1).trimEnd()}…`;
    ctx.fillStyle = color;
    ctx.fillText(line, x, y);
    return ctx.measureText(line).width;
  };

  const box = (x, y, width, height, radius, color) => {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fillStyle = color;
    ctx.fill();
  };

  // Each block reports its height for a scale `u`, so a column can be measured before it is drawn.
  const headline = options.line.trim();

  const header = (u) => ({
    height: 112 * u,
    draw: (x, y, width) => {
      const size = 112 * u;
      let left = x;
      if (shown.has("photo") && assets.photo) {
        const { naturalWidth, naturalHeight } = assets.photo;
        const crop = Math.min(naturalWidth, naturalHeight);
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x, y, size, size, 18 * u * radius);
        ctx.clip();
        ctx.drawImage(assets.photo, (naturalWidth - crop) / 2, (naturalHeight - crop) / 2, crop, crop, x, y, size, size);
        ctx.restore();
        left += size + 22 * u;
      }
      const space = x + width - left;
      const verified = options.showVerified !== false && profile.platforms?.some((platform) => platform.verified);
      text(profile.name, left, y + (headline ? 52 : 66) * u, space, { weight: 800, size: 50 * u, family: DISPLAY, min: 24 * u });
      if (headline) text(verified ? `${headline} · Verified` : headline, left, y + 94 * u, space, { weight: 400, size: 24 * u, color: theme.soft, min: 18 * u });
      else if (verified) text("Verified profiles", left, y + 94 * u, space, { weight: 600, size: 20 * u, color: accent, min: 16 * u });
    },
  });

  const numbers = cardNumbers(profile);
  const main = numbers.find((item) => item.id === options.main) || numbers[0];
  const rest = numbers.filter((item) => item !== main).slice(0, 2);

  const stats = (u) => {
    if (options.numbers === "row") {
      const items = numbers.slice(0, 4);
      return {
        height: 118 * u,
        draw: (x, y, width) => {
          const column = width / Math.max(items.length, 1);
          items.forEach((item, index) => {
            text(item.value.toLocaleString("en"), x + index * column, y + 62 * u, column - 16 * u, { weight: 700, size: 52 * u, family: DISPLAY, color: index === 0 ? accent : theme.ink, min: 28 * u });
            text(item.label, x + index * column, y + 96 * u, column - 16 * u, { size: 18 * u, color: theme.soft });
          });
        },
      };
    }
    return {
      height: (rest.length ? 226 : 138) * u,
      draw: (x, y, width) => {
        text(main.value.toLocaleString("en"), x - 4 * u, y + 94 * u, width, { weight: 700, size: 132 * u, family: DISPLAY, color: accent, min: 60 * u });
        text(main.label, x, y + 132 * u, width, { weight: 600, size: 24 * u });
        rest.forEach((item, index) => {
          const column = width / 2;
          text(item.value.toLocaleString("en"), x + index * column, y + 196 * u, column - 16 * u, { weight: 700, size: 40 * u, family: DISPLAY });
          text(item.label, x + index * column, y + 224 * u, column - 16 * u, { size: 20 * u, color: theme.soft });
        });
      },
    };
  };

  const activity = (u) => ({
    height: 150 * u,
    grows: true,
    draw: (x, y, width, height) => {
      const caption = 34 * u;
      const gap = 5 * u;
      const span = [13, 26, 52].includes(options.weeks) ? options.weeks : 52;
      const cell = Math.min((height - caption - 6 * gap) / 7, (width - (span - 1) * gap) / span);
      const weeks = Math.min(span, Math.floor((width + gap) / (cell + gap)));
      const step = (width + gap) / weeks;
      const counts = new Map(profile.calendar.map((day) => [day.date, day.count]));
      const today = new Date(new Date().toISOString().slice(0, 10)).getTime();
      const first = today - (weeks * 7 - 1) * DAY;
      for (let index = 0; index < weeks * 7; index += 1) {
        const count = counts.get(new Date(first + index * DAY).toISOString().slice(0, 10)) || 0;
        const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : 3;
        box(x + Math.floor(index / 7) * step, y + (index % 7) * (cell + gap), step - gap, cell, 4 * u, theme.cells[level]);
      }
      text(`Last ${weeks} weeks`, x, y + 7 * cell + 6 * gap + 28 * u, width, { size: 20 * u, color: theme.soft });
    },
  });

  const platforms = (u) => ({
    height: (options.platformNames ? 78 : 48) * u,
    draw: (x, y, width) => {
      const column = width / Math.max(profile.platforms.length, 3);
      profile.platforms.forEach((platform, index) => {
        const left = x + index * column;
        const size = 48 * u;
        box(left, y, size, size, 11 * u * radius, theme.id === "paper" ? "#ffffff" : "#f3f0e6");
        const logo = assets.logos[index];
        if (logo) {
          const scale = Math.min((size * 0.68) / logo.naturalWidth, (size * 0.68) / logo.naturalHeight);
          const [w, h] = [logo.naturalWidth * scale, logo.naturalHeight * scale];
          ctx.drawImage(logo, left + (size - w) / 2, y + (size - h) / 2, w, h);
        }
        text(platform.solved.toLocaleString("en"), left + size + 10 * u, y + 33 * u, column - size - 18 * u, { weight: 700, size: 26 * u, family: DISPLAY });
        if (options.platformNames) text(platform.verified ? `${platform.name} · verified` : platform.name, left, y + 70 * u, column - 8 * u, { size: 14 * u, color: theme.soft, min: 10 * u });
      });
    },
  });

  const github = (u) => ({
    height: 60 * u,
    draw: (x, y, width) => {
      const top = profile.languages.slice(0, 4);
      const total = top.reduce((sum, [, count]) => sum + count, 0);
      const shades = [accent, theme.cells[2], theme.cells[1], theme.soft];
      let left = x;
      top.forEach(([, count], index) => {
        const segment = ((width - (top.length - 1) * 4 * u) * count) / total;
        box(left, y, segment, 18 * u, 4 * u, shades[index]);
        left += segment + 4 * u;
      });
      let label = x;
      top.forEach(([name], index) => {
        const space = x + width - label;
        setFont(400, 20 * u, BODY);
        if (ctx.measureText(name).width + 22 * u > space) return;
        box(label, y + 40 * u, 13 * u, 13 * u, 3 * u, shades[index]);
        label += 20 * u + text(name, label + 20 * u, y + 54 * u, space, { size: 20 * u }) + 22 * u;
      });
    },
  });

  const skills = (u) => ({
    height: 42 * u,
    draw: (x, y, width) => {
      let left = x;
      const chip = (label, filled) => {
        setFont(600, 20 * u, BODY);
        const size = ctx.measureText(label).width + 28 * u;
        if (left + size > x + width) return;
        if (filled) box(left, y, size, 42 * u, 8 * u, accent);
        else {
          ctx.beginPath();
          ctx.roundRect(left + 1, y + 1, size - 2, 42 * u - 2, 8 * u);
          ctx.strokeStyle = theme.soft;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        text(label, left + 14 * u, y + 28 * u, size, { weight: 600, size: 20 * u, color: filled ? theme.bg : theme.ink });
        left += size + 10 * u;
      };
      if (profile.openToWork) chip("Open to work", true);
      profile.skills.forEach((skill) => chip(skill, false));
    },
  });

  const footer = (u) => ({
    height: 30 * u,
    draw: (x, y, width) => {
      const cell = 7 * u;
      for (let index = 0; index < 9; index += 1) {
        box(x + (index % 3) * (cell + 2.5 * u), y + 2 * u + Math.floor(index / 3) * (cell + 2.5 * u), cell, cell, 2 * u, index === 4 || index === 5 ? theme.cells[1] : accent);
      }
      const brand = 38 * u + text("CodeForYou", x + 38 * u, y + 22 * u, width, { weight: 700, size: 22 * u, family: DISPLAY });
      if (!shown.has("link")) return;
      const space = width - brand - 24 * u;
      ctx.textAlign = "right";
      text(profile.link, x + width, y + 21 * u, space, { weight: 500, size: 19 * u, family: MONO, min: 13 * u });
      ctx.textAlign = "left";
    },
  });

  /** Stacks blocks top to bottom. Shrinks them if they do not fit, and spreads spare room between them. */
  const stack = (blocks, x, y, width, height, scale) => {
    let u = scale;
    let sized = blocks.map((block) => block(u));
    const needed = () => sized.reduce((sum, block) => sum + block.height, 0) + (blocks.length - 1) * 26 * u;
    while (needed() > height && u > 0.5) {
      u -= 0.02;
      sized = blocks.map((block) => block(u));
    }
    const grower = sized.find((block) => block.grows);
    if (grower) {
      const widest = ((width - 17 * 5 * u) / 18) * 7 + 64 * u;
      grower.height = Math.min(widest, grower.height + (height - needed()));
    }
    const spare = height - sized.reduce((sum, block) => sum + block.height, 0);
    const gap = blocks.length > 1 ? spare / (blocks.length - 1) : 0;
    let top = y;
    sized.forEach((block) => {
      block.draw(x, top, width, block.height);
      top += block.height + gap;
    });
  };

  const details = [["activity", activity], ["platforms", platforms], ["github", github], ["skills", skills]].filter(([id]) => shown.has(id)).map(([, block]) => block);
  const intro = [header, ...(shown.has("stats") ? [stats] : [])];

  if (shape.id === "wide") {
    const pad = 56;
    const inner = shape.width - 2 * pad;
    const half = (inner - 64) / 2;
    stack([...intro, footer], pad, pad, details.length ? half : inner, shape.height - 2 * pad, details.length ? 1 : 1.2);
    // One or two short blocks look lost when spread over the full height, so they sit at the bottom.
    if (details.length) {
      const tall = shown.has("activity") || details.length > 2;
      const height = tall ? shape.height - 2 * pad : 210;
      stack(details, pad + half + 64, shape.height - pad - height, half, height, 1);
    }
    return;
  }

  const padX = 72;
  const padY = shape.id === "story" ? 150 : 72;
  stack([...intro, ...details, footer], padX, padY, shape.width - 2 * padX, shape.height - 2 * padY, shape.id === "story" ? 1.6 : 1.3);
}

export const ACCENTS = ["", "#d6ff4a", "#8ee0b0", "#f0c36a", "#ff8b70", "#9ecbff", "#f3f0e6"];
export const DEFAULT_CARD = { theme: "lime", fill: "solid", gradient: "meadow", shape: "wide", main: "solved", hidden: [], line: "", accent: "", weeks: 52, numbers: "hero", platformNames: false, corners: "soft", showVerified: true };
