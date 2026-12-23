import { useCallback, useEffect, useRef, useState } from 'react';
import '../styles/drawingpad.css';

const COLORS = [
  { name: 'black', value: '#000000' },
  { name: 'blue', value: '#5bb5dd' },
  { name: 'yellow', value: '#f3dc6a' },
  { name: 'green', value: '#4cae66' },
  { name: 'pink', value: '#f2c4e4' },
];

const SIZES = {
  pen: [2, 4, 7],
  highlighter: [12, 20, 28],
  shape: [2, 4, 7],
};
const SIZE_DOTS = [5, 8, 11];

const ICONS = {
  pen: (
    <path d="M4 20l1-4L16 5l3 3L8 19l-4 1zM14 7l3 3" />
  ),
  highlighter: (
    <>
      <path d="M15 4l5 5-7 7-5-5 7-7z" />
      <path d="M8 11l-2 5 2 2 5-2" />
      <path d="M6 18l-2 2h4" />
    </>
  ),
  shape: (
    <>
      <circle cx="9" cy="9" r="5" />
      <rect x="11" y="11" width="9" height="9" rx="1" />
    </>
  ),
  eraser: (
    <>
      <path d="M16 3l5 5-11 11H6l-3-3L16 3z" />
      <path d="M9 10l5 5" />
      <path d="M11 21h10" />
    </>
  ),
  undo: (
    <>
      <path d="M9 14L4 9l5-5" />
      <path d="M4 9h11a5 5 0 010 10h-3" />
    </>
  ),
  clear: (
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
  ),
};

const TOOLS = [
  { id: 'pen', label: 'Pen' },
  { id: 'highlighter', label: 'Highlighter' },
  { id: 'shape', label: 'Shape (draw a line, circle or box and it snaps)' },
  { id: 'eraser', label: 'Eraser' },
];

function Icon({ name }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

function drawStroke(ctx, s) {
  const pts = s.points;
  ctx.save();
  ctx.strokeStyle = s.color;
  ctx.fillStyle = s.color;
  ctx.lineWidth = s.size;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (s.tool === 'highlighter') {
    ctx.globalAlpha = 0.4;
    ctx.globalCompositeOperation = 'multiply';
  }

  if (pts.length === 1) {
    ctx.beginPath();
    ctx.arc(pts[0].x, pts[0].y, s.size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  if (s.snapped) {
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  } else {
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2;
      const my = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
  }
  ctx.stroke();
  ctx.restore();
}

const wobble = (points) => {
  const t = (Math.floor(performance.now() / 200) % 3) * 2.1;
  return points.map(({ x, y }) => ({ x: x + Math.sin(y / 9 + t) * 1.2, y: y + Math.sin(x / 9 + t) * 1.2 }));
};

function snapShape(pts) {
  if (pts.length < 6) return null;

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  let length = 0;
  pts.forEach((p, i) => {
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
    if (i > 0) length += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y);
  });
  const w = maxX - minX;
  const h = maxY - minY;
  const diag = Math.hypot(w, h);
  if (diag < 20) return null;

  const first = pts[0];
  const last = pts[pts.length - 1];
  const gap = Math.hypot(last.x - first.x, last.y - first.y);

  if (gap / length > 0.92) return [first, last];

  if (gap > diag * 0.25) return null;

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const rx = Math.max(w / 2, 1);
  const ry = Math.max(h / 2, 1);
  let ellipseErr = 0;
  let rectErr = 0;
  pts.forEach((p) => {
    const nx = (p.x - cx) / rx;
    const ny = (p.y - cy) / ry;
    ellipseErr += Math.abs(Math.hypot(nx, ny) - 1);
    rectErr += Math.abs(Math.max(Math.abs(nx), Math.abs(ny)) - 1);
  });

  if (rectErr < ellipseErr) {
    return [
      { x: minX, y: minY },
      { x: maxX, y: minY },
      { x: maxX, y: maxY },
      { x: minX, y: maxY },
      { x: minX, y: minY },
    ];
  }

  const out = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    out.push({ x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) });
  }
  return out;
}

