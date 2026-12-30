/**
 * AIEDTech Research Forum — Theme Switcher & Live Lab Telemetry
 * Pure vanilla JS module. Theme tokens live in assets/css/lab-core.css.
 */
(function () {
    "use strict";

    const STORAGE_KEY = "aiedtech-theme";

    // Sync saved theme immediately
    try {
        if (localStorage.getItem(STORAGE_KEY) === "dark") {
            document.documentElement.setAttribute("data-theme", "dark");
        }
    } catch (e) { /* storage disabled */ }

    const SUN_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`;
    const MOON_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

    function isZhMode() {
        return document.documentElement.getAttribute("data-lang") === "zh" ||
            (document.documentElement.getAttribute("lang") || "").toLowerCase().indexOf("zh") === 0;
    }

    function updateToggleUI(btn) {
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        const zh = isZhMode();
        const label = isDark ? (zh ? "纸感" : "Paper") : (zh ? "深色" : "Dark");
        btn.innerHTML = isDark
            ? `${SUN_SVG}<span class="theme-btn-label">${label}</span>`
            : `${MOON_SVG}<span class="theme-btn-label">${label}</span>`;
        btn.setAttribute("title", isDark
            ? (zh ? "切换至典藏纸感模式" : "Switch to Archival Ivory Mode")
            : (zh ? "切换至曜石深色模式" : "Switch to Obsidian Dark Mode"));
        btn.setAttribute("aria-pressed", isDark ? "true" : "false");
    }

    function bindThemeToggle() {
        const btn = document.getElementById("nav-theme-toggle");
        if (!btn || btn.dataset.themeBound) return;
        btn.dataset.themeBound = "1";
        updateToggleUI(btn);
        btn.addEventListener("click", function () {
            const isDark = document.documentElement.getAttribute("data-theme") === "dark";
            if (isDark) {
                document.documentElement.removeAttribute("data-theme");
                try { localStorage.setItem(STORAGE_KEY, "light"); } catch (e) {}
            } else {
                document.documentElement.setAttribute("data-theme", "dark");
                try { localStorage.setItem(STORAGE_KEY, "dark"); } catch (e) {}
            }
            updateToggleUI(btn);
        });
        document.addEventListener("aiedtech:langchange", function () {
            updateToggleUI(btn);
        });
    }

    function formatWuhanTime() {
        try {
            return new Intl.DateTimeFormat("en-GB", {
                timeZone: "Asia/Shanghai",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false
            }).format(new Date()) + " CST";
        } catch (e) {
            return "UTC+8";
        }
    }

    function timeAgo(isoDate) {
        const diffSec = Math.max(1, Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000));
        if (diffSec < 3600) return Math.floor(diffSec / 60) + "m ago";
        if (diffSec < 86400) return Math.floor(diffSec / 3600) + "h ago";
        return Math.floor(diffSec / 86400) + "d ago";
    }

    function initTelemetry() {
        const strip = document.querySelector(".masthead-bar");
        if (!strip) return;

        let cluster = document.getElementById("lab-telemetry-cluster");
        if (!cluster) {
            cluster = document.createElement("span");
            cluster.id = "lab-telemetry-cluster";
            cluster.className = "lab-live-telemetry";
            strip.appendChild(cluster);
        }

        cluster.innerHTML = `
            <span class="telemetry-pill" title="Local Laboratory Time — Wuhan, China (UTC+8)">
                <span class="telemetry-pulse"></span>
                <span id="wuhan-clock">${formatWuhanTime()}</span>
            </span>
            <span id="gh-telemetry-slot" style="display:none;"></span>
        `;

        setInterval(function () {
            const clockEl = document.getElementById("wuhan-clock");
            if (clockEl) clockEl.textContent = formatWuhanTime();
        }, 1000);

        const CACHE_KEY = "aiedtech-gh-latest";
        try {
            const cached = sessionStorage.getItem(CACHE_KEY);
            if (cached) {
                const parsed = JSON.parse(cached);
                if (Date.now() - parsed.ts < 900000) {
                    renderGitHub(parsed.repo);
                    return;
                }
            }
        } catch (e) {}

        fetch("https://api.github.com/users/iskb-official/repos?sort=pushed&per_page=1", {
            headers: { "Accept": "application/vnd.github.v3+json" }
        })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (repos) {
                if (Array.isArray(repos) && repos.length > 0) {
                    const latest = {
                        name: repos[0].name,
                        url: repos[0].html_url,
                        pushed_at: repos[0].pushed_at
                    };
                    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), repo: latest })); } catch (e) {}
                    renderGitHub(latest);
                }
            })
            .catch(function () { /* offline or rate-limited */ });
    }

    function renderGitHub(repo) {
        const slot = document.getElementById("gh-telemetry-slot");
        if (!slot || !repo) return;
        slot.style.display = "inline";
        slot.innerHTML = `GIT: <a href="${repo.url}" target="_blank" rel="noopener noreferrer" class="telemetry-gh-link">${repo.name}</a> (${timeAgo(repo.pushed_at)})`;
    }

    function init() {
        bindThemeToggle();
        initTelemetry();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
