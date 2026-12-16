(() => {
  /* =========================================================
     1. Scroll Progress, Header Shadow & Scroll-Spy Nav
     ========================================================= */
  const progressBar = document.querySelector("#scroll-progress-bar");
  const siteHeader = document.querySelector("#site-header");
  const navLinks = Array.from(document.querySelectorAll(".site-nav a[data-nav]"));
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.nav))
    .filter(Boolean);

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      progressBar.style.width = `${pct}%`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollTop > 12);
    }

    const offset = scrollTop + 140;
    let activeId = "";
    for (const sec of sections) {
      if (sec.offsetTop <= offset) {
        activeId = sec.id;
      }
    }
    for (const link of navLinks) {
      link.classList.toggle("is-active", link.dataset.nav === activeId);
    }
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  window.addEventListener("resize", updateScrollUI, { passive: true });
  updateScrollUI();

  /* =========================================================
     2. Mobile Navigation Drawer
     ========================================================= */
  const navToggle = document.querySelector("#nav-toggle");
  const mobileNav = document.querySelector("#mobile-nav");
  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      mobileNav.hidden = expanded;
    });
    for (const link of mobileNav.querySelectorAll("a")) {
      link.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    }
  }

  /* =========================================================
     3. Real-World Videos: Task Filter, Playback Speed & Pause
     ========================================================= */
  const liveVideos = Array.from(document.querySelectorAll("video[src]"));
  const speedTags = Array.from(document.querySelectorAll(".demo-video .speed-tag"));
  const speedButtons = Array.from(document.querySelectorAll(".speed-btn[data-speed]"));
  const liveSpeedStatuses = Array.from(document.querySelectorAll(".task-status.status-live"));
  const toggleAllBtn = document.querySelector("#toggle-all-videos");
  const toggleAllLabel = document.querySelector("#toggle-all-label");

  function applyPlaybackRate(rate) {
    for (const video of liveVideos) {
      video.defaultPlaybackRate = rate;
      video.playbackRate = rate;
    }
    for (const tag of speedTags) {
      tag.textContent = `${rate}×`;
    }
    for (const status of liveSpeedStatuses) {
      status.textContent =
        rate === 1 ? "1× Real-Time Autonomous Rollouts" : `${rate}× Sped-up Autonomous Rollouts`;
    }
    for (const btn of speedButtons) {
      btn.classList.toggle("is-active", Number(btn.dataset.speed) === rate);
    }
  }

  // Initialize playback rates from data-playback-rate attributes
  for (const video of document.querySelectorAll("video[data-playback-rate]")) {
    const rate = Number(video.dataset.playbackRate);
    video.defaultPlaybackRate = rate;
    video.playbackRate = rate;
    video.addEventListener("loadedmetadata", () => {
      const activeBtn = document.querySelector(".speed-btn.is-active");
      const currentRate = activeBtn ? Number(activeBtn.dataset.speed) : rate;
      video.defaultPlaybackRate = currentRate;
      video.playbackRate = currentRate;
    });
  }

  for (const btn of speedButtons) {
    btn.addEventListener("click", () => applyPlaybackRate(Number(btn.dataset.speed)));
  }

  if (toggleAllBtn && toggleAllLabel) {
    let allPaused = false;
    toggleAllBtn.addEventListener("click", () => {
      allPaused = !allPaused;
      for (const video of liveVideos) {
        if (allPaused) {
          video.pause();
        } else {
          video.play().catch(() => {});
        }
      }
      toggleAllBtn.setAttribute("aria-pressed", String(allPaused));
      toggleAllLabel.textContent = allPaused ? "Play all" : "Pause all";
    });
  }

  const taskTabs = Array.from(document.querySelectorAll(".task-tab[data-task-filter]"));
  const taskPanels = Array.from(document.querySelectorAll(".video-task[data-task-panel]"));

  for (const tab of taskTabs) {
    tab.addEventListener("click", () => {
      const target = tab.dataset.taskFilter;
      for (const t of taskTabs) {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      }
      for (const panel of taskPanels) {
        const show = target === "all" || panel.dataset.taskPanel === target;
        panel.classList.toggle("is-visible", show);
      }
    });
  }

  /* =========================================================
     5. Benchmark View Tabs (Chart.js Animated Switcher + Tables)
     ========================================================= */
  const BENCHMARKS_CFG = {
    libero: {
      title: "LIBERO-Plus — Average Success Rate",
      sub: "Success rate (%) across 7 distribution shifts (10,030 episodes). Use ← / → keys or hover bars to inspect.",
      footnote: "Looped-WAM reaches 71.47% avg. SR on LIBERO-Plus at 3.0B parameters without embodied pretraining (+20.07% over 6.0B Fast-WAM at 51.4%).",
      ariaName: "LIBERO-Plus average success rate bar chart",
      yMax: 82,
      yStep: 20,
      items: [
        { model: "π₀", value: 56.1, display: "56.1", params: "3.3B", pt: "Yes", category: "Baseline" },
        { model: "π₀-FAST", value: 61.6, display: "61.6", params: "3.3B", pt: "Yes", category: "Baseline" },
        { model: "OpenVLA-OFT", value: 69.6, display: "69.6", params: "7.0B", pt: "Yes", category: "Baseline" },
        { model: "UniVLA", value: 42.9, display: "42.9", params: "7.0B", pt: "Yes", category: "Baseline" },
        { model: "WorldVLA", value: 25.0, display: "25.0", params: "7.0B", pt: "No", category: "Baseline" },
        { model: "LingBot-VA", value: 69.5, display: "69.5", params: "5.3B", pt: "Yes", category: "Baseline" },
        { model: "Fast-WAM", value: 51.4, display: "51.4", params: "6.0B", pt: "No", category: "Baseline" },
        { model: "Motus", value: 44.0, display: "44.0", params: "8.0B", pt: "Yes", category: "Baseline" },
        { model: "Ours(Fixed)", value: 70.24, display: "70.24", params: "3.0B", pt: "No", category: "Ours(Fixed)" },
        { model: "Ours(Adaptive)", value: 71.47, display: "71.47", params: "3.0B", pt: "No", category: "Ours(Adaptive)" }
      ]
    },
    robotwin: {
      title: "RoboTwin 2.0 — Average Success Rate",
      sub: "Success rate (%) across 50 bimanual tasks in Clean (5,000) & Randomized (5,000) scenes. Hover bars for split.",
      footnote: "Ours (Fixed, k=4) leads at 92.8% Avg. (93.0% Clean, 92.5% Rand.); Ours (Adaptive) achieves highest Clean SR (93.1%) at ~2.43 avg loops.",
      ariaName: "RoboTwin 2.0 average success rate bar chart",
      yMax: 108,
      yStep: 20,
      items: [
        { model: "π₀", value: 62.2, display: "62.2", params: "3.3B", pt: "Yes", clean: "65.9%", rand: "58.4%", category: "Baseline" },
        { model: "π₀.₅", value: 79.8, display: "79.8", params: "3.3B", pt: "Yes", clean: "82.7%", rand: "76.8%", category: "Baseline" },
        { model: "StarVLA-OFT", value: 88.3, display: "88.3", params: "4.0B", pt: "No", clean: "88.2%", rand: "88.3%", category: "Baseline" },
        { model: "LingBot-VA", value: 92.3, display: "92.3", params: "5.3B", pt: "Yes", clean: "92.9%", rand: "91.6%", category: "Baseline" },
        { model: "Motus", value: 87.8, display: "87.8", params: "8.0B", pt: "Yes", clean: "88.7%", rand: "87.0%", category: "Baseline" },
        { model: "GigaWorld-Policy", value: 86.0, display: "86.0", params: "5.0B", pt: "Yes", clean: "87.0%", rand: "85.0%", category: "Baseline" },
        { model: "LaWAM", value: 91.22, display: "91.22", params: "2.56B", pt: "Yes", clean: "92.64%", rand: "89.80%", category: "Baseline" },
        { model: "4D-WAM", value: 91.34, display: "91.34", params: "6.02B", pt: "No", clean: "91.92%", rand: "90.76%", category: "Baseline" },
        { model: "X-WAM", value: 90.25, display: "90.25", params: "6.67B", pt: "Yes", clean: "89.8%", rand: "90.7%", category: "Baseline" },
        { model: "Fast-WAM", value: 91.8, display: "91.8", params: "6.0B", pt: "No", clean: "91.9%", rand: "91.8%", category: "Baseline" },
        { model: "Ours(Fixed)", value: 92.8, display: "92.8", params: "3.0B", pt: "No", clean: "93.0%", rand: "92.5%", category: "Ours(Fixed)" },
        { model: "Ours(Adaptive)", value: 92.6, display: "92.6", params: "3.0B", pt: "No", clean: "93.1%", rand: "92.0%", category: "Ours(Adaptive)" }
      ]
    }
  };

  let activeBenchTab = "libero";
  let benchChartInstance = null;

  const benchTabs = Array.from(document.querySelectorAll(".bench-tab[data-bench-tab]"));
  const benchChartPanel = document.querySelector("#bench-chart-panel");
  const benchTablesPanel = document.querySelector("#bench-tables-panel");
  const benchTitleEl = document.querySelector("#bench-chart-title");
  const benchSubEl = document.querySelector("#bench-chart-sub");
  const benchFootEl = document.querySelector("#bench-footnote");
  const liberoShiftStrip = document.querySelector("#libero-shift-strip");

  const BAR_COLORS = {
    baseline: "#E2DDD2",
    fixed: "#E09F83",
    adaptive: "#C96442"
  };

  function getBarColors(items) {
    return items.map((d) => {
      if (d.category === "Ours(Fixed)") return BAR_COLORS.fixed;
      if (d.category === "Ours(Adaptive)") return BAR_COLORS.adaptive;
      return BAR_COLORS.baseline;
    });
  }

  const oursGroupPlugin = {
    id: "oursGroupDivider",
    afterDatasetsDraw(chart) {
      const meta = chart.getDatasetMeta(0);
      if (!meta || !meta.data || meta.data.length < 3) return;
      const count = meta.data.length;
      const lastBaselineBar = meta.data[count - 3];
      const firstOursBar = meta.data[count - 2];
      const secondOursBar = meta.data[count - 1];
      if (!lastBaselineBar || !firstOursBar || !secondOursBar) return;

      const dividerX = (lastBaselineBar.x + firstOursBar.x) / 2;
      const groupCenterX = (firstOursBar.x + secondOursBar.x) / 2;
      const { top, bottom } = chart.chartArea;
      const ctx = chart.ctx;

      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = "rgba(112, 109, 101, 0.62)";
      ctx.lineWidth = 1.25;
      ctx.moveTo(dividerX, top - 6);
      ctx.lineTo(dividerX, bottom);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.font = "600 12px Inter, -apple-system, sans-serif";
      ctx.fillStyle = "#141413";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText("Ours", groupCenterX, top - 8);
      ctx.restore();
    }
  };

  function enableBenchKeyboardNav(chart) {
    const cv = chart && chart.canvas;
    if (!cv || cv.dataset.keyBound) return;
    cv.dataset.keyBound = "1";
    let idx = -1;
    cv.addEventListener("keydown", (e) => {
      if (!["ArrowRight", "ArrowLeft", "Home", "End", "Escape"].includes(e.key)) return;
      const len = (chart.data.labels || []).length;
      if (!len) return;
      if (e.key === "Escape") {
        idx = -1;
        chart.setActiveElements([]);
        if (chart.tooltip) chart.tooltip.setActiveElements([], { x: 0, y: 0 });
        chart.update("none");
        return;
      }
      e.preventDefault();
      if (e.key === "ArrowRight") idx = (idx + 1) % len;
      else if (e.key === "ArrowLeft") idx = idx <= 0 ? len - 1 : idx - 1;
      else if (e.key === "Home") idx = 0;
      else if (e.key === "End") idx = len - 1;
      const meta = chart.getDatasetMeta(0);
      const el = meta && meta.data && meta.data[idx];
      const pos = el && el.tooltipPosition ? el.tooltipPosition() : { x: 0, y: 0 };
      const active = [{ datasetIndex: 0, index: idx }];
      chart.setActiveElements(active);
      if (chart.tooltip) chart.tooltip.setActiveElements(active, pos);
      chart.update("none");
    });
  }

  function initBenchmarkChart() {
    const canvas = document.getElementById("benchmarkChart");
    if (!canvas || typeof window.Chart === "undefined") return;
    const cfg = BENCHMARKS_CFG[activeBenchTab] || BENCHMARKS_CFG.libero;

    const plugins = [oursGroupPlugin];
    if (typeof window.ChartDataLabels !== "undefined") {
      plugins.push(window.ChartDataLabels);
    }

    benchChartInstance = new window.Chart(canvas.getContext("2d"), {
      type: "bar",
      plugins,
      data: {
        labels: cfg.items.map((d) => d.model),
        datasets: [
          {
            label: "Average Success Rate",
            data: cfg.items.map((d) => d.value),
            backgroundColor: getBarColors(cfg.items),
            hoverBackgroundColor: getBarColors(cfg.items),
            maxBarThickness: 34,
            categoryPercentage: 0.72,
            barPercentage: 0.85,
            borderRadius: { topLeft: 8, topRight: 8, bottomLeft: 0, bottomRight: 0 },
            borderSkipped: "bottom",
            clip: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 0 },
        layout: { padding: { top: 32, right: 16, bottom: 8, left: 8 } },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#FCFBF8",
            titleColor: "#141413",
            bodyColor: "#43413C",
            borderColor: "#C5BFB1",
            borderWidth: 1,
            cornerRadius: 6,
            padding: 12,
            displayColors: true,
            titleFont: { family: "Newsreader, Georgia, serif", size: 14, weight: "600" },
            bodyFont: { family: "JetBrains Mono, monospace", size: 11.5 },
            callbacks: {
              title(items) {
                return items.length ? items[0].label : "";
              },
              label(ctx) {
                const cur = BENCHMARKS_CFG[activeBenchTab] || BENCHMARKS_CFG.libero;
                const item = cur.items[ctx.dataIndex];
                if (!item) return "";
                const lines = [` Avg. SR: ${item.display}%  (${item.params} · PT: ${item.pt})`];
                if (item.clean) lines.push(` Clean: ${item.clean} · Rand.: ${item.rand}`);
                return lines;
              }
            }
          },
          datalabels: {
            anchor: "end",
            align: "top",
            offset: 3,
            clamp: false,
            clip: false,
            formatter(_val, ctx) {
              const cur = BENCHMARKS_CFG[activeBenchTab] || BENCHMARKS_CFG.libero;
              const item = cur.items[ctx.dataIndex];
              return item ? item.display : "";
            },
            font(ctx) {
              const cur = BENCHMARKS_CFG[activeBenchTab] || BENCHMARKS_CFG.libero;
              const item = cur.items[ctx.dataIndex];
              const isOurs = item && item.category !== "Baseline";
              return {
                family: "JetBrains Mono, monospace",
                size: 11,
                weight: isOurs ? "700" : "400"
              };
            },
            color(ctx) {
              const cur = BENCHMARKS_CFG[activeBenchTab] || BENCHMARKS_CFG.libero;
              const item = cur.items[ctx.dataIndex];
              return item && item.category !== "Baseline" ? "#141413" : "#706D65";
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: {
              padding: 8,
              autoSkip: false,
              maxRotation: 35,
              minRotation: 18,
              color(ctx) {
                const label = ctx.tick && ctx.tick.label;
                return label === "Ours(Fixed)" || label === "Ours(Adaptive)" ? "#141413" : "#706D65";
              },
              font(ctx) {
                const label = ctx.tick && ctx.tick.label;
                const isOurs = label === "Ours(Fixed)" || label === "Ours(Adaptive)";
                return {
                  family: "Inter, -apple-system, sans-serif",
                  size: 12,
                  weight: isOurs ? "700" : "400"
                };
              }
            }
          },
          y: {
            beginAtZero: true,
            min: 0,
            max: cfg.yMax,
            grid: { color: "rgba(20, 20, 19, 0.08)" },
            border: { display: false },
            title: {
              display: true,
              text: "Success rate (%)",
              color: "#706D65",
              font: { family: "Inter, -apple-system, sans-serif", size: 12, weight: "500" },
              padding: { bottom: 6 }
            },
            ticks: {
              stepSize: cfg.yStep,
              padding: 10,
              color: "#706D65",
              font: { family: "JetBrains Mono, monospace", size: 11.5, style: "italic" },
              callback: (v) => (Number(v) % 20 === 0 ? v : "")
            }
          }
        }
      }
    });

    enableBenchKeyboardNav(benchChartInstance);
  }

  function updateBenchmarkView(key, animate = true) {
    for (const t of benchTabs) {
      const active = t.dataset.benchTab === key;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
    }

    if (key === "tables") {
      if (benchChartPanel) benchChartPanel.hidden = true;
      if (benchTablesPanel) benchTablesPanel.hidden = false;
      if (benchTitleEl) benchTitleEl.textContent = "Complete Quantitative Results";
      if (benchSubEl) benchSubEl.textContent = "Core parameter/VRAM summary and 12-model RoboTwin 2.0 breakdown.";
      if (benchFootEl) benchFootEl.textContent = "Peak GPU memory measured on a single 24 GB RTX 3090 (BF16, 16-action chunk, 10 denoising steps).";
      return;
    }

    activeBenchTab = key;
    const cfg = BENCHMARKS_CFG[key] || BENCHMARKS_CFG.libero;
    if (benchChartPanel) benchChartPanel.hidden = false;
    if (benchTablesPanel) benchTablesPanel.hidden = true;
    if (liberoShiftStrip) liberoShiftStrip.hidden = key !== "libero";
    if (benchTitleEl) benchTitleEl.textContent = cfg.title;
    if (benchSubEl) benchSubEl.textContent = cfg.sub;
    if (benchFootEl) benchFootEl.textContent = cfg.footnote;

    if (benchChartInstance) {
      benchChartInstance.data.labels = cfg.items.map((d) => d.model);
      benchChartInstance.data.datasets[0].data = cfg.items.map((d) => d.value);
      const colors = getBarColors(cfg.items);
      benchChartInstance.data.datasets[0].backgroundColor = colors;
      benchChartInstance.data.datasets[0].hoverBackgroundColor = colors;
      benchChartInstance.options.scales.y.max = cfg.yMax;
      benchChartInstance.options.scales.y.ticks.stepSize = cfg.yStep;
      benchChartInstance.options.animation = animate ? { duration: 340, easing: "easeOutQuart" } : { duration: 0 };
      benchChartInstance.update();
    }
  }

  for (const tab of benchTabs) {
    tab.addEventListener("click", () => updateBenchmarkView(tab.dataset.benchTab, true));
  }

  function waitForChartJS(tries = 120) {
    if (typeof window.Chart !== "undefined") {
      initBenchmarkChart();
      return;
    }
    if (tries > 0) setTimeout(() => waitForChartJS(tries - 1), 40);
  }
  if (document.readyState === "complete") {
    waitForChartJS();
  } else {
    window.addEventListener("load", () => waitForChartJS());
  }

  /* =========================================================
     6. Figure Lightbox Modal
     ========================================================= */
  const lightbox = document.querySelector("#lightbox");
  const lightboxImg = document.querySelector("#lightbox-img");
  const lightboxCaption = document.querySelector("#lightbox-caption");
  const lightboxClose = document.querySelector("#lightbox-close");
  let lastTrigger = null;

  function openLightbox(img, triggerEl) {
    if (!lightbox || !lightboxImg) return;
    lastTrigger = triggerEl || img;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || "";
    const figure = img.closest("figure");
    const cap = figure ? figure.querySelector("figcaption") : null;
    const capTextEl = cap ? cap.querySelector("span") || cap : null;
    if (lightboxCaption) {
      lightboxCaption.textContent = capTextEl ? capTextEl.textContent.trim() : img.alt || "";
    }
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  for (const img of document.querySelectorAll("img[data-zoomable]")) {
    img.addEventListener("click", () => openLightbox(img, img));
  }

  /* =========================================================
     6b. Interactive RTX 3090 Acceleration Simulator
     ========================================================= */
  const ACCEL_STAGES = [
    {
      name: "Baseline Trunk (L4)",
      ms: 444.92,
      speedup: "1.00×",
      hz: "2.2 Hz",
      pct: 100,
      saved: "Baseline eager execution (0 ms saved)",
      insight: "Unoptimized eager PyTorch execution dispatches compact looped Transformer kernels one by one, spending ~300 ms in CPU launch overhead on RTX 3090."
    },
    {
      name: "+ Cross-Loop & Denoise Cache",
      ms: 392.85,
      speedup: "1.13×",
      hz: "2.5 Hz",
      pct: 88.3,
      saved: "−52.07 ms saved (−11.7%)",
      insight: "Reuses text-conditioning embeddings and visual attention K/V projections across both recurrent loops and denoising steps without redundant projections."
    },
    {
      name: "+ CUDA Graph Replay",
      ms: 108.91,
      speedup: "4.09×",
      hz: "9.2 Hz",
      pct: 24.5,
      saved: "−336.01 ms saved (−75.5%)",
      insight: "Recording the repeated In-loop kernels into a CUDA Graph eliminates CPU dispatch bottlenecks, delivering a 3.60× single-step jump over caching alone."
    },
    {
      name: "+ Fused Triton Kernels (L4)",
      ms: 96.53,
      speedup: "4.60×",
      hz: "10.4 Hz",
      pct: 21.7,
      saved: "−348.39 ms saved (−78.3%)",
      insight: "Fused Triton kernels cut memory bandwidth traffic on top of CUDA Graph replay, delivering 4.60× faster 4-loop inference with identical outputs."
    },
    {
      name: "+ Loop-1 Elasticity (L1)",
      ms: 49.44,
      speedup: "9.00×",
      hz: "20.2 Hz",
      pct: 11.1,
      saved: "−395.48 ms saved (−88.9%)",
      insight: "Running single-loop elastic inference with the same compiled graph reaches 20 Hz action-chunk control on a single consumer RTX 3090."
    }
  ];

  const accelBtns = Array.from(document.querySelectorAll(".wf-btn[data-accel-idx]"));
  const accelNameEl = document.querySelector("#accel-stage-name");
  const accelLatEl = document.querySelector("#accel-latency");
  const accelSpdEl = document.querySelector("#accel-speedup");
  const accelHzEl = document.querySelector("#accel-hz");
  const accelSavedEl = document.querySelector("#accel-saved");
  const accelFillEl = document.querySelector("#accel-meter-fill");
  const accelInsightEl = document.querySelector("#accel-insight");

  function selectAccelStage(index) {
    const s = ACCEL_STAGES[index];
    if (!s) return;
    for (const btn of accelBtns) {
      const active = Number(btn.dataset.accelIdx) === index;
      btn.classList.toggle("is-selected", active);
      btn.setAttribute("aria-selected", String(active));
    }
    if (accelNameEl) accelNameEl.textContent = s.name;
    if (accelLatEl) accelLatEl.textContent = `${s.ms.toFixed(2)} ms`;
    if (accelSpdEl) accelSpdEl.textContent = s.speedup;
    if (accelHzEl) accelHzEl.textContent = s.hz;
    if (accelSavedEl) accelSavedEl.textContent = s.saved;
    if (accelFillEl) accelFillEl.style.width = `${s.pct}%`;
    if (accelInsightEl) accelInsightEl.textContent = s.insight;
  }

  for (const btn of accelBtns) {
    btn.addEventListener("click", () => selectAccelStage(Number(btn.dataset.accelIdx)));
  }

  /* =========================================================
     6c. Unified Chart Palette, Floating Tooltip & Bar Charts
     (Inspired by Glacier-Blue Academic Visualization Engine)
     ========================================================= */
  const SVG_NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs = {}, text = null) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    if (text !== null) el.textContent = text;
    return el;
  }

  const CHART_PALETTE = {
    baseline: "#D6CFC0",
    fixed: "#335C7A",
    adaptive: "#C96442",
    grid: "#DDD8CC",
    spine: "#B8B1A2",
    divider: "#9E9789",
    text: "#141413",
    muted: "#706D65",
    oursBg: "#F7EDE8",
    extrapBg: "#F5E9E3"
  };

  const chartTooltip = document.querySelector("#chart-tooltip");
  function showChartTooltip(html, evt) {
    if (!chartTooltip) return;
    chartTooltip.innerHTML = html;
    chartTooltip.hidden = false;
    positionChartTooltip(evt);
  }

  function positionChartTooltip(evt) {
    if (!chartTooltip || chartTooltip.hidden || !evt) return;
    const pad = 14;
    let clientX = evt.clientX;
    let clientY = evt.clientY;
    if (typeof clientX !== "number" && evt.target && evt.target.getBoundingClientRect) {
      const r = evt.target.getBoundingClientRect();
      clientX = r.left + r.width / 2;
      clientY = r.top;
    }
    const tw = chartTooltip.offsetWidth;
    const th = chartTooltip.offsetHeight;
    let left = clientX > window.innerWidth * 0.62 ? clientX - tw - 18 : clientX + 18;
    let top = clientY - th / 2;
    if (left < pad) left = pad;
    if (left + tw > window.innerWidth - pad) left = window.innerWidth - tw - pad;
    if (top < pad) top = pad;
    if (top + th > window.innerHeight - pad) top = window.innerHeight - th - pad;
    chartTooltip.style.left = `${left}px`;
    chartTooltip.style.top = `${top}px`;
  }

  function hideChartTooltip() {
    if (chartTooltip) chartTooltip.hidden = true;
  }

  /* =========================================================
     6d. Figure 3: Interactive Vector Pareto Frontier Charts
     ========================================================= */
  const PARETO_MODELS = [
    { id: "l1", group: "ours", name: "Looped-WAM L1", short: "L1", ours: true, color: "#C96442", params: 3.0, sr: 90.39, flops: 1.017, latency: 251.3, vram: "6.63 GiB", lx1: 0, ly1: 22, lx2: 0, ly2: 22 },
    { id: "l2", group: "ours", name: "Looped-WAM L2", short: "L2", ours: true, color: "#C96442", params: 3.0, sr: 92.49, flops: 1.344, latency: 334.58, vram: "6.64 GiB", lx1: -18, ly1: -14, lx2: 0, ly2: 22 },
    { id: "l3", group: "ours", name: "Looped-WAM L3", short: "L3", ours: true, color: "#C96442", params: 3.0, sr: 92.79, flops: 1.672, latency: 411.95, vram: "6.65 GiB", lx1: -6, ly1: -18, lx2: -6, ly2: -18 },
    { id: "l4", group: "ours", name: "Looped-WAM L4", short: "L4", ours: true, color: "#C96442", params: 3.0, sr: 92.78, flops: 1.999, latency: 492.57, vram: "6.66 GiB", lx1: 12, ly1: -18, lx2: 14, ly2: -18 },
    { id: "fastwam", group: "fastwam", name: "Fast-WAM", short: "Fast-WAM", ours: false, color: "#D48B36", params: 6.0, sr: 91.8, flops: 1.999, latency: 492.82, vram: "12.25 GiB", lx1: 20, ly1: 4, align1: "start", lx2: 0, ly2: 25 },
    { id: "lawam", group: "lawam", name: "LaWAM", short: "LaWAM", ours: false, color: "#2F8A7B", params: 2.56, sr: 91.22, flops: 1.45, latency: 228, vram: "—", lx1: 14, ly1: 14, align1: "start", lx2: 0, ly2: -16 },
    { id: "gigaworld", group: "gigaworld", name: "GigaWorld-Policy", short: "GigaWorld", ours: false, color: "#C29B38", params: 5.0, sr: 86.0, flops: 1.551, latency: 574.23, vram: "12.35 GiB", lx1: 18, ly1: 4, align1: "start", lx2: 18, ly2: 4, align2: "start" },
    { id: "4dwam", group: "4dwam", name: "4D-WAM", short: "4D-WAM", ours: false, color: "#4A749C", params: 6.02, sr: 91.34, flops: 13.0, latency: 890, vram: "—", lx1: 0, ly1: 25, lx2: 0, ly2: 25 },
    { id: "lingbot", group: "lingbot", name: "LingBot-VA", short: "LingBot-VA", ours: false, color: "#825F96", params: 5.3, sr: 92.3, flops: 30.107, latency: 1504.52, vram: "13.75 GiB", lx1: -14, ly1: -18, align1: "end", lx2: 0, ly2: -19 },
    { id: "motus", group: "motus", name: "Motus", short: "Motus", ours: false, color: "#5B8A5E", params: 8.0, sr: 87.8, flops: 38.483, latency: 1490.87, vram: "12.07 GiB", lx1: -20, ly1: 4, align1: "end", lx2: -20, ly2: 4, align2: "end" },
    { id: "xwam", group: "xwam", name: "X-WAM", short: "X-WAM", ours: false, color: "#B56576", params: 6.67, sr: 90.25, flops: 68.0, latency: 1620, vram: "—", lx1: -18, ly1: 4, align1: "end", lx2: 0, ly2: 26 }
  ];

  const PARETO_LEGEND_ITEMS = [
    { key: "ours", label: "Looped-WAM (L1–L4)", color: "#C96442" },
    { key: "fastwam", label: "Fast-WAM", color: "#D48B36" },
    { key: "lawam", label: "LaWAM", color: "#2F8A7B" },
    { key: "4dwam", label: "4D-WAM", color: "#4A749C" },
    { key: "lingbot", label: "LingBot-VA", color: "#825F96" },
    { key: "motus", label: "Motus", color: "#5B8A5E" },
    { key: "xwam", label: "X-WAM", color: "#B56576" },
    { key: "gigaworld", label: "GigaWorld", color: "#C29B38" }
  ];

  const paretoReadout = document.querySelector("#pareto-readout");
  function renderParetoChart(svgId, xKey, xMin, xMax, ticks, xLabel) {
    const svg = document.getElementById(svgId);
    if (!svg) return;
    svg.innerHTML = "";

    const pad = { l: 50, r: 22, t: 22, b: 46 };
    const W = 490;
    const H = 310;
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;
    const yMin = 85;
    const yMax = 94;

    const mapX = (v) => pad.l + ((Math.log10(v) - Math.log10(xMin)) / (Math.log10(xMax) - Math.log10(xMin))) * pw;
    const mapY = (v) => pad.t + (1 - (v - yMin) / (yMax - yMin)) * ph;

    // Minor horizontal gridlines (odd integers)
    for (const yv of [87, 89, 91, 93]) {
      const y = mapY(yv);
      svg.appendChild(svgEl("line", { x1: pad.l, y1: y, x2: W - pad.r, y2: y, stroke: CHART_PALETTE.grid, "stroke-width": 0.6, "stroke-dasharray": "2 3", opacity: 0.55 }));
    }

    // Major horizontal grid & Y axis ticks
    for (const yv of [86, 88, 90, 92, 94]) {
      const y = mapY(yv);
      svg.appendChild(svgEl("line", { x1: pad.l, y1: y, x2: W - pad.r, y2: y, stroke: CHART_PALETTE.grid, "stroke-width": 0.9, opacity: 0.85 }));
      svg.appendChild(svgEl("text", { x: pad.l - 9, y: y + 4, "text-anchor": "end", class: "chart-tick" }, `${yv}%`));
    }

    // Vertical log ticks
    for (const xv of ticks) {
      const x = mapX(xv);
      svg.appendChild(svgEl("line", { x1: x, y1: pad.t, x2: x, y2: H - pad.b, stroke: CHART_PALETTE.grid, "stroke-width": 0.7, opacity: 0.45 }));
      svg.appendChild(svgEl("line", { x1: x, y1: H - pad.b, x2: x, y2: H - pad.b + 5, stroke: CHART_PALETTE.spine, "stroke-width": 1.1 }));
      svg.appendChild(svgEl("text", { x, y: H - pad.b + 18, "text-anchor": "middle", class: "chart-tick" }, String(xv)));
    }

    // Axes
    svg.appendChild(svgEl("line", { x1: pad.l, y1: H - pad.b, x2: W - pad.r, y2: H - pad.b, stroke: CHART_PALETTE.spine, "stroke-width": 1.2 }));
    svg.appendChild(svgEl("line", { x1: pad.l, y1: pad.t, x2: pad.l, y2: H - pad.b, stroke: CHART_PALETTE.spine, "stroke-width": 1.2 }));
    svg.appendChild(svgEl("text", { x: pad.l + pw / 2, y: H - 8, "text-anchor": "middle", class: "chart-axis-label" }, xLabel));

    // Looped-WAM dashed Pareto curve
    const oursPts = PARETO_MODELS.filter((m) => m.ours).map((m) => `${mapX(m[xKey]).toFixed(1)},${mapY(m.sr).toFixed(1)}`).join(" ");
    svg.appendChild(svgEl("polyline", {
      points: oursPts,
      fill: "none",
      stroke: CHART_PALETTE.adaptive,
      "stroke-width": 2.4,
      "stroke-dasharray": "5 4",
      opacity: 0.92
    }));

    // Plot Bubbles
    for (const m of PARETO_MODELS) {
      const cx = mapX(m[xKey]);
      const cy = mapY(m.sr);
      const r = m.ours ? 9.5 : Math.max(7.5, 4.5 + Math.sqrt(m.params) * 3.4);
      const isFlops = xKey === "flops";
      const dx = isFlops ? (m.lx1 || 0) : (m.lx2 || 0);
      const dy = isFlops ? (m.ly1 || -14) : (m.ly2 || -14);
      const anchor = isFlops ? (m.align1 || "middle") : (m.align2 || "middle");

      const g = svgEl("g", { class: "chart-node", "data-model-id": m.id, "data-model-group": m.group, tabindex: "0", role: "button", "aria-label": `${m.name}: ${m.sr}% SR` });
      g.appendChild(svgEl("circle", {
        cx,
        cy,
        r,
        fill: m.color,
        "fill-opacity": m.ours ? 0.94 : 0.62,
        stroke: m.ours ? "#ffffff" : m.color,
        "stroke-width": m.ours ? 2 : 1.6,
        class: "chart-bubble"
      }));
      g.appendChild(svgEl("text", {
        x: cx + dx,
        y: cy + dy,
        "text-anchor": anchor,
        class: m.ours ? "chart-point-label is-ours" : "chart-point-label"
      }, m.short));

      const activate = (evt) => {
        highlightParetoModel(m.id);
        showChartTooltip(
          `<div class="tt-head"><strong>${m.name}</strong><span class="tt-score">${m.sr}%</span></div>
           <div class="tt-meta">
             <span>Params: <b>${m.params}B</b> · VRAM: <b>${m.vram}</b></span>
             <span>Compute: <b>${m.flops} TFLOPs</b> · Latency: <b>${m.latency} ms</b></span>
           </div>`,
          evt
        );
      };
      g.addEventListener("mouseenter", activate);
      g.addEventListener("mousemove", positionChartTooltip);
      g.addEventListener("focus", activate);
      g.addEventListener("click", activate);
      g.addEventListener("mouseleave", hideChartTooltip);
      g.addEventListener("blur", hideChartTooltip);
      svg.appendChild(g);
    }
  }

  function highlightParetoModel(modelId) {
    const m = PARETO_MODELS.find((x) => x.id === modelId);
    if (!m) return;
    for (const node of document.querySelectorAll("#pareto-charts .chart-node")) {
      node.classList.toggle("is-highlighted", node.dataset.modelId === modelId);
      node.classList.toggle("is-dimmed", node.dataset.modelId !== modelId);
    }
    if (paretoReadout) {
      const tag = m.ours ? '<span class="readout-pill pill-cobalt">Looped-WAM</span>' : '<span class="readout-pill">Baseline</span>';
      paretoReadout.innerHTML = `${tag} <strong>${m.name}</strong> (${m.params}B) · RoboTwin SR: <strong>${m.sr}%</strong> · Compute: <strong>${m.flops} TFLOPs</strong> · Latency: <strong>${m.latency} ms</strong> · VRAM: <strong>${m.vram}</strong>`;
    }
  }

  function highlightParetoGroup(groupKey) {
    for (const node of document.querySelectorAll("#pareto-charts .chart-node")) {
      const match = node.dataset.modelGroup === groupKey;
      node.classList.toggle("is-highlighted", match);
      node.classList.toggle("is-dimmed", !match);
    }
    for (const btn of document.querySelectorAll("#pareto-legend .pareto-legend-item")) {
      btn.classList.toggle("is-active", btn.dataset.group === groupKey);
    }
    const sample = PARETO_MODELS.find((x) => (groupKey === "ours" ? x.id === "l3" : x.group === groupKey));
    if (sample && paretoReadout) {
      if (groupKey === "ours") {
        paretoReadout.innerHTML = `<span class="readout-pill pill-coral">Looped-WAM (3.0B)</span> L1–L4 span <strong>1.02–2.00 TFLOPs</strong> &amp; <strong>251–493 ms</strong> at constant <strong>6.63–6.66 GiB VRAM</strong> (peak <strong>92.79%</strong> at L3).`;
      } else {
        paretoReadout.innerHTML = `<span class="readout-pill">Baseline</span> <strong>${sample.name}</strong> (${sample.params}B) · RoboTwin SR: <strong>${sample.sr}%</strong> · Compute: <strong>${sample.flops} TFLOPs</strong> · Latency: <strong>${sample.latency} ms</strong> · VRAM: <strong>${sample.vram}</strong>`;
      }
    }
  }

  function clearParetoHighlight() {
    for (const node of document.querySelectorAll("#pareto-charts .chart-node")) {
      node.classList.remove("is-highlighted", "is-dimmed");
    }
    for (const btn of document.querySelectorAll("#pareto-legend .pareto-legend-item")) {
      btn.classList.remove("is-active");
    }
    hideChartTooltip();
  }

  const paretoLegend = document.querySelector("#pareto-legend");
  if (paretoLegend) {
    paretoLegend.innerHTML = "";
    for (const item of PARETO_LEGEND_ITEMS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pareto-legend-item";
      btn.dataset.group = item.key;
      btn.innerHTML = `<span class="pareto-legend-dot" style="background:${item.color}"></span><span>${item.label}</span>`;
      btn.addEventListener("mouseenter", () => highlightParetoGroup(item.key));
      btn.addEventListener("focus", () => highlightParetoGroup(item.key));
      btn.addEventListener("click", () => highlightParetoGroup(item.key));
      paretoLegend.appendChild(btn);
    }
    const note = document.createElement("span");
    note.className = "pareto-legend-note";
    note.textContent = "Bubble size ∝ Params (B)";
    paretoLegend.appendChild(note);
    paretoLegend.addEventListener("mouseleave", clearParetoHighlight);
  }

  const paretoWrap = document.querySelector("#pareto-charts");
  if (paretoWrap) {
    renderParetoChart("chart-pareto-flops", "flops", 0.8, 95, [1, 2, 5, 10, 20, 50], "FLOPs / action chunk (TFLOPs, log scale)");
    renderParetoChart("chart-pareto-latency", "latency", 180, 2200, [200, 500, 1000, 2000], "Latency / action chunk (ms, log scale)");
    paretoWrap.addEventListener("mouseleave", clearParetoHighlight);
  }

  /* =========================================================
     6e. Figure 4: Interactive Vector Loop Depth Scaling Charts
     ========================================================= */
  const DEPTH_SERIES = [
    { k: 1, libero: 66.25, robotwin: 90.39, steps: 228.48, note: "Fastest single-loop baseline" },
    { k: 2, libero: 69.39, robotwin: 92.49, steps: 222.24, note: "Strong jump across both benchmarks" },
    { k: 3, libero: 70.45, robotwin: 92.79, steps: 220.80, note: "Peak fixed-depth accuracy on both suites" },
    { k: 4, libero: 70.24, robotwin: 92.78, steps: 220.44, note: "Max trained depth · lowest LIBERO mean steps" },
    { k: 5, libero: 69.81, robotwin: 92.69, steps: 221.11, note: "Beyond training depth (mild drift)" },
    { k: 6, libero: 69.66, robotwin: 91.20, steps: 221.59, note: "Extrapolation degradation & step rebound" }
  ];

  const depthReadout = document.querySelector("#depth-readout");
  function renderDepthChart(svgId, key, yMin, yMax, yTicks, adaptiveRef) {
    const svg = document.getElementById(svgId);
    if (!svg) return;
    svg.innerHTML = "";

    const pad = { l: 50, r: 22, t: 24, b: 44 };
    const W = 490;
    const H = 290;
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;

    const mapX = (k) => pad.l + ((k - 1) / 5) * pw;
    const mapY = (v) => pad.t + (1 - (v - yMin) / (yMax - yMin)) * ph;

    // Gradient def
    const defs = svgEl("defs");
    const grad = svgEl("linearGradient", { id: `${svgId}-area`, x1: "0", y1: "0", x2: "0", y2: "1" });
    grad.appendChild(svgEl("stop", { offset: "0%", "stop-color": CHART_PALETTE.adaptive, "stop-opacity": "0.18" }));
    grad.appendChild(svgEl("stop", { offset: "100%", "stop-color": CHART_PALETTE.adaptive, "stop-opacity": "0.01" }));
    defs.appendChild(grad);
    svg.appendChild(defs);

    // Extrapolation shaded region (k > 4)
    const x4 = mapX(4);
    svg.appendChild(svgEl("rect", {
      x: x4,
      y: pad.t,
      width: W - pad.r - x4,
      height: ph,
      fill: CHART_PALETTE.extrapBg,
      opacity: 0.72
    }));
    svg.appendChild(svgEl("text", {
      x: x4 + (W - pad.r - x4) / 2,
      y: pad.t + 14,
      "text-anchor": "middle",
      class: "chart-zone-label"
    }, "Extrapolated (k > 4)"));

    // Horizontal grid & Y ticks
    for (const yv of yTicks) {
      const y = mapY(yv);
      svg.appendChild(svgEl("line", { x1: pad.l, y1: y, x2: W - pad.r, y2: y, stroke: CHART_PALETTE.grid, "stroke-width": 0.9, opacity: 0.85 }));
      svg.appendChild(svgEl("text", { x: pad.l - 9, y: y + 4, "text-anchor": "end", class: "chart-tick" }, `${yv}%`));
    }

    // Trained k=4 vertical dashed line
    svg.appendChild(svgEl("line", { x1: x4, y1: pad.t, x2: x4, y2: H - pad.b, stroke: CHART_PALETTE.divider, "stroke-width": 1.4, "stroke-dasharray": "4 4" }));
    svg.appendChild(svgEl("text", { x: x4 - 6, y: pad.t + 14, "text-anchor": "end", class: "chart-trained-label" }, "Trained ≤ 4"));

    // Optional Adaptive reference line
    if (adaptiveRef) {
      const ya = mapY(adaptiveRef);
      svg.appendChild(svgEl("line", { x1: pad.l, y1: ya, x2: W - pad.r, y2: ya, stroke: CHART_PALETTE.adaptive, "stroke-width": 1.5, "stroke-dasharray": "5 3" }));
      svg.appendChild(svgEl("text", { x: pad.l + 8, y: ya - 5, class: "chart-adaptive-label" }, `Adaptive Gate: ${adaptiveRef}%`));
    }

    // X ticks
    for (const d of DEPTH_SERIES) {
      const x = mapX(d.k);
      svg.appendChild(svgEl("line", { x1: x, y1: pad.t, x2: x, y2: H - pad.b, stroke: CHART_PALETTE.grid, "stroke-width": 0.6, opacity: 0.4 }));
      svg.appendChild(svgEl("line", { x1: x, y1: H - pad.b, x2: x, y2: H - pad.b + 5, stroke: CHART_PALETTE.spine, "stroke-width": 1.1 }));
      svg.appendChild(svgEl("text", { x, y: H - pad.b + 18, "text-anchor": "middle", class: "chart-tick" }, `k = ${d.k}`));
    }

    // Axes
    svg.appendChild(svgEl("line", { x1: pad.l, y1: H - pad.b, x2: W - pad.r, y2: H - pad.b, stroke: CHART_PALETTE.spine, "stroke-width": 1.2 }));
    svg.appendChild(svgEl("line", { x1: pad.l, y1: pad.t, x2: pad.l, y2: H - pad.b, stroke: CHART_PALETTE.spine, "stroke-width": 1.2 }));
    svg.appendChild(svgEl("text", { x: pad.l + pw / 2, y: H - 8, "text-anchor": "middle", class: "chart-axis-label" }, "Recurrent Loop Depth (k)"));

    // Area & Polyline
    const pts = DEPTH_SERIES.map((d) => [mapX(d.k), mapY(d[key])]);
    const areaPath = `M ${pts[0][0]},${H - pad.b} ` + pts.map((p) => `L ${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + ` L ${pts[pts.length - 1][0]},${H - pad.b} Z`;
    svg.appendChild(svgEl("path", { d: areaPath, fill: `url(#${svgId}-area)` }));

    const linePts = pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
    svg.appendChild(svgEl("polyline", { points: linePts, fill: "none", stroke: CHART_PALETTE.adaptive, "stroke-width": 2.6, "stroke-linejoin": "round", "stroke-linecap": "round" }));

    // Interactive Data Points
    DEPTH_SERIES.forEach((d, idx) => {
      const [cx, cy] = pts[idx];
      const isPeak = d.k === 3;
      const g = svgEl("g", { class: "depth-node", "data-k": d.k, tabindex: "0", role: "button", "aria-label": `Loop depth ${d.k}: ${d[key]}%` });
      g.appendChild(svgEl("circle", { cx, cy, r: 16, fill: "transparent" }));
      g.appendChild(svgEl("circle", {
        cx,
        cy,
        r: isPeak ? 6.5 : 5.2,
        fill: d.k > 4 ? CHART_PALETTE.fixed : CHART_PALETTE.adaptive,
        stroke: "#ffffff",
        "stroke-width": 2,
        class: "depth-dot"
      }));
      const labelDx = d.k === 1 ? 8 : (d.k === 6 ? -4 : 0);
      const labelDy = d.k === 1 ? 4 : (d.k === 4 || d.k === 5 || d.k === 6 ? 18 : -11);
      const labelAnchor = d.k === 1 ? "start" : (d.k === 6 ? "end" : "middle");
      g.appendChild(svgEl("text", {
        x: cx + labelDx,
        y: cy + labelDy,
        "text-anchor": labelAnchor,
        class: isPeak ? "chart-point-label is-ours" : "chart-point-label"
      }, d[key].toFixed(2)));

      const activate = (evt) => {
        highlightDepth(d.k);
        showChartTooltip(
          `<div class="tt-head"><strong>Loop Depth k = ${d.k}</strong><span class="tt-score">${d[key].toFixed(2)}%</span></div>
           <div class="tt-meta">
             <span>LIBERO-Plus: <b>${d.libero.toFixed(2)}%</b> · RoboTwin: <b>${d.robotwin.toFixed(2)}%</b></span>
             <span>LIBERO Mean Steps: <b>${d.steps.toFixed(2)}</b></span>
             <span class="tt-note">${d.note}</span>
           </div>`,
          evt
        );
      };
      g.addEventListener("mouseenter", activate);
      g.addEventListener("mousemove", positionChartTooltip);
      g.addEventListener("focus", activate);
      g.addEventListener("click", activate);
      g.addEventListener("mouseleave", hideChartTooltip);
      g.addEventListener("blur", hideChartTooltip);
      svg.appendChild(g);
    });
  }

  function highlightDepth(k) {
    const d = DEPTH_SERIES.find((x) => x.k === k);
    if (!d) return;
    for (const node of document.querySelectorAll("#depth-charts .depth-node")) {
      node.classList.toggle("is-highlighted", Number(node.dataset.k) === k);
    }
    if (depthReadout) {
      const pill = d.k > 4 ? '<span class="readout-pill pill-coral">Extrapolated</span>' : '<span class="readout-pill pill-cobalt">Trained Range</span>';
      depthReadout.innerHTML = `${pill} <strong>Depth k = ${d.k}</strong> · LIBERO-Plus: <strong>${d.libero.toFixed(2)}%</strong> · RoboTwin 2.0: <strong>${d.robotwin.toFixed(2)}%</strong> · Mean Episode Steps: <strong>${d.steps.toFixed(2)}</strong> — ${d.note}`;
    }
  }

  const depthWrap = document.querySelector("#depth-charts");
  if (depthWrap) {
    renderDepthChart("chart-depth-libero", "libero", 65, 72.5, [66, 68, 70, 72], 71.47);
    renderDepthChart("chart-depth-robotwin", "robotwin", 89.5, 93.8, [90, 91, 92, 93], null);
    depthWrap.addEventListener("mouseleave", hideChartTooltip);
  }

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  /* =========================================================
     7. BibTeX Copy Action
     ========================================================= */
  const copyButton = document.querySelector("#copy-citation");
  const copyLabel = document.querySelector("#copy-label");
  const bibtex = document.querySelector("#bibtex");
  const copyStatus = document.querySelector("#copy-status");

  if (copyButton && bibtex && copyStatus) {
    const originalLabel = copyLabel ? copyLabel.textContent : copyButton.textContent;
    let feedbackTimeout;
    copyButton.hidden = false;

    copyButton.addEventListener("click", async () => {
      clearTimeout(feedbackTimeout);
      copyButton.classList.remove("is-copied");
      if (copyLabel) copyLabel.textContent = originalLabel;

      try {
        await navigator.clipboard.writeText(bibtex.textContent.trim());
        copyButton.classList.add("is-copied");
        if (copyLabel) copyLabel.textContent = "Copied";
        copyStatus.textContent = "BibTeX copied to your clipboard.";
      } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(bibtex);
        selection.removeAllRanges();
        selection.addRange(range);
        copyStatus.textContent = "BibTeX selected. Press Ctrl/Cmd + C to copy.";
      }

      feedbackTimeout = setTimeout(() => {
        copyButton.classList.remove("is-copied");
        if (copyLabel) copyLabel.textContent = originalLabel;
        copyStatus.textContent = "";
      }, 5000);
    });
  }

  /* =========================================================
     8. Subtle Scroll-Reveal Animations
     ========================================================= */
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    for (const el of revealEls) observer.observe(el);
  } else {
    for (const el of revealEls) el.classList.add("is-revealed");
  }
})();