function distToSegment(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  let t = len2 ? ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

function strokeHit(s, p, radius) {
  const pts = s.points;
  if (pts.length === 1) return Math.hypot(p.x - pts[0].x, p.y - pts[0].y) <= radius;
  for (let i = 1; i < pts.length; i++) {
    if (distToSegment(p, pts[i - 1], pts[i]) <= radius) return true;
  }
  return false;
}


export default function DrawingPad() {
  const canvasRef = useRef(null);
  const strokesRef = useRef([]);
  const historyRef = useRef([]);
  const currentRef = useRef(null);
  const erasingRef = useRef(false);
  const eraseStartRef = useRef(null);
  const frameRef = useRef(0);

  const [tool, setTool] = useState('pen');
  const [colors, setColors] = useState({
    pen: COLORS[0].value,
    highlighter: COLORS[2].value,
    shape: COLORS[0].value,
  });
  const [sizes, setSizes] = useState({ pen: 1, highlighter: 1, shape: 1 });
  const [canUndo, setCanUndo] = useState(false);

  const redraw = useCallback(() => {
    frameRef.current = 0;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    strokesRef.current.forEach((s) => drawStroke(ctx, { ...s, points: wobble(s.points) }));
    if (currentRef.current) drawStroke(ctx, currentRef.current);
  }, []);

  const scheduleRedraw = useCallback(() => {
    if (!frameRef.current) frameRef.current = requestAnimationFrame(redraw);
  }, [redraw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
      redraw();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    };
  }, [redraw]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => strokesRef.current.length && scheduleRedraw(), 200);
    return () => clearInterval(id);
  }, [scheduleRedraw]);

  const commit = useCallback(
    (next) => {
      historyRef.current.push(strokesRef.current);
      strokesRef.current = next;
      setCanUndo(true);
      scheduleRedraw();
    },
    [scheduleRedraw]
  );

  const undo = useCallback(() => {
    if (!historyRef.current.length) return;
    strokesRef.current = historyRef.current.pop();
    setCanUndo(historyRef.current.length > 0);
    scheduleRedraw();
  }, [scheduleRedraw]);

  const clear = () => {
    if (strokesRef.current.length) commit([]);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.key.toLowerCase() !== 'z') return;
      if (e.target.closest && e.target.closest('input, textarea, [contenteditable="true"]')) return;
      e.preventDefault();
      undo();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo]);

  const pointFrom = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const eraseAt = (p) => {
    const kept = strokesRef.current.filter((s) => !strokeHit(s, p, 10 + s.size / 2));
    if (kept.length !== strokesRef.current.length) {
      strokesRef.current = kept;
      scheduleRedraw();
    }
  };

  const handleDown = (e) => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = pointFrom(e);

    if (tool === 'eraser') {
      eraseStartRef.current = strokesRef.current;
      erasingRef.current = true;
      eraseAt(p);
      return;
    }

    currentRef.current = {
      tool,
      color: colors[tool],
      size: SIZES[tool][sizes[tool]],
      points: [p],
    };
    scheduleRedraw();
  };

  const handleMove = (e) => {
    if (erasingRef.current) {
      eraseAt(pointFrom(e));
      return;
    }
    const s = currentRef.current;
    if (!s) return;
    const native = e.nativeEvent;
    const coalesced = native.getCoalescedEvents ? native.getCoalescedEvents() : [];
    (coalesced.length ? coalesced : [native]).forEach((ev) => s.points.push(pointFrom(ev)));
    scheduleRedraw();
  };

  const handleUp = () => {
    if (erasingRef.current) {
      erasingRef.current = false;
      if (strokesRef.current !== eraseStartRef.current) {
        historyRef.current.push(eraseStartRef.current);
        setCanUndo(true);
      }
      return;
    }
    const s = currentRef.current;
    if (!s) return;
    currentRef.current = null;
    if (s.tool === 'shape') {
      const snapped = snapShape(s.points);
      if (snapped) {
        s.points = snapped;
        s.snapped = true;
      }
    }
    commit([...strokesRef.current, s]);
  };

  const erasing = tool === 'eraser';

  return (
    <>
      <svg className="pad-filters" width="0" height="0" aria-hidden="true">
        <defs>
          {[1, 2, 3].map((seed) => (
            <filter id={`pad-boil-${seed}`} key={seed}>
              <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed={seed} />
              <feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          ))}
        </defs>
      </svg>

      <canvas
        ref={canvasRef}
        className={`pad-canvas${erasing ? ' is-erasing' : ''}`}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        aria-label="Drawing area"
      />

      <div className="pad-bar" role="toolbar" aria-label="Drawing tools" aria-orientation="vertical">
        <div className="pad-group">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              type="button"
              className="pad-btn"
              aria-label={t.label}
              title={t.label}
              aria-pressed={tool === t.id}
              onClick={() => setTool(t.id)}
            >
              <Icon name={t.id} />
            </button>
          ))}
        </div>

        <span className="pad-divider" />

        <div className="pad-group">
          {SIZE_DOTS.map((d, i) => (
            <button
              key={d}
              type="button"
              className="pad-btn"
              aria-label={['Thin', 'Medium', 'Thick'][i]}
              title={['Thin', 'Medium', 'Thick'][i]}
              aria-pressed={!erasing && sizes[tool] === i}
              disabled={erasing}
              onClick={() => setSizes((prev) => ({ ...prev, [tool]: i }))}
            >
              <span className="pad-dot" style={{ width: d, height: d }} />
            </button>
          ))}
        </div>

        <span className="pad-divider" />

        <div className="pad-group">
          {COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              className="pad-btn"
              aria-label={c.name}
              title={c.name}
              aria-pressed={!erasing && colors[tool] === c.value}
              disabled={erasing}
              onClick={() => setColors((prev) => ({ ...prev, [tool]: c.value }))}
            >
              <span className="pad-swatch" style={{ background: c.value }} />
            </button>
          ))}
        </div>

        <span className="pad-divider" />

        <div className="pad-group">
          <button type="button" className="pad-btn" aria-label="Undo" title="Undo (Ctrl/Cmd + Z)" disabled={!canUndo} onClick={undo}>
            <Icon name="undo" />
          </button>
          <button type="button" className="pad-btn" aria-label="Clear drawing" title="Clear drawing" onClick={clear}>
            <Icon name="clear" />
          </button>
        </div>
      </div>
    </>
  );
}