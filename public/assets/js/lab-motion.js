/**
 * AIEDTech Research Forum — Motion, Navigation, Scroll Progress & Hero Schematic
 * Pure vanilla JavaScript (zero jQuery dependency).
 */
(function () {
    "use strict";

    // 1. Mobile Navigation Drawer
    function initMobileNav() {
        const toggleBtn = document.getElementById("mobile-toggle");
        const mobileMenu = document.getElementById("mobile-menu");
        if (!toggleBtn || !mobileMenu) return;

        function setOpen(open) {
            toggleBtn.classList.toggle("active", open);
            toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
            mobileMenu.classList.toggle("active", open);
            document.body.style.overflow = open ? "hidden" : "";
        }

        toggleBtn.addEventListener("click", function () {
            setOpen(!mobileMenu.classList.contains("active"));
        });

        mobileMenu.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                setOpen(false);
            });
        });

        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && mobileMenu.classList.contains("active")) {
                setOpen(false);
            }
        });
    }

    // 2. Sticky Header Scroll Elevation & Reading Progress Bar
    function initScrollChrome() {
        const header = document.querySelector(".lab-header");
        let progress = document.getElementById("lab-reading-progress");
        if (!progress) {
            progress = document.createElement("div");
            progress.id = "lab-reading-progress";
            document.body.appendChild(progress);
        }

        let ticking = false;
        function update() {
            const scrollY = window.scrollY || window.pageYOffset || 0;
            if (header) {
                header.classList.toggle("is-scrolled", scrollY > 12);
            }
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
            progress.style.width = pct.toFixed(2) + "%";
            ticking = false;
        }

        window.addEventListener("scroll", function () {
            if (!ticking) {
                window.requestAnimationFrame(update);
                ticking = true;
            }
        }, { passive: true });
        update();
    }

    // 3. IntersectionObserver Scroll Reveals
    function initScrollReveals() {
        const nodes = document.querySelectorAll(".reveal");
        if (!nodes.length) return;

        const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (prefersReduced || !("IntersectionObserver" in window)) {
            nodes.forEach(function (el) { el.classList.add("is-visible"); });
            return;
        }

        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });

        nodes.forEach(function (el) { observer.observe(el); });

        // Safety fallback: ensure elements never stay stuck invisible
        window.addEventListener("scroll", function () {
            document.querySelectorAll(".reveal:not(.is-visible)").forEach(function (el) {
                const r = el.getBoundingClientRect();
                if (r.top < window.innerHeight + 60) el.classList.add("is-visible");
            });
        }, { passive: true });
    }

    // 4. Smooth Eased Metric Counters
    function initCounters() {
        const counters = document.querySelectorAll(".counter[data-target]");
        if (!counters.length) return;

        const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (prefersReduced || !("IntersectionObserver" in window)) {
            counters.forEach(function (c) { c.textContent = c.getAttribute("data-target"); });
            return;
        }

        function animateCounter(el) {
            const target = parseFloat(el.getAttribute("data-target"));
            const duration = 1100;
            const start = performance.now();
            function tick(now) {
                const t = Math.min(1, (now - start) / duration);
                const eased = 1 - Math.pow(1 - t, 3);
                el.textContent = String(Math.round(eased * target));
                if (t < 1) {
                    requestAnimationFrame(tick);
                } else {
                    el.textContent = String(target);
                }
            }
            requestAnimationFrame(tick);
        }

        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.25 });

        counters.forEach(function (c) { observer.observe(c); });
    }

    // 5. Interactive Hero Neuro-Symbolic Verification Schematic
    function initHeroSchematic() {
        const svg = document.getElementById("hero-schematic-svg");
        const caption = document.getElementById("hero-schematic-caption");
        if (!svg || !caption) return;

        const DETAILS = {
            neural: "<strong>01 / NEURAL PROPOSAL:</strong> Candidate reasoning step, sensor trace, or tutor utterance generated by LLM, 1D-CNN, or Spiking Neural Network.",
            stg: "<strong>02 / STATE-TRANSFORM GRAPH:</strong> Structural parser binds variables, physical units, and MRBench taxonomy primitives before downstream inference.",
            z3: "<strong>03 / Z3 SYMBOLIC GUARDRAIL:</strong> Deterministic SMT solver enforces causal ordering and blocks unbound numeric shortcuts or premature answer leaks.",
            scaffold: "<strong>04 / PEDAGOGICAL SCAFFOLD:</strong> Verified, SHAP-inspectable micro-intervention returned to the learner on edge hardware in ~116 ms."
        };

        const nodes = svg.querySelectorAll(".hs-node[data-stage]");
        function activate(stage) {
            nodes.forEach(function (n) {
                n.classList.toggle("active", n.getAttribute("data-stage") === stage);
            });
            if (DETAILS[stage]) caption.innerHTML = DETAILS[stage];
        }

        nodes.forEach(function (node) {
            const stage = node.getAttribute("data-stage");
            node.addEventListener("mouseenter", function () { activate(stage); });
            node.addEventListener("click", function () { activate(stage); });
            node.addEventListener("focus", function () { activate(stage); });
        });
    }

    // 6. News Category Filter (index.html — re-binds safely even after JSON hydration)
    function initNewsFilters() {
        const buttons = document.querySelectorAll(".news-controls .tab-btn[data-filter]");
        if (!buttons.length) return;

        buttons.forEach(function (btn) {
            btn.addEventListener("click", function () {
                buttons.forEach(function (b) { b.classList.remove("active"); });
                btn.classList.add("active");
                const filter = btn.getAttribute("data-filter");
                document.querySelectorAll("#news-feed-list .log-row").forEach(function (row) {
                    const cat = row.getAttribute("data-category");
                    row.style.display = (filter === "all" || filter === cat) ? "" : "none";
                });
            });
        });
    }

    // 7. Generic Copy Buttons (for static HTML pages)
    function initCopyButtons() {
        document.querySelectorAll(".copy-btn[data-citation], .citation-copy-btn[data-citation]").forEach(function (btn) {
            if (btn.dataset.motionBound) return;
            btn.dataset.motionBound = "1";
            btn.addEventListener("click", function (e) {
                e.preventDefault();
                const text = btn.getAttribute("data-citation");
                if (!text || !navigator.clipboard) return;
                navigator.clipboard.writeText(text).then(function () {
                    const orig = btn.textContent;
                    btn.textContent = "Copied";
                    btn.classList.add("copied");
                    setTimeout(function () {
                        btn.textContent = orig;
                        btn.classList.remove("copied");
                    }, 1800);
                });
            });
        });
    }

    function boot() {
        initMobileNav();
        initScrollChrome();
        initScrollReveals();
        initCounters();
        initHeroSchematic();
        initNewsFilters();
        initCopyButtons();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();
