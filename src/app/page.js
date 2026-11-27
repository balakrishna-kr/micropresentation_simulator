"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SEQ_FRAMES } from "@/lib/seqFrames";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    let isDestroyed = false;

    // Add landing-page class to body for scroll locking
    document.documentElement.classList.add("landing-page");
    document.body.classList.add("landing-page");

    const START_URL = "/service";
    const $ = (s) => document.querySelector(s);
    const $$ = (s) => [...document.querySelectorAll(s)];

    const cv = $("#cv");
    if (!cv) return;
    const cx = cv.getContext("2d", { alpha: false });
    const mark = $("#mark");
    const gate = $("#gate");
    const toastEl = $("#toast");
    const navs = $$(".navp button");
    const copies = $$(".copy");
    const dots = $$("#rail button");
    const N = 3;
    const NF = 105;
    const FX = [0, 0.5, 0.72];
    const FY = [0.55, 0.5, 0.5];
    const RM = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    const D = [2800, 1700].map((d) => (RM ? d * 0.3 : d));

    let W,
      H,
      sw,
      sh,
      dw = 0,
      dh = 0,
      cw = 0,
      ch = 0,
      p = 0,
      tw = null,
      tgt = 0,
      shown = null,
      et,
      lock = 0,
      ready = false,
      started = false,
      dirty = true,
      lw = 0,
      gen = 0,
      lastI = -1,
      miss = 0,
      lastT = 0,
      stallMs = 0,
      stalls = 0,
      lastMark = "";
    let mouseX = 0,
      mouseY = 0,
      currMx = 0,
      currMy = 0;

    const S = SEQ_FRAMES;
    const cache = new Map();
    const pend = new Set();
    let animFrameId;
    let wantIntervalId;

    const idx = (q) => (q <= 1 ? 1 + 70 * q : 71 + 33 * (q - 1));
    const lerp3 = (a, q) => {
      const c = Math.min(N - 1, Math.max(0, q)),
        i = Math.min(Math.floor(c), N - 2),
        t = c - i;
      return a[i] * (1 - t) + a[i + 1] * t;
    };
    const blocked = () =>
      window.innerWidth < 900 ||
      (window.matchMedia("(pointer:coarse)").matches &&
        !window.matchMedia("(any-pointer:fine)").matches);

    const blob = (s) => {
      const b = atob(s),
        u = new Uint8Array(b.length);
      for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
      return new Blob([u], { type: "image/webp" });
    };

    const cib = (b, o) => {
      try {
        return createImageBitmap(b, o);
      } catch (e) {
        return Promise.reject(e);
      }
    };

    const mk = (s, w, h) => {
      if (!s) return Promise.resolve(null);
      const b = blob(s);
      return cib(b).catch(
        () =>
          new Promise((r) => {
            const i = new Image();
            i.onload = () => r(i);
            i.onerror = () => r(null);
            i.src = "data:image/webp;base64," + s;
          })
      );
    };

    const drop = () => {
      for (const v of cache.values()) v && v.close && v.close();
      cache.clear();
      pend.clear();
    };

    function need(k) {
      if (isDestroyed || !dw || cache.has(k) || pend.has(k) || pend.size >= 4 || !S[k]) return;
      pend.add(k);
      const g = gen;
      mk(S[k], dw, dh)
        .then((b) => {
          pend.delete(k);
          if (isDestroyed || g !== gen || !b) {
            b && b.close && b.close();
            return;
          }
          cache.set(k, b);
          dirty = true;
          want();
        })
        .catch(() => {
          pend.delete(k);
        });
    }

    function want() {
      if (isDestroyed || !dw || !S || S.length === 0) return;
      const i = Math.round(idx(p)),
        dir = tw ? (tw.p1 > tw.p0 ? 1 : -1) : 0;
      let a = 14,
        b = 14;
      if (dir) {
        a = dir > 0 ? 3 : 26;
        b = dir > 0 ? 26 : 3;
      }
      const keep = new Set();
      for (let k = i - a; k <= i + b; k++) if (k >= 0 && k < NF) keep.add(k);
      if (tw) {
        const e = Math.round(idx(tw.p1));
        for (let k = e - 5; k <= e + 2; k++) if (k >= 0 && k < NF) keep.add(k);
      }
      for (const [k, v] of cache)
        if (!keep.has(k)) {
          v && v.close && v.close();
          cache.delete(k);
        }
      const rank = (k) => {
        const d = (k - i) * (dir || 1);
        return dir ? (d >= 0 ? d : 50 - d) : Math.abs(k - i);
      };
      [...keep].sort((x, y) => rank(x) - rank(y)).forEach(need);
    }

    const fr = (i) => {
      for (let k = 0; k < 14; k++) {
        const f = cache.get(i - k) || cache.get(i + k);
        if (f) return f;
      }
      return null;
    };

    function draw() {
      if (isDestroyed) return;
      const i = idx(p),
        i0 = Math.min(NF - 1, Math.max(0, Math.floor(i))),
        a = i - i0,
        e = cache.get(i0),
        f0 = e || fr(i0);
      if (!f0) return;
      if (!e) miss++;
      const fx = lerp3(FX, p),
        fy = lerp3(FY, p),
        ca = cw / ch,
        fa = 16 / 9,
        vw = Math.min(1, ca / fa),
        vh = Math.min(1, fa / ca);
      const g = (m) =>
        cx.drawImage(
          m,
          (1 - vw) * fx * m.width,
          (1 - vh) * fy * m.height,
          vw * m.width,
          vh * m.height,
          0,
          0,
          cw,
          ch
        );
      cx.globalAlpha = 1;
      g(f0);
      const f1 = e && a > 0.02 && cache.get(i0 + 1);
      if (f1) {
        cx.globalAlpha = a;
        g(f1);
        cx.globalAlpha = 1;
      }
      const mx = -(sw - W) * fx + 0.906 * sw,
        my = -(sh - H) * fy + 0.832 * sh,
        key = mx.toFixed(0) + "," + my.toFixed(0);
      if (key !== lastMark && mark) {
        lastMark = key;
        mark.style.transform =
          "translate(" +
          mx.toFixed(1) +
          "px," +
          my.toFixed(1) +
          "px) translate(-50%,-50%)";
        mark.style.opacity =
          mx > 14 && mx < W - 14 && my > 14 && my < H - 14 ? 1 : 0;
      }
    }

    function layout() {
      W = window.innerWidth;
      H = window.innerHeight;
      sw = Math.max(W, (H * 16) / 9);
      sh = (sw * 9) / 16;
      const st = document.documentElement.style;
      st.setProperty("--u", Math.min(W, (H * 16) / 9) / 100 + "px");
      st.setProperty("--sw", sw + "px");
      st.setProperty("--sh", sh + "px");
      copies.forEach((c, i) => {
        c.style.setProperty("--ox", -(sw - W) * FX[i] + "px");
        c.style.setProperty("--oy", -(sh - H) * FY[i] + "px");
      });
      document.body.classList.toggle("short", H < 620);
      const r = Math.min(window.devicePixelRatio || 1, 2),
        nw = Math.min(1920, Math.round(sw * r));
      cw = Math.round((W + 48) * r);
      ch = Math.round((H + 32) * r);
      if (!dw || Math.abs(nw - dw) / dw > 0.12) {
        drop();
        gen++;
        dw = nw;
        dh = Math.round((nw * 9) / 16);
      }
      if (cv.width !== cw || cv.height !== ch) {
        cv.width = cw;
        cv.height = ch;
      }
      dirty = true;
      lastI = -1;
      lastMark = "";
    }

    // Text splitting
    $$("[data-split]").forEach((h) => {
      const tx = h.textContent.trim(),
        c = h.dataset.split === "c";
      let i = 0;
      h.setAttribute("aria-label", tx);
      h.innerHTML = tx
        .split(" ")
        .map((w) =>
          c
            ? '<span class="w" aria-hidden="true">' +
              [...w]
                .map(
                  (ch) =>
                    '<span class="c" style="--i:' +
                    i++ +
                    ";--j:" +
                    Math.random().toFixed(2) +
                    '">' +
                    ch +
                    "</span>"
                )
                .join("") +
              "</span>"
            : '<span class="lw" aria-hidden="true"><span class="wd" style="--i:' +
              i++ +
              '">' +
              w +
              "</span></span>"
        )
        .join(" ");
    });

    const GL = "ABCDEFGHJKMNPRSTUVWXYZabcdefghkmnprstuvwxyz0123456789#%&";
    function scramble(h) {
      if (!h || RM) return;
      const cs = [...h.querySelectorAll(".c")],
        fin = cs.map((c) => c.textContent);
      cs.forEach((c) => {
        c.style.width = c.offsetWidth + "px";
        c.style.textAlign = "center";
      });
      const t0 = performance.now(),
        end = cs.map((_, i) => 380 + i * 58 + Math.random() * 160),
        on = () => h.closest(".copy")?.classList.contains("on");
      const step = () => {
        if (isDestroyed) return;
        const n = performance.now() - t0;
        let done = true;
        cs.forEach((c, i) => {
          if (n < end[i]) {
            done = false;
            c.textContent = GL[Math.floor(Math.random() * GL.length)];
          } else c.textContent = fin[i];
        });
        if (!done && on()) setTimeout(step, 45);
        else
          cs.forEach((c, i) => {
            c.textContent = fin[i];
            c.style.width = "";
            c.style.textAlign = "";
          });
      };
      step();
    }

    const waveEl = $("#wave");
    if (waveEl) {
      waveEl.innerHTML = Array.from(
        { length: 22 },
        () =>
          '<i style="--s:' +
          (0.45 + Math.random() * 0.7).toFixed(2) +
          "s;--d:-" +
          (Math.random() * 1.2).toFixed(2) +
          's"></i>'
      ).join("");
    }

    const roll = (el, t) => {
      if (!el) return;
      const o = el.lastElementChild;
      if (o && o.textContent === t) return;
      const n = document.createElement("span");
      n.textContent = t;
      el.appendChild(n);
      if (o) {
        o.className = "out";
        setTimeout(() => o.remove(), 800);
      }
    };

    const QS = [
      "You said structure matters most. What would you cut if you had half the time?",
      "Your second point sounded certain. What evidence would change your mind?",
      "Who exactly is this argument for?",
    ];
    const tm = {};
    const hooks = [
      {
        on() {
          const tp = $("#tp"),
            z = "Introduce yourself.";
          if (!tp) return;
          tm.f = setTimeout(() => {
            let n = 0;
            tm.g = setInterval(() => {
              if (isDestroyed) return;
              tp.textContent = z.slice(0, ++n);
              if (n >= z.length) clearInterval(tm.g);
            }, 34);
          }, 1500);
        },
        off() {
          clearInterval(tm.g);
          clearTimeout(tm.f);
          const tp = $("#tp");
          if (tp) tp.textContent = "";
        },
      },
      {
        on() {
          let k = 0;
          const el = $("#qt");
          if (!el) return;
          const run = () => {
            if (isDestroyed) return;
            const q = QS[k++ % QS.length];
            let n = 0;
            el.textContent = "";
            tm.b = setInterval(() => {
              if (isDestroyed) return;
              el.textContent = q.slice(0, ++n);
              if (n >= q.length) {
                clearInterval(tm.b);
                tm.c = setTimeout(run, 3400);
              }
            }, 32);
          };
          tm.d = setTimeout(run, 1300);
          let fl = 0;
          tm.m = setInterval(() => {
            if (isDestroyed) return;
            roll($("#m1"), String(128 + Math.floor(Math.random() * 30)));
            roll($("#m2"), String(78 + Math.floor(Math.random() * 16)));
            if (Math.random() < 0.3) fl = Math.min(6, fl + 1);
            roll($("#m3"), String(fl));
          }, 1100);
        },
        off() {
          clearInterval(tm.m);
          clearInterval(tm.b);
          clearTimeout(tm.c);
          clearTimeout(tm.d);
          const el = $("#qt");
          if (el) el.textContent = "";
        },
      },
      {
        on() {},
        off() {},
      },
    ];

    const enter = (i) => {
      if (isDestroyed) return;
      const c = copies[i];
      if (!c) return;
      c.classList.remove("off");
      c.classList.add("on");
      hooks[i]?.on();
      if (i === 2) scramble(c.querySelector("[data-fx=decode]"));
    };

    const leave = (i) => {
      const c = copies[i];
      if (!c) return;
      c.classList.remove("on");
      c.classList.add("off");
      hooks[i]?.off();
      setTimeout(() => {
        if (isDestroyed || c.classList.contains("on")) return;
        c.classList.add("nt");
        c.classList.remove("off");
        void c.offsetWidth;
        c.classList.remove("nt");
      }, 900);
    };

    let tt;
    const toast = (m) => {
      if (!toastEl) return;
      toastEl.textContent = m;
      toastEl.classList.add("show");
      clearTimeout(tt);
      tt = setTimeout(() => toastEl.classList.remove("show"), 2600);
    };

    let isStarting = false;
    function start(e) {
      if (isStarting) return;
      if (START_URL) {
        isStarting = true;
        const btn = e?.currentTarget;
        if (btn) {
          const r2 = btn.querySelector(".r2");
          if (r2) {
            r2.style.transform = "translateY(-50%)";
          }
        }
        document.body.style.transition = "opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1), transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)";
        document.body.style.opacity = "0";
        document.body.style.transform = "scale(0.985)";

        setTimeout(() => {
          document.documentElement.classList.remove("landing-page");
          document.body.classList.remove("landing-page");
          document.body.style.opacity = "";
          document.body.style.transform = "";
          document.body.style.transition = "";
          window.removeEventListener("wheel", onWheel);
          router.push(START_URL);
        }, 360);
        return;
      }
      toast("Simulator link not connected yet");
    }

    navs.forEach((b, i) => b.addEventListener("click", () => go(i)));
    $$(".start").forEach((b) => b.addEventListener("click", start));

    const span = (a, b) => {
      let t = 0;
      for (let s = 0; s < 2; s++) {
        const lo = Math.max(Math.min(a, b), s),
          hi = Math.min(Math.max(a, b), s + 1);
        if (hi > lo) t += (hi - lo) * D[s];
      }
      return t;
    };
    const ease = (t) => t + (t * t * (3 - 2 * t) - t) * 0.65;

    function go(n) {
      const now = performance.now();
      if (!ready || n < 0 || n >= N || n === tgt || now < lock) return;
      lock = now + 650;
      const d = Math.max(span(p, n), 200);
      tw = { p0: p, p1: n, t0: now, d };
      tgt = n;
      clearTimeout(et);
      want();
      if (shown !== null && shown !== n) {
        leave(shown);
        shown = null;
      }
      if (shown !== n)
        et = setTimeout(() => {
          if (isDestroyed) return;
          enter(n);
          shown = n;
        }, d * 0.62);
      dots.forEach((b, i) => b.classList.toggle("act", i === n));
      navs.forEach((b, i) => b.classList.toggle("act", i === n));
      const fillEl = $("#fill");
      if (fillEl) fillEl.style.transform = "scaleY(" + n / (N - 1) + ")";
    }

    function tick(n) {
      if (isDestroyed) return;
      const dt = lastT ? Math.min(100, n - lastT) : 16;
      lastT = n;
      if (!RM && W && H) {
        currMx += (mouseX - currMx) * 0.16;
        currMy += (mouseY - currMy) * 0.16;
        const panX = currMx * 22;
        const panY = currMy * 15;
        cv.style.transform =
          "translate3d(" + panX.toFixed(2) + "px," + panY.toFixed(2) + "px,0)";
      }
      if (tw) {
        const u = Math.max(0, Math.min(1, (n - tw.t0) / tw.d)),
          np = tw.p0 + (tw.p1 - tw.p0) * ease(u),
          i = idx(np),
          k = Math.floor(i);
        const ready1 =
          cache.has(k) && (i - k < 0.02 || k >= NF - 1 || cache.has(k + 1));
        if (ready1 || stallMs > 700) {
          stallMs = 0;
          p = np;
          if (u >= 1) {
            p = tw.p1;
            tw = null;
          }
          dirty = true;
        } else {
          tw.t0 += dt;
          stallMs += dt;
          stalls++;
        }
      }
      const i = Math.round(idx(p));
      if (i !== lastI) {
        lastI = i;
        want();
      }
      if (dirty) {
        dirty = false;
        draw();
      }
    }

    function loop() {
      if (isDestroyed) return;
      animFrameId = requestAnimationFrame(loop);
      try {
        tick(performance.now());
      } catch (e) {
        console.error(e);
      }
    }

    const boot = () => {
      if (isDestroyed) return;
      ready = true;
      const loadEl = $("#load");
      if (loadEl) loadEl.classList.add("done");
      setTimeout(() => {
        if (isDestroyed) return;
        enter(0);
        shown = 0;
      }, 450);
    };

    async function load() {
      try {
        const b = await mk(S[1], dw, dh);
        if (isDestroyed) return;
        cache.set(1, b);
        dirty = true;
        want();
        await new Promise((r) => {
          const t0 = performance.now(),
            t = setInterval(() => {
              if (isDestroyed) {
                clearInterval(t);
                r();
                return;
              }
              const n = cache.size;
              const lpEl = $("#lp");
              if (lpEl)
                lpEl.style.transform = "scaleX(" + Math.min(1, n / 14) + ")";
              if (n >= 14 || performance.now() - t0 > 5000) {
                clearInterval(t);
                r();
              }
            }, 50);
        });
        if (isDestroyed) return;
        boot();
      } catch (err) {
        console.error("Frame sequence load error:", err);
        boot();
      }
    }

    function check() {
      if (isDestroyed) return;
      const b = blocked();
      if (gate) gate.hidden = !b;
      document.body.classList.toggle("gated", b);
      if (b) return;
      layout();
      if (!started) {
        started = true;
        load().catch((e) => {
          console.error(e);
          boot();
        });
      }
    }

    // Input event handlers
    const onPointerMove = (e) => {
      if (RM || !W || !H) return;
      mouseX = (e.clientX / W - 0.5) * 2;
      mouseY = (e.clientY / H - 0.5) * 2;
    };
    const onMouseLeave = () => {
      mouseX = 0;
      mouseY = 0;
    };
    const onWheel = (e) => {
      e.preventDefault();
      const n = performance.now(),
        fresh = n - lw > 90;
      lw = n;
      if (!fresh || Math.abs(e.deltaY) < 2) return;
      go(tgt + (e.deltaY > 0 ? 1 : -1));
    };
    const onKeyDown = (e) => {
      const k = e.key;
      if (k === "ArrowDown" || k === "PageDown" || k === "ArrowRight") {
        e.preventDefault();
        go(tgt + 1);
      } else if (k === "ArrowUp" || k === "PageUp" || k === "ArrowLeft") {
        e.preventDefault();
        go(tgt - 1);
      } else if (k === "Home") go(0);
      else if (k === "End") go(N - 1);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", check);

    dots.forEach((d, i) => d.addEventListener("click", () => go(i)));
    wantIntervalId = setInterval(want, 300);

    animFrameId = requestAnimationFrame(loop);
    check();

    return () => {
      isDestroyed = true;
      document.documentElement.classList.remove("landing-page");
      document.body.classList.remove("landing-page");
      cancelAnimationFrame(animFrameId);
      clearInterval(wantIntervalId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", check);
      clearTimeout(et);
      hooks.forEach((h) => h.off());
      drop();
    };
  }, [router]);

  return (
    <>
      <main id="vid">
        <canvas
          id="cv"
          role="img"
          aria-label="A candidate rehearsing with the AI simulator, filmed from behind, from the front and in profile"
        />

        <header className="top">
          <span className="brand">AI Simulator</span>
          <nav className="navp" aria-label="Sections">
            <button className="act">
              <span className="r2">
                <i>Prepare</i>
                <i aria-hidden="true">Prepare</i>
              </span>
            </button>
            <button>
              <span className="r2">
                <i>Speak</i>
                <i aria-hidden="true">Speak</i>
              </span>
            </button>
            <button>
              <span className="r2">
                <i>Review</i>
                <i aria-hidden="true">Review</i>
              </span>
            </button>
          </nav>
          <button className="navgo start">
            <span className="r2">
              <i>Start simulator</i>
              <i aria-hidden="true">Start simulator</i>
            </span>
            <span className="ico">
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="M2 6h8M6.5 2.5L10 6 6.5 9.5" />
              </svg>
            </span>
          </button>
        </header>

        <div id="mark" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <rect x="3" y="7" width="4" height="10" rx="2" />
            <rect x="10" y="3" width="4" height="18" rx="2" />
            <rect x="17" y="7" width="4" height="10" rx="2" />
          </svg>
        </div>

        {/* Section 0: Prepare */}
        <section className="copy c0" aria-label="Prepare">
          <div className="stack p" style={{ "--x": ".11", "--y": ".615", "--w": ".34" }}>
            <h1
              className="h pw"
              data-split="c"
              data-fx="rise"
              style={{ fontSize: "max(30px,calc(var(--u)*4.3))" }}
            >
              Your next talk starts here.
            </h1>
            <div className="rv" style={{ "--k": "1" }}>
              <button className="cta big start">
                <span className="r2">
                  <i>Start simulator</i>
                  <i aria-hidden="true">Start simulator</i>
                </span>
                <svg viewBox="0 0 10 10" aria-hidden="true">
                  <path d="M2 1l7 4-7 4z" />
                </svg>
              </button>
            </div>
            <p
              className="lead pw"
              data-split="w"
              style={{
                maxWidth: "calc(var(--u)*31)",
                fontSize: "max(14px,calc(var(--u)*1))",
              }}
            >
              An AI micropresentation simulator. It interviews you, times you,
              watches you speak, then scores you out of 10.
            </p>
          </div>
          <div
            className="p rv"
            style={{ "--x": ".526", "--y": ".455", "--w": ".2", "--k": "2" }}
          >
            <div className="bub tilt">
              <div className="tag">
                <i />
                AI interviewer
              </div>
              <p id="tp" />
            </div>
          </div>
        </section>

        {/* Section 1: Speak */}
        <section className="copy c1" aria-label="Speak">
          <div className="stack p" style={{ "--x": ".04", "--y": ".29", "--w": ".36" }}>
            <h2 className="h" data-split="c" data-fx="drop">
              Now speak. It’s listening.
            </h2>
            <p
              className="lead lg2"
              data-split="w"
              style={{ maxWidth: "calc(var(--u)*30)" }}
            >
              When preparation ends, the floor is yours. Your words, face,
              hands and voice are analysed live as you present.
            </p>
            <div className="live rv" style={{ "--k": "1" }}>
              <div>
                <small>Pace</small>
                <b>
                  <span className="roll" id="m1">
                    <span>142</span>
                  </span>
                  <em>wpm</em>
                </b>
              </div>
              <div>
                <small>Eye contact</small>
                <b>
                  <span className="roll" id="m2">
                    <span>86</span>
                  </span>
                  <em>%</em>
                </b>
              </div>
              <div>
                <small>Filler words</small>
                <b>
                  <span className="roll" id="m3">
                    <span>0</span>
                  </span>
                </b>
              </div>
            </div>
          </div>
          <div
            className="bub p rv"
            style={{ "--x": ".68", "--y": ".28", "--w": ".27", "--k": "2" }}
          >
            <div className="tag">
              <i />
              AI interviewer
            </div>
            <p id="qt" />
          </div>
          <ol className="steps p" style={{ "--x": ".72", "--y": ".43", "--w": ".155" }}>
            <li className="st rv" style={{ "--k": "0" }}>
              <span className="n" />
              <div>
                <h3 data-split="c">Present</h3>
                <p>Speak while the AI follows every word.</p>
              </div>
            </li>
            <li className="st rv" style={{ "--k": "1" }}>
              <span className="n" />
              <div>
                <h3 data-split="c">Get questioned</h3>
                <p>Follow-ups are built from what you actually said.</p>
              </div>
            </li>
            <li className="rv" style={{ "--k": "2", listStyle: "none" }}>
              <div className="wave" id="wave" aria-hidden="true" />
            </li>
          </ol>
        </section>

        {/* Section 2: Review */}
        <section className="copy c2" aria-label="Review">
          <div className="stack p" style={{ "--x": ".04", "--y": ".3", "--w": ".5" }}>
            <h2
              className="h"
              data-split="c"
              data-fx="decode"
              style={{ fontSize: "max(34px,calc(var(--u)*5.4))" }}
            >
              Then, the verdict.
            </h2>
            <p
              className="lead lg3"
              data-split="w"
              style={{ maxWidth: "calc(var(--u)*40)" }}
            >
              Scored from your answers, speech, facial expressions, gestures
              and tone of voice, with a full written report.
            </p>
            <div className="rep rv" style={{ "--k": "2", width: "calc(var(--u)*50)" }}>
              <ul className="what">
                <li>
                  <b data-split="c">Score out of 10</b>
                  <span>One clear score for your whole session.</span>
                </li>
                <li>
                  <b data-split="c">What is good</b>
                  <span>
                    The strongest parts of your answers, speech and presence.
                  </span>
                </li>
                <li>
                  <b data-split="c">What to improve</b>
                  <span>
                    Specific notes on your gestures, expressions and tone.
                  </span>
                </li>
                <li>
                  <b data-split="c">Overall overview</b>
                  <span>A long written summary to guide your next attempt.</span>
                </li>
              </ul>
              <div className="row">
                <button className="cta start">
                  <span className="r2">
                    <i>Start simulator</i>
                    <i aria-hidden="true">Start simulator</i>
                  </span>
                  <svg viewBox="0 0 10 10" aria-hidden="true">
                    <path d="M2 1l7 4-7 4z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </section>

        <nav id="rail" aria-label="Scroll points">
          <i id="fill" />
          <button className="act" aria-label="Prepare" />
          <button aria-label="Speak" />
          <button aria-label="Review" />
        </nav>
      </main>

      <div id="load" role="status">
        <span className="brand">AI Simulator</span>
        <p>Preparing your session</p>
        <i>
          <b id="lp" />
        </i>
      </div>

      <div id="toast" role="status" />

      <div id="gate" role="alert" hidden>
        <span className="brand">AI Simulator</span>
        <h2>Laptop required.</h2>
        <p>
          The AI Simulator 3D scroll experience is built for laptop and desktop
          screens. Please open this page on a laptop or desktop computer.
        </p>
      </div>
    </>
  );
}
