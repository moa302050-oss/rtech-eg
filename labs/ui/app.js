import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "https://esm.sh/react@19.2.0";
import { createRoot } from "https://esm.sh/react-dom@19.2.0/client?deps=react@19.2.0";
import { clsx } from "https://esm.sh/clsx@2.1.1";
import { twMerge } from "https://esm.sh/tailwind-merge@2.5.4";
import { AnimatePresence, motion, useInView, useMotionValue, useSpring } from "https://esm.sh/motion@15.1.0/react?deps=react@19.2.0";
const cn = (...args) => twMerge(clsx(args));
const NumberTicker = function () {
  function formatNumber(value, decimalPlaces) {
    return Intl.NumberFormat("en-US", {
      minimumFractionDigits: decimalPlaces,
      maximumFractionDigits: decimalPlaces
    }).format(Number(value.toFixed(decimalPlaces)));
  }
  function NumberTicker({
    value,
    startValue = 0,
    direction = "up",
    delay = 0,
    className,
    decimalPlaces = 0,
    ...props
  }) {
    const ref = useRef(null);
    const initialValue = direction === "down" ? value : startValue;
    const motionValue = useMotionValue(initialValue);
    const springValue = useSpring(motionValue, {
      damping: 60,
      stiffness: 100
    });
    const isInView = useInView(ref, {
      once: true,
      margin: "0px"
    });
    useEffect(() => {
      let timer = null;
      if (isInView) {
        timer = setTimeout(() => {
          motionValue.set(direction === "down" ? startValue : value);
        }, delay * 1000);
      }
      return () => {
        if (timer !== null) {
          clearTimeout(timer);
        }
      };
    }, [motionValue, isInView, delay, value, direction, startValue]);
    useEffect(() => springValue.on("change", latest => {
      if (ref.current) {
        ref.current.textContent = formatNumber(latest, decimalPlaces);
      }
    }), [springValue, decimalPlaces]);
    return React.createElement("span", {
      ref: ref,
      className: cn("inline-block tracking-wider text-black tabular-nums dark:text-white", className),
      ...props
    }, formatNumber(initialValue, decimalPlaces));
  }
  return NumberTicker;
}();
const BlurFade = function () {
  const getFilter = v => typeof v === "function" ? undefined : v.filter;
  function BlurFade({
    children,
    className,
    variant,
    duration = 0.4,
    delay = 0,
    offset = 6,
    direction = "down",
    inView = false,
    inViewMargin = "-50px",
    blur = "6px",
    ...props
  }) {
    const ref = useRef(null);
    const inViewResult = useInView(ref, {
      once: true,
      margin: inViewMargin
    });
    const isInView = !inView || inViewResult;
    const defaultVariants = {
      hidden: {
        [direction === "left" || direction === "right" ? "x" : "y"]: direction === "right" || direction === "down" ? -offset : offset,
        opacity: 0,
        filter: `blur(${blur})`
      },
      visible: {
        [direction === "left" || direction === "right" ? "x" : "y"]: 0,
        opacity: 1,
        filter: `blur(0px)`
      }
    };
    const combinedVariants = variant ?? defaultVariants;
    const hiddenFilter = getFilter(combinedVariants.hidden);
    const visibleFilter = getFilter(combinedVariants.visible);
    const shouldTransitionFilter = hiddenFilter != null && visibleFilter != null && hiddenFilter !== visibleFilter;
    const timing = {
      delay: 0.04 + delay,
      duration
    };
    return React.createElement(AnimatePresence, null, React.createElement(motion.div, {
      ref: ref,
      initial: "hidden",
      animate: isInView ? "visible" : "hidden",
      exit: "hidden",
      variants: combinedVariants,
      transition: {
        ...timing,
        ease: "easeOut",
        ...(shouldTransitionFilter ? {
          filter: timing
        } : {})
      },
      className: className,
      ...props
    }, children));
  }
  return BlurFade;
}();
const SpotlightCard = function () {
  const THEMES = {
    dark: {
      surface: '#111111',
      border: 'rgba(255, 255, 255, 0.08)',
      shadow: '0 24px 48px -24px rgba(0, 0, 0, 0.6)',
      light: '#ffffff',
      fill: 1,
      edge: 1
    },
    light: {
      surface: '#ffffff',
      border: 'rgba(24, 24, 27, 0.1)',
      shadow: '0 1px 2px rgba(24, 24, 27, 0.04), 0 18px 40px -20px rgba(24, 24, 27, 0.16)',
      light: '#18181b',
      fill: 0.28,
      edge: 0.7
    }
  };
  const SHAPES = ['circle', 'beam'];
  const NOISE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const falloff = (color, softness) => {
    const soft = clamp(softness, 0, 1);
    const core = (1 - soft) ** 1.5 * 0.85;
    const stop = (alpha, at) => `color-mix(in srgb, ${color} ${(alpha * 100).toFixed(2)}%, transparent) ${(at * 100).toFixed(2)}%`;
    const list = [stop(1, 0)];
    for (let i = 0; i <= 14; i++) {
      const t = core + (1 - core) * i / 14;
      const g = (t - core) / (1 - core);
      const smooth = 1 - g * g * (3 - 2 * g);
      const glow = Math.exp(-4.6 * g * g) * (1 - g ** 6);
      list.push(stop(smooth + (glow - smooth) * soft, t));
    }
    return list.join(', ');
  };
  const SpotlightCard = ({
    children,
    className = '',
    style,
    spotlightColor,
    intensity = 0.15,
    spotlightSize = 240,
    softness = 0.7,
    shape = 'circle',
    borderGlow = 0.6,
    proximity = 80,
    smoothing = 0.3,
    ambient = false,
    flare = true,
    grain = 0,
    theme = 'dark',
    ...rest
  }) => {
    const rootRef = useRef(null);
    const lightRef = useRef(null);
    const grainRef = useRef(null);
    const edgeRef = useRef(null);
    const wakeRef = useRef(null);
    const palette = THEMES[theme] ?? THEMES.dark;
    const color = spotlightColor ?? palette.light;
    const form = SHAPES.includes(shape) ? shape : 'circle';
    const settings = {
      shape: form,
      fill: falloff(color, softness),
      edge: falloff(color, 1),
      size: Math.max(20, spotlightSize),
      intensity: clamp(intensity, 0, 1) * palette.fill,
      borderGlow: clamp(borderGlow, 0, 1) * palette.edge,
      proximity: Math.max(0, proximity),
      smoothing: clamp(smoothing, 0, 1),
      ambient,
      flare,
      grain: clamp(grain, 0, 1)
    };
    const settingsRef = useRef(settings);
    settingsRef.current = settings;
    useEffect(() => {
      wakeRef.current?.();
    });
    useEffect(() => {
      const root = rootRef.current;
      const light = lightRef.current;
      const noise = grainRef.current;
      const edge = edgeRef.current;
      if (!root || !light || !noise || !edge) return undefined;
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      const state = {
        x: 0,
        y: 0,
        presence: 0,
        flare: 0,
        time: Math.random() * 60,
        pressed: false,
        visible: true
      };
      const pointer = {
        x: 0,
        y: 0,
        active: false
      };
      const drawn = {
        light: '',
        edge: '',
        noise: ''
      };
      let focus = null;
      let raf = 0;
      let last = 0;
      let alive = true;
      const gradient = (s, size, x, y, stops) => {
        if (s.shape === 'beam') {
          const reach = Math.max(size * 0.6, y + size * 0.55);
          return `radial-gradient(${(size * 0.55).toFixed(1)}px ${reach.toFixed(1)}px at ${x.toFixed(1)}px 0px, ${stops})`;
        }
        return `radial-gradient(circle ${size.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, ${stops})`;
      };
      const paint = s => {
        const size = s.size * (1 + 0.2 * state.flare);
        const boost = 1 + 0.7 * state.flare;
        const fill = gradient(s, size, state.x, state.y, s.fill);
        const rim = gradient(s, size * 0.6, state.x, s.shape === 'beam' ? 0 : state.y, s.edge);
        if (fill !== drawn.light) {
          drawn.light = fill;
          light.style.background = fill;
        }
        if (rim !== drawn.edge) {
          drawn.edge = rim;
          edge.style.background = rim;
        }
        light.style.opacity = String(Math.min(1, state.presence * s.intensity * boost));
        edge.style.opacity = String(Math.min(1, state.presence * s.borderGlow * boost));
        const grainy = s.grain > 0 ? gradient(s, size, state.x, state.y, '#000 0%, transparent 100%') : 'none';
        if (grainy !== drawn.noise) {
          drawn.noise = grainy;
          noise.style.webkitMaskImage = grainy;
          noise.style.maskImage = grainy;
        }
        noise.style.opacity = String(state.presence * s.grain);
      };
      const tick = now => {
        raf = 0;
        if (!alive) return;
        const s = settingsRef.current;
        const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
        last = now;
        const rect = root.getBoundingClientRect();
        let tx = state.x;
        let ty = state.y;
        let target = 0;
        if (focus && root.contains(focus)) {
          const box = focus.getBoundingClientRect();
          tx = box.left + box.width / 2 - rect.left;
          ty = box.top + box.height / 2 - rect.top;
          target = 1;
        } else if (pointer.active) {
          tx = pointer.x - rect.left;
          ty = pointer.y - rect.top;
          const gap = Math.hypot(Math.max(0, -tx, tx - rect.width), Math.max(0, -ty, ty - rect.height));
          if (gap === 0) target = 1;else if (s.proximity > 0) target = Math.max(0, 1 - gap / s.proximity) ** 2;
        }
        if (target < 0.6 && s.ambient && state.visible) {
          if (!reduce) state.time += dt;
          const drift = 0.6 - target;
          tx += (rect.width * (0.5 + 0.34 * Math.sin(state.time * 0.43)) - tx) * (drift / 0.6);
          ty += (rect.height * (0.5 + 0.3 * Math.sin(state.time * 0.61 + 1.3)) - ty) * (drift / 0.6);
          target = 0.6;
        }
        if (state.presence < 0.02 && target > 0 && !s.ambient) {
          state.x = tx;
          state.y = ty;
        }
        const follow = reduce || s.smoothing === 0 ? 1 : 1 - Math.exp(-dt / (0.015 + s.smoothing * 0.22));
        state.x += (tx - state.x) * follow;
        state.y += (ty - state.y) * follow;
        const fade = reduce ? 1 : 1 - Math.exp(-dt / (target > state.presence ? 0.1 : 0.32));
        state.presence += (target - state.presence) * fade;
        if (Math.abs(target - state.presence) < 0.002) state.presence = target;
        const press = state.pressed && s.flare && !reduce ? 1 : 0;
        state.flare += (press - state.flare) * (1 - Math.exp(-dt / (press ? 0.05 : 0.28)));
        if (Math.abs(press - state.flare) < 0.002) state.flare = press;
        paint(s);
        const moving = Math.abs(tx - state.x) > 0.1 || Math.abs(ty - state.y) > 0.1;
        const settled = !moving && state.presence === target && state.flare === press;
        if (!settled || s.ambient && state.visible && !reduce) raf = requestAnimationFrame(tick);
      };
      const wake = () => {
        if (raf || !alive) return;
        last = performance.now();
        raf = requestAnimationFrame(tick);
      };
      wakeRef.current = wake;
      const onMove = event => {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        pointer.active = true;
        if (state.presence > 0 || settingsRef.current.proximity > 0 || root.contains(event.target)) wake();
      };
      const onOut = event => {
        if (event.relatedTarget) return;
        pointer.active = false;
        wake();
      };
      const onDown = event => {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        pointer.active = true;
        state.pressed = true;
        wake();
      };
      const onUp = event => {
        if (event.pointerType !== 'mouse') pointer.active = false;
        if (!state.pressed && event.pointerType === 'mouse') return;
        state.pressed = false;
        wake();
      };
      const onFocusIn = event => {
        if (!(event.target instanceof Element) || !event.target.matches(':focus-visible')) return;
        focus = event.target;
        wake();
      };
      const onFocusOut = event => {
        if (root.contains(event.relatedTarget)) return;
        focus = null;
        wake();
      };
      const onScroll = () => {
        if (pointer.active || state.presence > 0) wake();
      };
      const observer = new IntersectionObserver(entries => {
        state.visible = entries.some(entry => entry.isIntersecting);
        if (state.visible) wake();
      });
      observer.observe(root);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
      window.addEventListener('scroll', onScroll, {
        capture: true,
        passive: true
      });
      document.addEventListener('pointerout', onOut);
      root.addEventListener('pointerdown', onDown);
      root.addEventListener('focusin', onFocusIn);
      root.addEventListener('focusout', onFocusOut);
      wake();
      return () => {
        alive = false;
        cancelAnimationFrame(raf);
        observer.disconnect();
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        window.removeEventListener('scroll', onScroll, {
          capture: true
        });
        document.removeEventListener('pointerout', onOut);
        root.removeEventListener('pointerdown', onDown);
        root.removeEventListener('focusin', onFocusIn);
        root.removeEventListener('focusout', onFocusOut);
        wakeRef.current = null;
      };
    }, []);
    return React.createElement("div", {
      ref: rootRef,
      className: `spotlight-card${className ? ` ${className}` : ''}`,
      style: {
        '--spotlight-card-surface': palette.surface,
        '--spotlight-card-border': palette.border,
        '--spotlight-card-shadow': palette.shadow,
        ...style
      },
      ...rest
    }, React.createElement("span", {
      ref: lightRef,
      className: "spotlight-card__light",
      "aria-hidden": "true"
    }), React.createElement("span", {
      ref: grainRef,
      className: "spotlight-card__grain",
      style: {
        backgroundImage: NOISE
      },
      "aria-hidden": "true"
    }), children, React.createElement("span", {
      className: "spotlight-card__border",
      "aria-hidden": "true"
    }), React.createElement("span", {
      ref: edgeRef,
      className: "spotlight-card__edge",
      "aria-hidden": "true"
    }));
  };
  return SpotlightCard;
}();
const ThinkingLoader = function () {
  const DEFAULT_PHASES = ["Thinking", "Searching the web", "Reading sources", "Writing response"];
  const RAYS = Array.from({
    length: 8
  }, (_, i) => i);
  const took = s => {
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ${s % 60}s`;
    const h = Math.floor(m / 60);
    return h < 24 ? `${h}h ${String(m % 60).padStart(2, "0")}m` : `${Math.floor(h / 24)}d ${h % 24}h`;
  };
  function ThinkingLoader({
    phases: phasesProp = DEFAULT_PHASES,
    interval: intervalProp = 2200,
    phase,
    loop = false,
    done = false,
    doneLabel = s => `Thought for ${took(s)}`,
    size = "md",
    variant = "pill",
    className
  }) {
    const given = Array.isArray(phasesProp) ? phasesProp.map(p => String(p ?? "")) : [];
    const phases = given.length ? given : DEFAULT_PHASES.slice(0, 1);
    const interval = Number.isFinite(intervalProp) && intervalProp > 0 ? Math.max(intervalProp, 200) : 2200;
    const [step, setStep] = useState(0);
    const [started, setStarted] = useState(() => Date.now());
    const [seconds, setSeconds] = useState(null);
    const elapsed = seconds ?? Math.max(1, Math.round((Date.now() - started) / 1000));
    if (done && seconds === null) setSeconds(elapsed);
    if (!done && seconds !== null) {
      setSeconds(null);
      setStarted(Date.now());
      setStep(0);
    }
    useEffect(() => {
      if (done || phase !== undefined && Number.isFinite(phase) || phases.length < 2) return;
      const id = window.setInterval(() => {
        setStep(s => s + 1 < phases.length ? s + 1 : loop ? 0 : s);
      }, interval);
      return () => window.clearInterval(id);
    }, [done, phase, phases.length, interval, loop]);
    const wanted = phase !== undefined && Number.isFinite(phase) ? Math.floor(phase) : step;
    const index = Math.min(Math.max(wanted, 0), Math.max(phases.length - 1, 0));
    const label = String((done ? typeof doneLabel === "function" ? doneLabel(elapsed) : doneLabel : phases[index]) ?? "");
    const [shown, setShown] = useState({
      key: 0,
      text: label
    });
    const [leaving, setLeaving] = useState(null);
    if (label !== shown.text) {
      setLeaving(shown);
      setShown({
        key: shown.key + 1,
        text: label
      });
    }
    const root = useRef(null);
    const box = useRef(null);
    const current = useRef(null);
    const measured = useRef(false);
    const doneAtMount = useRef(done);
    const still = doneAtMount.current && done && shown.key === 0;
    const fit = useRef(() => {});
    fit.current = () => {
      const r = root.current;
      const b = box.current;
      const c = current.current;
      if (!r || !b || !c) return;
      const full = c.scrollWidth + 1;
      const parent = r.parentElement;
      const was = {
        width: b.style.width,
        transition: b.style.transition
      };
      b.style.transition = "none";
      b.style.width = `${full}px`;
      const pad = parent ? getComputedStyle(parent) : null;
      const inner = parent && pad ? parent.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight) : 0;
      const room = parent ? Math.floor(inner - (r.offsetWidth - b.offsetWidth)) : full;
      b.style.width = was.width;
      b.getBoundingClientRect();
      b.style.transition = was.transition;
      const cut = room > 0 && full > room;
      r.toggleAttribute("data-cut", cut);
      b.style.width = `${cut ? room : full}px`;
    };
    useLayoutEffect(() => {
      const b = box.current;
      if (!b || still) return;
      if (!measured.current) b.style.transition = "none";
      fit.current();
      if (!measured.current) {
        b.getBoundingClientRect();
        b.style.transition = "";
        measured.current = true;
      }
    }, [shown.key, still]);
    useEffect(() => {
      const parent = root.current?.parentElement;
      if (still || !parent || typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver(() => fit.current());
      ro.observe(parent);
      return () => ro.disconnect();
    }, [still]);
    return React.createElement("span", {
      ref: root,
      className: ["ui-tl", className].filter(Boolean).join(" "),
      "data-size": size,
      "data-variant": variant,
      "data-done": done || undefined,
      "data-still": still || undefined,
      role: "status",
      "aria-live": "polite"
    }, React.createElement("style", {
      href: "ui-thinking-loader",
      precedence: "default"
    }, css), React.createElement("span", {
      className: "ui-tl__icon",
      "aria-hidden": "true"
    }, React.createElement("svg", {
      className: "ui-tl__spinner",
      viewBox: "0 0 16 16"
    }, RAYS.map(i => React.createElement("line", {
      key: i,
      x1: "8",
      y1: "1.75",
      x2: "8",
      y2: "4.75",
      transform: `rotate(${i * 45} 8 8)`,
      style: {
        animationDelay: `${(i - 8) * 100}ms`
      }
    }))), React.createElement("svg", {
      className: "ui-tl__check",
      viewBox: "0 0 16 16"
    }, React.createElement("path", {
      d: "M3.5 8.4 6.6 11.3 12.5 4.9",
      pathLength: 1
    }))), React.createElement("span", {
      ref: box,
      className: "ui-tl__text"
    }, leaving && React.createElement("span", {
      key: leaving.key,
      className: "ui-tl__label ui-tl__label--out",
      "aria-hidden": "true",
      dir: "auto",
      onAnimationEnd: () => setLeaving(null)
    }, leaving.text), React.createElement("span", {
      key: shown.key,
      ref: current,
      className: ["ui-tl__label", shown.key > 0 && "ui-tl__label--in", !done && "ui-tl__shine"].filter(Boolean).join(" "),
      "data-text": shown.text,
      title: shown.text,
      dir: "auto"
    }, shown.text)));
  }
  const css = `
.ui-tl {
  --ui-tl-ink: var(--aui-ink, #171717);
  --ui-tl-text: var(--aui-muted, #6b6b6b);
  --ui-tl-ray: #171717;
  --ui-tl-bg: var(--aui-surface, #ffffff);
  --ui-tl-line: var(--aui-border, #e7e7e7);
  --ui-tl-shine: rgba(255, 255, 255, 0.82);
  --ui-tl-done: #171717;
  --ui-tl-ease: var(--aui-ease, cubic-bezier(0.22, 1, 0.36, 1));
  --ui-tl-h: 34px;
  --ui-tl-font: 14px;
  --ui-tl-icon: 15px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  box-sizing: border-box;
  height: var(--ui-tl-h);
  padding: 0 15px 0 12px;
  border-radius: 999px;
  background: var(--ui-tl-bg);
  box-shadow: var(--aui-shadow-card, inset 0 0 0 1px var(--ui-tl-line), 0 1px 2px rgba(0, 0, 0, 0.04));
  color: var(--ui-tl-text);
  font-family: var(--aui-font, "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
  font-size: var(--ui-tl-font);
  font-weight: 450;
  line-height: 1;
  letter-spacing: -0.006em;
  max-width: 100%;
  vertical-align: middle;
  -webkit-font-smoothing: antialiased;
}
.ui-tl[data-size="sm"] {
  --ui-tl-h: 28px;
  --ui-tl-font: 13px;
  --ui-tl-icon: 13px;
  gap: 7px;
  padding: 0 12px 0 10px;
}
.ui-tl[data-variant="plain"] {
  padding: 0;
  background: none;
  box-shadow: none;
}

/* Spinner and check share one square and swap with a little scale */
.ui-tl__icon {
  position: relative;
  flex: none;
  width: var(--ui-tl-icon);
  height: var(--ui-tl-icon);
}
.ui-tl__icon svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  transition: opacity 240ms ease, transform 420ms var(--ui-tl-ease);
}
.ui-tl__spinner line {
  stroke: var(--ui-tl-ray);
  stroke-width: 1.6;
  stroke-linecap: round;
  opacity: 0.18;
  animation: ui-tl-ray 800ms linear infinite;
}
.ui-tl__check {
  opacity: 0;
  transform: scale(0.6);
  fill: none;
  stroke: var(--ui-tl-done);
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.ui-tl__check path {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
}
.ui-tl[data-done] .ui-tl__spinner {
  opacity: 0;
  transform: scale(0.6) rotate(-45deg);
}
.ui-tl[data-done] .ui-tl__check {
  opacity: 1;
  transform: none;
}
.ui-tl[data-done] .ui-tl__check path {
  animation: ui-tl-draw 360ms var(--ui-tl-ease) 120ms forwards;
}

/* The text box glides to the width of the incoming label; labels roll through it */
/* min-width 0: in a narrow container the box gives way and the label ends in "…" */
.ui-tl__text {
  position: relative;
  display: block;
  min-width: 0;
  height: 1.3em;
  overflow: hidden;
  transition: width 460ms var(--ui-tl-ease);
}
.ui-tl__label {
  position: absolute;
  top: 0;
  left: 0;
  line-height: 1.3em;
  white-space: nowrap;
}
/* Finished from the start: the label sits in the flow and CSS cuts it with "…" – no measuring */
.ui-tl[data-still] .ui-tl__text {
  width: auto;
  transition: none;
}
.ui-tl[data-still] .ui-tl__label {
  position: static;
  display: block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ui-tl[data-cut] .ui-tl__label {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ui-tl[data-done] .ui-tl__label {
  color: var(--ui-tl-ink);
}
.ui-tl__label--in {
  animation: ui-tl-in 460ms var(--ui-tl-ease) both;
}
.ui-tl__label--out {
  animation: ui-tl-out 320ms var(--ui-tl-ease) both;
}

/* A soft light sweeping over the label while it works */
.ui-tl__shine::after {
  content: attr(data-text);
  content: attr(data-text) / "";
  position: absolute;
  inset: 0;
  white-space: nowrap;
  color: transparent;
  background: linear-gradient(90deg, transparent 38%, var(--ui-tl-shine) 50%, transparent 62%) 100% 0 / 300% 100% no-repeat;
  -webkit-background-clip: text;
  background-clip: text;
  animation: ui-tl-sweep 1.8s linear infinite;
  pointer-events: none;
}

@keyframes ui-tl-ray {
  0% { opacity: 1; }
  100% { opacity: 0.18; }
}
@keyframes ui-tl-in {
  from { opacity: 0; transform: translateY(70%); filter: blur(3px); }
  to { opacity: 1; transform: none; filter: none; }
}
@keyframes ui-tl-out {
  from { opacity: 1; transform: none; filter: none; }
  to { opacity: 0; transform: translateY(-70%); filter: blur(3px); }
}
@keyframes ui-tl-draw {
  to { stroke-dashoffset: 0; }
}
@keyframes ui-tl-sweep {
  from { background-position: 100% 0; }
  to { background-position: 0% 0; }
}

@media (prefers-reduced-motion: reduce) {
  .ui-tl *,
  .ui-tl *::after {
    animation-duration: 1ms !important;
    animation-delay: 0ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 1ms !important;
  }
  .ui-tl__spinner line { opacity: 0.6; }
  .ui-tl__shine::after { display: none; }
  .ui-tl__check path { stroke-dashoffset: 0; }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .ui-tl {
  --ui-tl-ink: var(--aui-ink, #ededed);
  --ui-tl-text: var(--aui-muted, #8f8f8f);
  --ui-tl-ray: #ededed;
  --ui-tl-bg: var(--aui-surface, #161618);
  --ui-tl-line: var(--aui-border, rgba(255, 255, 255, 0.1));
  --ui-tl-shine: rgba(255, 255, 255, 0.95);
  --ui-tl-done: #ededed;
}
`;
  return ThinkingLoader;
}();
async function demoMotion(el) {
  const {
    animate,
    stagger
  } = await import("https://esm.sh/motion@15.1.0");
  const BARS = [38, 64, 30, 88, 52, 72, 44];
  function Card() {
    const barsRef = useRef(null);
    const cardRef = useRef(null);
    const play = useCallback(() => {
      const bars = barsRef.current ? Array.from(barsRef.current.children) : [];
      if (bars.length) {
        animate(bars, {
          scaleY: [0.15, 1],
          opacity: [0.25, 1]
        }, {
          delay: stagger(0.07),
          duration: 0.6,
          ease: [0.22, 1, 0.36, 1]
        });
      }
      if (cardRef.current) {
        animate(cardRef.current, {
          y: [0, -12, 0],
          scale: [1, 1.015, 1]
        }, {
          type: "spring",
          stiffness: 320,
          damping: 15
        });
      }
    }, []);
    useEffect(() => {
      play();
    }, [play]);
    return React.createElement("div", {
      className: "lab-motion"
    }, React.createElement("div", {
      className: "lab-card",
      ref: cardRef,
      role: "button",
      tabIndex: 0,
      onClick: play,
      onKeyDown: e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          play();
        }
      }
    }, React.createElement("div", {
      className: "lab-card-top"
    }, React.createElement("span", {
      className: "lab-code",
      dir: "ltr"
    }, "RT-401"), React.createElement("span", {
      className: "lab-chip"
    }, "قادمة · Upcoming")), React.createElement("b", {
      className: "lab-card-title"
    }, "فيلا · ٢٤٠ م · الشيخ زايد"), React.createElement("div", {
      className: "lab-bars",
      ref: barsRef,
      "aria-hidden": "true"
    }, BARS.map((h, i) => React.createElement("i", {
      key: i,
      style: {
        height: h + "%"
      }
    })))), React.createElement("button", {
      className: "lab-btn",
      onClick: play
    }, "شغّل تاني · Replay"));
  }
  createRoot(el).render(React.createElement(Card, null));
}
async function demoNumberFlow(el) {
  const mod = await import("https://esm.sh/@number-flow/react@0.6.2?deps=react@19.2.0,react-dom@19.2.0");
  const NumberFlow = mod.default || mod.NumberFlow;
  const PRICES = [2750000, 3400000, 1980000];
  function Price() {
    const [i, setI] = useState(0);
    return React.createElement("div", {
      className: "lab-nf"
    }, React.createElement("span", {
      className: "lab-cap"
    }, "السعر المطلوب · Asking price"), React.createElement("span", {
      className: "lab-big",
      dir: "ltr"
    }, React.createElement(NumberFlow, {
      value: PRICES[i],
      format: {
        style: "decimal",
        maximumFractionDigits: 0
      },
      locales: "en-US"
    }), React.createElement("span", {
      className: "lab-cur"
    }, " ج.م")), React.createElement("button", {
      className: "lab-btn",
      onClick: () => setI(n => (n + 1) % PRICES.length)
    }, "بدّل السعر · Next price"));
  }
  createRoot(el).render(React.createElement(Price, null));
}
async function demoBezier(el) {
  const mod = await import("https://esm.sh/bezier-easing@3.2.0");
  const BezierEasing = mod.default || mod.BezierEasing;
  const CURVES = [{
    label: "ناعم · Ease out",
    v: [0.22, 1, 0.36, 1]
  }, {
    label: "رجوع · Back",
    v: [0.34, 1.56, 0.64, 1]
  }, {
    label: "حاد · Sharp",
    v: [0.68, -0.55, 0.27, 1.55]
  }];
  function Bez() {
    const [idx, setIdx] = useState(0);
    const dotRef = useRef(null);
    const trackRef = useRef(null);
    const rafRef = useRef(0);
    const run = useCallback(() => {
      const ease = BezierEasing(CURVES[idx].v[0], CURVES[idx].v[1], CURVES[idx].v[2], CURVES[idx].v[3]);
      const track = trackRef.current;
      const dot = dotRef.current;
      if (!track || !dot) return;
      const max = Math.max(0, track.clientWidth - dot.clientWidth);
      const t0 = performance.now();
      const dur = 900;
      cancelAnimationFrame(rafRef.current);
      const step = now => {
        const t = Math.min(1, (now - t0) / dur);
        dot.style.transform = "translate3d(" + (ease(t) * max).toFixed(2) + "px,0,0)";
        if (t < 1) rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
    }, [idx]);
    useEffect(() => {
      run();
      return () => cancelAnimationFrame(rafRef.current);
    }, [run]);
    const ease = BezierEasing(CURVES[idx].v[0], CURVES[idx].v[1], CURVES[idx].v[2], CURVES[idx].v[3]);
    let d = "M 0 100";
    for (let i = 1; i <= 48; i++) {
      const t = i / 48;
      d += " L " + (t * 100).toFixed(1) + " " + (100 - ease(t) * 100).toFixed(1);
    }
    return React.createElement("div", {
      className: "lab-bez"
    }, React.createElement("div", {
      className: "lab-chips"
    }, CURVES.map((c, i) => React.createElement("button", {
      key: c.label,
      className: "lab-chip-btn" + (i === idx ? " is-on" : ""),
      onClick: () => setIdx(i)
    }, c.label))), React.createElement("div", {
      className: "lab-track",
      ref: trackRef,
      dir: "ltr",
      "aria-hidden": "true"
    }, React.createElement("span", {
      className: "lab-dot",
      ref: dotRef
    })), React.createElement("div", {
      className: "lab-bez-foot"
    }, React.createElement("svg", {
      className: "lab-curve",
      viewBox: "0 0 100 100",
      "aria-hidden": "true"
    }, React.createElement("path", {
      d: d,
      fill: "none",
      stroke: "#FAC345",
      strokeWidth: "2.4",
      vectorEffect: "non-scaling-stroke"
    })), React.createElement("code", {
      className: "lab-eq",
      dir: "ltr"
    }, "cubic-bezier(", CURVES[idx].v.join(", "), ")"), React.createElement("button", {
      className: "lab-btn",
      onClick: run
    }, "شغّل · Play")));
  }
  createRoot(el).render(React.createElement(Bez, null));
}
async function demoMagicUi(el) {
  const VALUES = [2750000, 3400000, 1980000];
  function Stat() {
    const [n, setN] = useState(0);
    return React.createElement("div", {
      className: "lab-magic"
    }, React.createElement(BlurFade, {
      inView: true,
      delay: 0.05,
      duration: 0.5,
      blur: "8px",
      offset: 10
    }, React.createElement("div", {
      className: "lab-stat"
    }, React.createElement("span", {
      className: "lab-cap"
    }, "إجمالي المطلوب · Total asked"), React.createElement("span", {
      className: "lab-big",
      dir: "ltr",
      key: n
    }, React.createElement(NumberTicker, {
      value: VALUES[n]
    }), " ", React.createElement("span", {
      className: "lab-cur"
    }, "ج.م")))), React.createElement("button", {
      className: "lab-btn",
      onClick: () => setN(i => (i + 1) % VALUES.length)
    }, "حدّث الرقم · Update"));
  }
  createRoot(el).render(React.createElement(Stat, null));
}
async function demoReactBits(el) {
  function Spot() {
    return React.createElement("div", {
      className: "lab-spot-wrap"
    }, React.createElement(SpotlightCard, {
      className: "lab-spot",
      spotlightColor: "#FAC345",
      intensity: 0.22,
      spotlightSize: 240,
      shape: "circle",
      ambient: true,
      theme: "dark",
      style: {
        "--spotlight-card-surface": "#021C3F",
        "--spotlight-card-border": "rgba(250,195,69,.20)",
        "--spotlight-card-shadow": "0 18px 40px -24px rgba(0,0,0,.85)",
        padding: "16px",
        borderRadius: "20px"
      }
    }, React.createElement("div", {
      className: "lab-card-top"
    }, React.createElement("span", {
      className: "lab-code",
      dir: "ltr"
    }, "RT-403"), React.createElement("span", {
      className: "lab-chip"
    }, "تمت · Done")), React.createElement("b", {
      className: "lab-card-title"
    }, "شقة · ١٤٠ م · الشيخ زايد"), React.createElement("p", {
      className: "lab-hint"
    }, "حرّك صباعك على الكارت · Drag on the card")));
  }
  createRoot(el).render(React.createElement(Spot, null));
}
async function demoAnimateUi(el) {
  const R = await import("https://esm.sh/@animate-ui/react@2.5.2/primitives/buttons/ripple?deps=react@19.2.0,react-dom@19.2.0");
  const Btn = R.RippleButton;
  const Ripples = R.RippleButtonRipples;
  function Tap() {
    const [n, setN] = useState(0);
    return React.createElement("div", {
      className: "lab-ripple-wrap"
    }, React.createElement(Btn, {
      className: "lab-gold-btn",
      onClick: () => setN(v => v + 1)
    }, Ripples ? React.createElement(Ripples, {
      color: "#0A1A33",
      scale: 2.2
    }) : null, React.createElement("span", {
      className: "lab-gold-btn-label"
    }, "أضف وحدة · Add unit")), React.createElement("span", {
      className: "lab-hint"
    }, "ضغطات · Taps: ", React.createElement("b", {
      dir: "ltr"
    }, n)));
  }
  createRoot(el).render(React.createElement(Tap, null));
}
async function demoLiquidGlass(el) {
  const mod = await import("https://esm.sh/liquid-glass-react@1.1.1?deps=react@19.2.0,react-dom@19.2.0");
  const LiquidGlass = mod.default || mod.LiquidGlass;
  function Glass() {
    useEffect(() => {
      const nudge = () => window.dispatchEvent(new Event("resize"));
      const t = setTimeout(nudge, 300);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(nudge);
      return () => clearTimeout(t);
    }, []);
    return React.createElement("div", {
      className: "lab-glass"
    }, React.createElement("div", {
      className: "lab-glass-frame",
      dir: "ltr"
    }, React.createElement("div", {
      className: "lab-glass-bg",
      "aria-hidden": "true"
    }), React.createElement(LiquidGlass, {
      displacementScale: 72,
      blurAmount: 0.14,
      saturation: 1.5,
      aberrationIntensity: 1.8,
      elasticity: 0.28,
      cornerRadius: 22,
      mode: "standard",
      padding: "10px 14px",
      style: {
        width: "100%"
      }
    }, React.createElement("div", {
      className: "lab-glass-nav",
      dir: "rtl"
    }, React.createElement("span", {
      className: "is-on"
    }, "المعاينات · Viewings")))));
  }
  createRoot(el).render(React.createElement(Glass, null));
}
async function demoDndKit(el) {
  const core = await import("https://esm.sh/@dnd-kit/core@6.3.1?deps=react@19.2.0,react-dom@19.2.0");
  const sortable = await import("https://esm.sh/@dnd-kit/sortable@10.0.0?deps=react@19.2.0,react-dom@19.2.0,@dnd-kit/core@6.3.1");
  const utils = await import("https://esm.sh/@dnd-kit/utilities@3.2.2?deps=react@19.2.0");
  const CSS = utils.CSS;
  function Row(props) {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging
    } = sortable.useSortable({
      id: props.id
    });
    return React.createElement("li", {
      ref: setNodeRef,
      style: {
        transform: CSS.Transform.toString(transform),
        transition
      },
      className: "lab-sort-row" + (isDragging ? " is-drag" : "")
    }, React.createElement("span", {
      className: "lab-drag",
      ...attributes,
      ...listeners,
      role: "button",
      tabIndex: 0,
      "aria-label": "اسحب · Drag"
    }, "⠿"), React.createElement("span", {
      className: "lab-code",
      dir: "ltr"
    }, props.id), React.createElement("span", {
      className: "lab-deal"
    }, props.deal));
  }
  function List() {
    const [items, setItems] = useState([{
      id: "RT-401",
      deal: "بيع · Sale"
    }, {
      id: "RT-402",
      deal: "إيجار · Rent"
    }, {
      id: "RT-403",
      deal: "بيع · Sale"
    }]);
    const sensors = core.useSensors(core.useSensor(core.PointerSensor, {
      activationConstraint: {
        distance: 5
      }
    }), core.useSensor(core.KeyboardSensor, {
      coordinateGetter: sortable.sortableKeyboardCoordinates
    }));
    function onDragEnd(e) {
      const {
        active,
        over
      } = e;
      if (!over || active.id === over.id) return;
      setItems(list => {
        const from = list.findIndex(x => x.id === active.id);
        const to = list.findIndex(x => x.id === over.id);
        return sortable.arrayMove(list, from, to);
      });
    }
    return React.createElement("div", {
      className: "lab-dnd"
    }, React.createElement(core.DndContext, {
      sensors: sensors,
      collisionDetection: core.closestCenter,
      onDragEnd: onDragEnd
    }, React.createElement(sortable.SortableContext, {
      items: items.map(i => i.id),
      strategy: sortable.verticalListSortingStrategy
    }, React.createElement("ul", {
      className: "lab-sort-list"
    }, items.map(it => React.createElement(Row, {
      key: it.id,
      id: it.id,
      deal: it.deal
    }))))), React.createElement("span", {
      className: "lab-hint"
    }, "الترتيب دلوقتي · Order: ", React.createElement("b", {
      dir: "ltr"
    }, items.map(i => i.id).join(" → "))));
  }
  createRoot(el).render(React.createElement(List, null));
}
async function demoAffectUi(el) {
  function Loader() {
    const [done, setDone] = useState(false);
    return React.createElement("div", {
      className: "lab-aff"
    }, React.createElement(ThinkingLoader, {
      phases: ["بيدور في الوحدات", "بيقرا المعاينات", "بيجهز الرد"],
      interval: 2000,
      loop: true,
      done: done,
      doneLabel: s => "خلص في " + s + " ثانية"
    }), React.createElement("button", {
      className: "lab-btn",
      onClick: () => setDone(d => !d)
    }, done ? "شغّله تاني · Restart" : "خلّصه · Finish"));
  }
  createRoot(el).render(React.createElement(Loader, null));
}
const DEMOS = {
  motion: demoMotion,
  numberflow: demoNumberFlow,
  bezier: demoBezier,
  magicui: demoMagicUi,
  reactbits: demoReactBits,
  animateui: demoAnimateUi,
  liquidglass: demoLiquidGlass,
  dndkit: demoDndKit,
  affectui: demoAffectUi
};
(async function boot() {
  const nodes = Array.from(document.querySelectorAll("[data-demo]"));
  for (const node of nodes) {
    const name = node.getAttribute("data-demo");
    const fn = DEMOS[name];
    if (!fn) {
      node.setAttribute("data-state", "missing");
      continue;
    }
    try {
      await fn(node);
      node.setAttribute("data-state", "live");
    } catch (err) {
      node.setAttribute("data-state", "error");
      node.setAttribute("data-error", String(err && err.message || err));
      console.error("[lab]", name, err);
    }
  }
  document.documentElement.setAttribute("data-lab", "ready");
})();
