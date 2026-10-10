import { useState, useEffect } from "react";

// ── Scroll-triggered at 20%
let _scrollReady = false;
let _callbacks = [];
let _listenerAttached = false;

function onScrollReady(cb) {
  if (_scrollReady) {
    cb();
    return;
  }
  _callbacks.push(cb);
  if (_listenerAttached || typeof window === "undefined") return;
  _listenerAttached = true;

  function check() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max <= 0 ? 1 : window.scrollY / max;
    if (pct >= 0.2) {
      _scrollReady = true;
      window.removeEventListener("scroll", check);
      const fns = _callbacks.splice(0);
      fns.forEach((fn) => fn());
    }
  }

  check(); // fire immediately if page already scrolled past 20%
  window.addEventListener("scroll", check, { passive: true });
}

// ── Singleton fetch
let _promise = null;
let _data = null;

function fetchData() {
  if (_data) return Promise.resolve(_data);
  if (!_promise) {
    _promise = fetch("/api/visitors")
      .then((r) => r.json())
      .then((d) => {
        // Support both new { total, unique } and old { count } API shapes.
        // No fake fallback numbers: unknown stays null and the UI hides itself.
        _data = {
          total: typeof d.total === "number" ? d.total : null,
          unique: typeof d.unique === "number" ? d.unique : typeof d.count === "number" ? d.count : null,
        };
        return _data;
      })
      .catch(() => {
        _data = { total: null, unique: null };
        return _data;
      });
  }
  return _promise;
}

// ── Count-up animation
function useCountUp(target, duration = 1400) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!target) return;
    const start = performance.now();
    function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * ease));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, [target, duration]);
  return val;
}

/* ── Contact variant
   Social proof next to the "reach me" CTA: "you're one of N visitors"
*/
export function VisitorCounterContact() {
  const [data, setData] = useState(null);
  const uniqueAnim = useCountUp(data?.unique ?? 0);

  useEffect(() => {
    onScrollReady(() => fetchData().then(setData));
  }, []);

  if (!data?.unique) return null;

  return (
    <p className="mt-3 font-mono text-xs text-zinc-600" role="status" aria-label={`You're one of ${data.unique.toLocaleString()} visitors`}>
      // you're one of <span className="text-amber-500 tabular-nums">{uniqueAnim.toLocaleString()}</span> visitors so far
    </p>
  );
}

/* ── Footer variant 
   Compact dual stat: N visits · M unique
*/
export function VisitorCounterFooter() {
  const [data, setData] = useState(null);

  useEffect(() => {
    onScrollReady(() => fetchData().then(setData));
  }, []);

  if (data?.total == null || data?.unique == null) return null;

  return (
    <span className="font-mono text-[11px] text-amber-600/50 dark:text-amber-500/50">
      // {data.total.toLocaleString()}_visits · {data.unique.toLocaleString()}_unique
    </span>
  );
}
