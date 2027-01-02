/**
 * AIEDTech Research Forum — Command Palette (Cmd+K / Ctrl+K)
 * Dynamically synced with assets/data/papers.json, with BibTeX / APA / RIS export.
 */
(function () {
    "use strict";

    const pathname = window.location.pathname.replace(/\\/g, "/");
    const isSubdir = /\/(papers|news)\/[^/]*$/.test(pathname);
    const BASE = isSubdir ? "../" : "";

    const STATIC_ITEMS = [
        {
            type: "Upcoming Project • Solo Author",
            title: "SocraticGuard: Dual-Axis Neuro-Symbolic Guardrail Runtime",
            meta: "Md Shakib Hasan (solo) • OpenAI-compatible proxy & Python SDK • SymPy/Z3, AST sandbox, CEGTR & Audit Receipts",
            keywords: "socraticguard guardrail tutor sympy z3 ast sandbox cegtr openai proxy sdk python upcoming shakib",
            url: BASE + "papers/paper-socraticguard.html"
        },
        {
            type: "Open-Source Software • Swift 6",
            title: "ResearchPulse — Academic Research Pipeline Tracker",
            meta: "macOS 14+ Swift 6 / SwiftUI • Metadata-only GitHub sync, BYOK Gemini/DeepSeek & Chromium MV3 extension (MIT)",
            keywords: "researchpulse open-source software macos swift swiftui manuscript tracker github sync mv3 chrome extension gemini deepseek",
            url: "https://github.com/iskb-official/ResearchPulse"
        },
        {
            type: "Open-Source Software • v1.2.1",
            title: "LumaEdge — Screen-Sync & Ambient ARGB Controller",
            meta: "macOS (Apple Silicon & Intel) & Python • 5–60 FPS ScreenCaptureKit, FFT sound sync & USB CDC LEDs (MIT)",
            keywords: "lumaedge open-source software macos dmg argb led screen sync screencapturekit python audio usb cdc",
            url: "https://github.com/iskb-official/lumaedge"
        },
        {
            type: "Open-Source Software • v1.0.1",
            title: "PulseEQ — System Audio Equalizer for Apple Silicon macOS",
            meta: "macOS 14.2+ • CoreAudio Process Tap + DfxDsp 32-bit float engine, 10–31 band EQ & 31 presets (AGPL-3.0)",
            keywords: "pulseeq open-source software macos apple silicon audio equalizer eq dsp coreaudio process tap fxsound dmg",
            url: "https://github.com/iskb-official/PulseEQ"
        },
        {
            type: "Agent Skill • v1.0.0",
            title: "ScholarOutreach — Cross-Agent AI Skill for Graduate Outreach",
            meta: "Claude Code, Codex, Antigravity, Cursor, Gemini CLI, OpenCode • CSC, DAAD, MEXT, Erasmus Mundus, GKS & Fulbright (MIT)",
            keywords: "scholaroutreach skill agent skills claude code codex antigravity cursor gemini cli opencode phd masters scholarship csc daad mext erasmus gks fulbright open-source",
            url: "https://github.com/iskb-official/ScholarOutreach"
        },
        {
            type: "Framework",
            title: "Neuro-Symbolic Didactic Transposition (NSDT)",
            meta: "Four-phase architecture mapping expert knowledge to verifiable tutoring steps via State-Transform Graphs & FOL",
            keywords: "nsdt framework state transform graph first order logic verification",
            url: BASE + "publications.html"
        },
        {
            type: "Framework",
            title: "StrucIn-X Expert Diagnostic Pipeline",
            meta: "Structural invariance-based Explainable AI (XAI) for zero-shot Atomic Skill Failure (ASF) identification",
            keywords: "strucin-x xai atomic skill failure zero-shot math diagnostics",
            url: BASE + "publications.html"
        },
        {
            type: "Researcher • CV",
            title: "Md Shakib Hasan (韩文韬) — Curriculum Vitae",
            meta: "Lead Researcher & M.S. Student • Central China Normal University (CCNU)",
            keywords: "shakib han wentao cv resume ccnu cwnu biography",
            url: BASE + "shakib.html",
            pdf: BASE + "assets/CV.pdf"
        },
        {
            type: "Researcher • CV",
            title: "Mst Mosaddeka Naher Jabe — Curriculum Vitae",
            meta: "Software Engineering Researcher • China West Normal University (CWNU)",
            keywords: "jabe cv resume cwnu software engineering",
            url: BASE + "jabe.html",
            pdf: BASE + "assets/Jabe.pdf"
        },
        {
            type: "Researcher • Profile",
            title: "Aiman Iftikhar — Junior Research Member",
            meta: "M.Sc. in Computer Technology • Central China Normal University (CCNU) • AI, HCI, VR & ASD Support",
            keywords: "aiman iftikhar junior research member ccnu computer technology hci vr asd autism edtech",
            url: BASE + "aiman.html",
            pdf: BASE + "assets/aiman_cv.pdf"
        },
        {
            type: "Collaborator • CV",
            title: "Farman Ali Pirzado — Curriculum Vitae",
            meta: "Ph.D. Student & Researcher • Tecnológico de Monterrey",
            keywords: "pirzado farman monterrey genai computing education",
            url: BASE + "pirzado.html",
            pdf: BASE + "assets/Pirzado.pdf"
        },
        {
            type: "Page",
            title: "About AIEDTech Research Forum",
            meta: "Charter, institutional hubs (CCNU & CWNU), and IEEE affiliations",
            keywords: "about mission vision ccnu ieee",
            url: BASE + "about.html"
        },
        {
            type: "Page",
            title: "Research & Publications Archive",
            meta: "Complete indexed bibliography, analytics, and open-source releases",
            keywords: "publications papers bibliography archive",
            url: BASE + "publications.html"
        },
        {
            type: "Page",
            title: "Contact & Collaboration Desk",
            meta: "Direct inquiries, dataset requests, and research partnerships",
            keywords: "contact email collaboration dataset inquiry",
            url: BASE + "contact.html"
        },
        {
            type: "Page",
            title: "Frequently Asked Questions (FAQs)",
            meta: "Research scope, open-source datasets, and student participation",
            keywords: "faq questions help datasets",
            url: BASE + "faqs.html"
        }
    ];

    let indexItems = STATIC_ITEMS.slice();
    let filteredItems = indexItems.slice();
    let selectedIndex = 0;

    function buildRIS(entry) {
        const ty = entry.category === "conference" ? "CONF" : (entry.category === "software" ? "COMP" : "JOUR");
        const lines = ["TY  - " + ty, "TI  - " + (entry.title || "")];
        (entry.authors || []).forEach(function (a) { lines.push("AU  - " + a); });
        const yrMatch = String(entry.date || entry.year || "").match(/\d{4}/);
        if (yrMatch) lines.push("PY  - " + yrMatch[0]);
        if (entry.venue) lines.push("JO  - " + entry.venue);
        if (entry.doi) lines.push("DO  - " + entry.doi);
        if (entry.publisherUrl) lines.push("UR  - " + entry.publisherUrl);
        lines.push("ER  - ");
        return lines.join("\n");
    }

    function escapeHtml(s) {
        return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    function resolveUrl(href) {
        if (!href) return "";
        if (/^https?:\/\//i.test(href)) return href;
        return BASE + href;
    }

    function hydrateFromJSON() {
        const data = window.AIEDTechData;
        if (data && Array.isArray(data.entries)) {
            applyEntries(data.entries);
            return;
        }
        fetch(BASE + "assets/data/papers.json")
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (json) {
                if (json && Array.isArray(json.entries)) {
                    window.AIEDTechData = json;
                    applyEntries(json.entries);
                }
            })
            .catch(function () { /* keep static fallback */ });
    }

    function applyEntries(entries) {
        const mapped = entries.map(function (e) {
            return {
                type: "Paper • " + (e.statusLabel || e.category),
                title: e.title,
                meta: (e.authors || []).join(", ") + " • " + (e.venue || "") + (e.doi ? " • DOI: " + e.doi : ""),
                keywords: e.keywords || "",
                url: resolveUrl(e.url),
                pdf: e.pdf ? resolveUrl(e.pdf) : null,
                apa: e.apa || null,
                bibtex: e.bibtex || null,
                ris: buildRIS(e)
            };
        });
        indexItems = mapped.concat(STATIC_ITEMS);
        const input = document.getElementById("lab-cmd-input");
        filterItems(input ? input.value : "");
    }

    function filterItems(query) {
        const q = (query || "").toLowerCase().trim();
        selectedIndex = 0;
        if (!q) {
            filteredItems = indexItems.slice();
        } else {
            filteredItems = indexItems.filter(function (item) {
                const hay = (item.title + " " + item.meta + " " + item.keywords + " " + item.type).toLowerCase();
                return hay.indexOf(q) !== -1;
            });
        }
        renderResults();
    }

    function createModal() {
        if (document.getElementById("lab-cmd-backdrop")) return;
        const backdrop = document.createElement("div");
        backdrop.id = "lab-cmd-backdrop";
        backdrop.setAttribute("role", "dialog");
        backdrop.setAttribute("aria-modal", "true");
        backdrop.setAttribute("aria-label", "AIEDTech Archive Search");

        backdrop.innerHTML = `
            <div id="lab-cmd-modal">
                <div class="cmd-input-row">
                    <i class="fas fa-search"></i>
                    <input type="text" id="lab-cmd-input" placeholder="Search papers, DOIs, frameworks (NSDT, StrucIn-X, ALM), or CVs..." autocomplete="off" />
                    <button type="button" class="cmd-esc-badge" id="lab-cmd-close">ESC</button>
                </div>
                <div id="lab-cmd-results"></div>
                <div class="cmd-footer">
                    <span>&uarr;&darr; Navigate · Enter Open · Esc Close</span>
                    <button type="button" class="cmd-download-bib" id="lab-download-all-bib">Export All BibTeX (.bib)</button>
                </div>
            </div>
        `;
        document.body.appendChild(backdrop);

        backdrop.addEventListener("click", function (e) {
            if (e.target === backdrop) closePalette();
        });
        document.getElementById("lab-cmd-close").addEventListener("click", closePalette);

        const input = document.getElementById("lab-cmd-input");
        input.addEventListener("input", function () { filterItems(input.value); });
        input.addEventListener("keydown", function (e) {
            if (e.key === "ArrowDown") {
                e.preventDefault();
                if (filteredItems.length) {
                    selectedIndex = (selectedIndex + 1) % filteredItems.length;
                    renderResults();
                }
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                if (filteredItems.length) {
                    selectedIndex = (selectedIndex - 1 + filteredItems.length) % filteredItems.length;
                    renderResults();
                }
            } else if (e.key === "Enter") {
                e.preventDefault();
                if (filteredItems[selectedIndex]) {
                    const targetUrl = filteredItems[selectedIndex].url;
                    if (/^https?:\/\//i.test(targetUrl)) {
                        window.open(targetUrl, "_blank", "noopener,noreferrer");
                    } else {
                        window.location.href = targetUrl;
                    }
                }
            } else if (e.key === "Escape") {
                closePalette();
            }
        });

        document.getElementById("lab-download-all-bib").addEventListener("click", function () {
            const allBib = indexItems.filter(function (i) { return Boolean(i.bibtex); }).map(function (i) { return i.bibtex; }).join("\n\n");
            if (!allBib) return;
            const blob = new Blob([allBib], { type: "text/plain;charset=utf-8" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = "AIEDTech_Research_Forum.bib";
            a.click();
            URL.revokeObjectURL(a.href);
        });

        renderResults();
    }

    function renderResults() {
        const container = document.getElementById("lab-cmd-results");
        if (!container) return;
        if (!filteredItems.length) {
            container.innerHTML = `<div class="cmd-empty">No matching papers, frameworks, or profiles found.</div>`;
            return;
        }
        container.innerHTML = filteredItems.map(function (item, idx) {
            const sel = idx === selectedIndex ? " selected" : "";
            const isExt = /^https?:\/\//i.test(item.url);
            const extAttrs = isExt ? ` target="_blank" rel="noopener noreferrer"` : "";
            return `
                <div class="cmd-item${sel}" data-url="${escapeHtml(item.url)}" data-idx="${idx}">
                    <div class="cmd-item-type">${escapeHtml(item.type)}</div>
                    <div class="cmd-item-title">${escapeHtml(item.title)}</div>
                    <div class="cmd-item-meta">${escapeHtml(item.meta)}</div>
                    <div class="cmd-item-actions">
                        <a href="${escapeHtml(item.url)}"${extAttrs} class="cmd-mini-btn">Open${isExt ? " ↗" : ""}</a>
                        ${item.pdf ? `<a href="${escapeHtml(item.pdf)}" target="_blank" rel="noopener noreferrer" class="cmd-mini-btn">PDF</a>` : ""}
                        ${item.bibtex ? `<button type="button" class="cmd-mini-btn" data-copy-type="bibtex" data-idx="${idx}">BibTeX</button>` : ""}
                        ${item.apa ? `<button type="button" class="cmd-mini-btn" data-copy-type="apa" data-idx="${idx}">APA</button>` : ""}
                        ${item.ris ? `<button type="button" class="cmd-mini-btn" data-copy-type="ris" data-idx="${idx}">RIS</button>` : ""}
                    </div>
                </div>
            `;
        }).join("");

        container.querySelectorAll(".cmd-item").forEach(function (el) {
            el.addEventListener("click", function (e) {
                if (e.target.closest("button") || e.target.closest("a")) return;
                const targetUrl = el.getAttribute("data-url");
                if (/^https?:\/\//i.test(targetUrl)) {
                    window.open(targetUrl, "_blank", "noopener,noreferrer");
                } else {
                    window.location.href = targetUrl;
                }
            });
        });

        container.querySelectorAll("button[data-copy-type]").forEach(function (btn) {
            btn.addEventListener("click", function (e) {
                e.stopPropagation();
                const idx = parseInt(btn.getAttribute("data-idx"), 10);
                const type = btn.getAttribute("data-copy-type");
                const item = filteredItems[idx];
                const text = item ? item[type] : null;
                if (!text || !navigator.clipboard) return;
                navigator.clipboard.writeText(text).then(function () {
                    const orig = btn.textContent;
                    btn.textContent = "Copied";
                    btn.classList.add("copied");
                    setTimeout(function () {
                        btn.textContent = orig;
                        btn.classList.remove("copied");
                    }, 1600);
                });
            });
        });

        const active = container.querySelector(".cmd-item.selected");
        if (active) active.scrollIntoView({ block: "nearest" });
    }

    function openPalette() {
        createModal();
        const backdrop = document.getElementById("lab-cmd-backdrop");
        const input = document.getElementById("lab-cmd-input");
        backdrop.classList.add("open");
        document.body.style.overflow = "hidden";
        setTimeout(function () { input.focus(); }, 20);
    }

    function closePalette() {
        const backdrop = document.getElementById("lab-cmd-backdrop");
        if (backdrop) backdrop.classList.remove("open");
        document.body.style.overflow = "";
    }

    window.openLabPalette = openPalette;

    function bindTrigger() {
        const btn = document.getElementById("nav-cmd-trigger");
        if (btn && !btn.dataset.cmdBound) {
            btn.dataset.cmdBound = "1";
            btn.addEventListener("click", openPalette);
        }
    }

    document.addEventListener("keydown", function (e) {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            const backdrop = document.getElementById("lab-cmd-backdrop");
            if (backdrop && backdrop.classList.contains("open")) {
                closePalette();
            } else {
                openPalette();
            }
        }
    });

    function init() {
        bindTrigger();
        createModal();
        hydrateFromJSON();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
