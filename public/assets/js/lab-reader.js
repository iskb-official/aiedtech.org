/**
 * AIEDTech Research Forum — Full-Page Archival PDF Reader (/reader.html?file=...)
 * Renders PDFs onto HiDPI PDF.js canvases with a structured left bibliographic menu,
 * native browser Back navigation, theme sync, and responsive mobile drawer/dock.
 */
(function () {
    "use strict";

    const THEME_KEY = "aiedtech-theme";
    const PDFJS_SRC = "assets/vendor/pdfjs/pdf.min.js";
    const PDFJS_WORKER = "assets/vendor/pdfjs/pdf.worker.min.js";
    const PAPERS_JSON = "assets/data/papers.json";
    const ZOOM_STEPS = [0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.5];

    const SUN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
    const MOON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

    const CV_METADATA = {
        "assets/cv.pdf": {
            badge: "CV",
            statusLabel: "Curriculum Vitae",
            id: "CV-EN",
            title: "Md Shakib Hasan — Curriculum Vitae (English)",
            authors: ["Md Shakib Hasan (韩文韬)"],
            year: "2026",
            venue: "Faculty of AI in Education, Central China Normal University (CCNU)",
            summary: "Academic dossier covering neuro-symbolic AIED research, peer-reviewed publications, embedded systems experience, scholarships, and technical stack.",
            keywordsList: ["AIED", "Neuro-Symbolic AI", "XAI", "ORCID: 0009-0005-1243-074X"],
            url: "shakib.html",
            publisherUrl: "https://orcid.org/0009-0005-1243-074X"
        },
        "assets/cv_zh.pdf": {
            badge: "CV · 中文",
            statusLabel: "个人简历",
            id: "CV-ZH",
            title: "韩文韬 (Md Shakib Hasan) — 中文学术简历",
            authors: ["韩文韬 (Md Shakib Hasan)"],
            year: "2026",
            venue: "华中师范大学 人工智能教育学部",
            summary: "涵盖神经符号教育人工智能、可解释性机器学习、嵌入式边缘系统、代表性论文与科研经历的中文学术简历。",
            keywordsList: ["人工智能教育", "神经符号AI", "华中师范大学"],
            url: "shakibcn.html",
            publisherUrl: "https://orcid.org/0009-0005-1243-074X"
        },
        "assets/jabe.pdf": {
            badge: "CV",
            statusLabel: "Curriculum Vitae",
            id: "CV-JABE",
            title: "Mst Mosaddeka Naher Jabe — Curriculum Vitae",
            authors: ["Mst Mosaddeka Naher Jabe"],
            year: "2026",
            venue: "China West Normal University (CWNU)",
            summary: "Academic profile covering software engineering, real-time pedagogical tutor evaluation, comparative AI governance, and explainable diagnostics.",
            keywordsList: ["Software Engineering", "AI Governance", "XAI", "ORCID: 0009-0000-1686-3765"],
            url: "jabe.html",
            publisherUrl: "https://orcid.org/0009-0000-1686-3765"
        },
        "assets/aiman_cv.pdf": {
            badge: "CV",
            statusLabel: "Curriculum Vitae",
            id: "CV-AIMAN",
            title: "Aiman Iftikhar — Curriculum Vitae",
            authors: ["Aiman Iftikhar"],
            year: "2026",
            venue: "Central China Normal University (CCNU), Wuhan",
            summary: "Junior Research Member dossier covering AI, Human-Computer Interaction (HCI), Virtual Reality (VR), visual attention, and adaptive educational technologies for children with ASD.",
            keywordsList: ["AI", "HCI", "Virtual Reality", "ASD Support", "ORCID: 0009-0002-5243-5500"],
            url: "aiman.html",
            publisherUrl: "https://orcid.org/0009-0002-5243-5500"
        },
        "assets/pirzado.pdf": {
            badge: "CV",
            statusLabel: "Curriculum Vitae",
            id: "CV-PIRZADO",
            title: "Farman Ali Pirzado — Curriculum Vitae",
            authors: ["Farman Ali Pirzado"],
            year: "2026",
            venue: "Tecnológico de Monterrey",
            summary: "Researcher CV covering generative AI in computing education, empirical learning analytics, and collaborative publications.",
            keywordsList: ["GenAI", "Computing Education", "Learning Analytics"],
            url: "pirzado.html"
        }
    };

    let pdfjsPromise = null;
    let activePdfDoc = null;
    let totalPages = 0;
    let currentPage = 1;
    let zoomMode = "fit";
    let zoomMultiplier = 1.0;
    let basePageSize = null;
    let pageRenderTasks = new Map();
    let pageRenderedScale = new Map();
    let renderObserver = null;
    let resizeTimer = null;

    function escapeHtml(s) {
        return String(s || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function sanitizeFilePath(raw) {
        if (!raw) return "";
        const trimmed = String(raw).trim();
        if (!trimmed) return "";
        if (/^(https?:|javascript:|data:|vbscript:|\/\/)/i.test(trimmed)) return "";
        const clean = trimmed.replace(/\\/g, "/").replace(/^\/+/, "");
        if (clean.indexOf("..") !== -1) return "";
        if (!/\.pdf$/i.test(clean)) return "";
        if (!/^[a-zA-Z0-9._\-\/ ]+$/.test(clean)) return "";
        return clean;
    }

    function isMobileView() {
        return window.innerWidth <= 900;
    }

    function authorHref(name) {
        const s = String(name || "");
        if (/Hasan|韩文韬/i.test(s)) return "shakib.html";
        if (/Jabe|Mosaddeka/i.test(s)) return "jabe.html";
        if (/Iftikhar|Aiman/i.test(s)) return "aiman.html";
        if (/Pirzado/i.test(s)) return "pirzado.html";
        return "";
    }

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

    function parseKeywords(meta) {
        if (Array.isArray(meta.keywordsList) && meta.keywordsList.length) {
            return meta.keywordsList.filter(Boolean);
        }
        if (Array.isArray(meta.keywords) && meta.keywords.length) {
            return meta.keywords.filter(Boolean);
        }
        const s = String(meta.keywords || "").trim();
        if (s && s.indexOf(",") !== -1) {
            return s.split(",").map(function (k) { return k.trim(); }).filter(Boolean);
        }
        return [];
    }

    function copyText(text, btn, defaultLabel) {
        if (!text) return;
        function markCopied() {
            if (!btn) return;
            const prev = defaultLabel || btn.textContent;
            btn.classList.add("copied");
            btn.textContent = "Copied";
            setTimeout(function () {
                btn.classList.remove("copied");
                btn.textContent = prev;
            }, 1500);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(markCopied).catch(function () {
                fallbackCopy(text);
                markCopied();
            });
        } else {
            fallbackCopy(text);
            markCopied();
        }
    }

    function fallbackCopy(text) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta);
    }

    function isZhMode() {
        return document.documentElement.getAttribute("data-lang") === "zh";
    }

    function updateThemeBtn() {
        const btn = document.getElementById("reader-theme-toggle");
        if (!btn) return;
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        const zh = isZhMode();
        const label = isDark ? (zh ? "纸感" : "Paper") : (zh ? "深色" : "Dark");
        btn.innerHTML = isDark
            ? SUN_SVG + '<span class="pdf-btn-text-desktop">' + label + '</span>'
            : MOON_SVG + '<span class="pdf-btn-text-desktop">' + label + '</span>';
        btn.setAttribute("aria-pressed", isDark ? "true" : "false");
        btn.setAttribute("title", isDark
            ? (zh ? "切换至典藏纸感模式" : "Switch to Archival Ivory Mode")
            : (zh ? "切换至曜石深色模式" : "Switch to Obsidian Dark Mode"));
    }

    function bindThemeToggle() {
        const btn = document.getElementById("reader-theme-toggle");
        if (!btn) return;
        updateThemeBtn();
        btn.addEventListener("click", function () {
            const isDark = document.documentElement.getAttribute("data-theme") === "dark";
            if (isDark) {
                document.documentElement.removeAttribute("data-theme");
                try { localStorage.setItem(THEME_KEY, "light"); } catch (e) {}
            } else {
                document.documentElement.setAttribute("data-theme", "dark");
                try { localStorage.setItem(THEME_KEY, "dark"); } catch (e) {}
            }
            updateThemeBtn();
        });
        document.addEventListener("aiedtech:langchange", updateThemeBtn);
    }

    function bindBackButton(fallbackUrl) {
        const btn = document.getElementById("reader-back-btn");
        if (!btn) return;
        btn.href = fallbackUrl || "publications.html";
        let hasSameOriginReferrer = false;
        if (document.referrer) {
            try {
                const ref = new URL(document.referrer);
                hasSameOriginReferrer = ref.origin === window.location.origin && ref.pathname !== window.location.pathname;
            } catch (e) {}
        }
        btn.onclick = function (e) {
            if (hasSameOriginReferrer && window.history.length > 1) {
                e.preventDefault();
                window.history.back();
            }
        };
    }

    function syncSidebarToggleAria() {
        const app = document.getElementById("reader-app");
        const btn = document.getElementById("pdf-sidebar-toggle");
        if (!app || !btn) return;
        const expanded = isMobileView()
            ? app.classList.contains("sidebar-open")
            : !app.classList.contains("sidebar-collapsed");
        btn.setAttribute("aria-expanded", expanded ? "true" : "false");
    }

    function toggleSidebar() {
        const app = document.getElementById("reader-app");
        if (!app) return;
        if (isMobileView()) {
            app.classList.toggle("sidebar-open");
        } else {
            app.classList.toggle("sidebar-collapsed");
            if (zoomMode === "fit" && activePdfDoc) {
                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(rerenderAllPages, 60);
            }
        }
        syncSidebarToggleAria();
    }

    function closeMobileSidebar() {
        const app = document.getElementById("reader-app");
        if (!app) return;
        app.classList.remove("sidebar-open");
        syncSidebarToggleAria();
    }

    function loadPapersData() {
        return fetch(PAPERS_JSON)
            .then(function (r) { return r.ok ? r.json() : null; })
            .catch(function () { return null; });
    }

    function loadPdfJs() {
        if (window.pdfjsLib) {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
            return Promise.resolve(window.pdfjsLib);
        }
        if (pdfjsPromise) return pdfjsPromise;
        pdfjsPromise = new Promise(function (resolve, reject) {
            const script = document.createElement("script");
            script.src = PDFJS_SRC;
            script.async = true;
            script.onload = function () {
                if (window.pdfjsLib) {
                    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
                    resolve(window.pdfjsLib);
                } else {
                    reject(new Error("PDF.js failed to initialize"));
                }
            };
            script.onerror = function () {
                pdfjsPromise = null;
                reject(new Error("Failed to load PDF.js"));
            };
            document.head.appendChild(script);
        });
        return pdfjsPromise;
    }

    function matchMetadata(cleanPath, data) {
        const key = cleanPath.toLowerCase();
        if (data && Array.isArray(data.entries)) {
            for (let i = 0; i < data.entries.length; i++) {
                const entry = data.entries[i];
                const ePdf = String(entry.pdf || "").replace(/^\/+/, "").toLowerCase();
                const eSup = String(entry.supplementPdf || "").replace(/^\/+/, "").toLowerCase();
                if (ePdf && key === ePdf) {
                    return Object.assign({ isSupplement: false }, entry);
                }
                if (eSup && key === eSup) {
                    return Object.assign({ isSupplement: true }, entry);
                }
            }
        }
        if (CV_METADATA[key]) {
            return Object.assign({ isCv: true }, CV_METADATA[key]);
        }
        const fileName = cleanPath.split("/").pop() || "document.pdf";
        return {
            title: fileName,
            authors: [],
            badge: "PDF",
            statusLabel: "Document",
            fileName: fileName
        };
    }

    function renderSidebar(meta, cleanPath) {
        const sidebar = document.getElementById("pdf-sidebar");
        if (!sidebar) return;

        const fileName = cleanPath.split("/").pop() || "document.pdf";
        const badgeText = meta.isSupplement
            ? "SUPPLEMENT"
            : (meta.badge || (meta.category ? String(meta.category).toUpperCase() : "PDF"));
        const badgeEl = document.getElementById("pdf-doc-badge");
        if (badgeEl) badgeEl.textContent = badgeText;

        const titleEl = document.getElementById("lab-pdf-title");
        if (titleEl && meta.title) titleEl.textContent = meta.title;
        document.title = (meta.title || fileName) + " — PDF Reader | AIEDTech Research Forum";

        const authors = Array.isArray(meta.authors) ? meta.authors : [];
        const authorsHtml = authors.length
            ? authors.map(function (a) {
                const href = authorHref(a);
                return href
                    ? '<a class="pdf-author-link" href="' + escapeHtml(href) + '">' + escapeHtml(a) + '</a>'
                    : '<span class="pdf-author-text">' + escapeHtml(a) + '</span>';
            }).join(", ")
            : '<span class="pdf-meta-muted">AIEDTech Research Forum</span>';

        const pubDateParts = [];
        if (meta.year) pubDateParts.push(meta.year);
        if (meta.date && String(meta.date).indexOf(String(meta.year || "___")) === -1) {
            pubDateParts.push(meta.date);
        }
        const publishedText = pubDateParts.length ? pubDateParts.join(" · ") : "—";

        const venueText = meta.venue || "";
        const doiText = meta.doi || "";
        const kwList = parseKeywords(meta);
        const pageHref = meta.url ? String(meta.url).replace(/^\/+/, "") : "";
        const pubHref = meta.publisherUrl || (doiText ? "https://doi.org/" + doiText : "");
        const risText = (!meta.isCv && meta.title && meta.venue) ? buildRIS(meta) : "";

        const ledgerRows = [];
        ledgerRows.push(
            '<div class="pdf-meta-row">' +
                '<span class="pdf-meta-label">Authors</span>' +
                '<div class="pdf-meta-val">' + authorsHtml + '</div>' +
            '</div>'
        );
        if (publishedText !== "—") {
            ledgerRows.push(
                '<div class="pdf-meta-row">' +
                    '<span class="pdf-meta-label">Published</span>' +
                    '<div class="pdf-meta-val pdf-meta-mono">' + escapeHtml(publishedText) + '</div>' +
                '</div>'
            );
        }
        if (venueText) {
            ledgerRows.push(
                '<div class="pdf-meta-row">' +
                    '<span class="pdf-meta-label">' + (meta.isCv ? "Affiliation" : "Venue") + '</span>' +
                    '<div class="pdf-meta-val">' + escapeHtml(venueText) + '</div>' +
                '</div>'
            );
        }
        if (doiText) {
            ledgerRows.push(
                '<div class="pdf-meta-row">' +
                    '<span class="pdf-meta-label">DOI</span>' +
                    '<div class="pdf-meta-val pdf-doi-val">' +
                        '<a href="https://doi.org/' + encodeURIComponent(doiText) + '" target="_blank" rel="noopener noreferrer" class="pdf-doi-link">' + escapeHtml(doiText) + '</a>' +
                        '<button type="button" class="pdf-inline-copy" data-copy-role="doi">Copy</button>' +
                    '</div>' +
                '</div>'
            );
        }
        ledgerRows.push(
            '<div class="pdf-meta-row">' +
                '<span class="pdf-meta-label">File</span>' +
                '<div class="pdf-meta-val pdf-meta-mono">' + escapeHtml(fileName) +
                    (meta.isSupplement ? ' <span class="pdf-sup-tag">Supplement</span>' : '') +
                '</div>' +
            '</div>'
        );

        const citeButtons = [];
        if (meta.apa) citeButtons.push('<button type="button" class="pdf-side-btn" data-copy-role="apa">Copy APA</button>');
        if (meta.bibtex) citeButtons.push('<button type="button" class="pdf-side-btn" data-copy-role="bibtex">Copy BibTeX</button>');
        if (risText) citeButtons.push('<button type="button" class="pdf-side-btn" data-copy-role="ris">Copy RIS</button>');

        const linkButtons = [];
        if (pageHref) {
            linkButtons.push('<a href="' + escapeHtml(pageHref) + '" class="pdf-side-link primary">' + (meta.isCv ? 'Profile Page &rarr;' : 'Paper Page &rarr;') + '</a>');
        }
        if (pubHref) {
            const pubLabel = doiText.indexOf("1109") !== -1 ? "IEEE Xplore &nearr;" : (meta.isCv ? "ORCID Record &nearr;" : "Publisher / Source &nearr;");
            linkButtons.push('<a href="' + escapeHtml(pubHref) + '" target="_blank" rel="noopener noreferrer" class="pdf-side-link">' + pubLabel + '</a>');
        }

        sidebar.innerHTML = [
            '<div class="pdf-side-mobile-head">',
            '  <span>Document Details</span>',
            '  <button type="button" id="pdf-sidebar-close" class="pdf-ctrl-btn" aria-label="Close details menu">&times;</button>',
            '</div>',
            '<div class="pdf-side-top">',
            '  <span class="pdf-status-pill">' + escapeHtml(meta.statusLabel || badgeText) + '</span>',
            (meta.id ? '  <span class="pdf-record-id">REC · ' + escapeHtml(String(meta.id).toUpperCase()) + '</span>' : ''),
            '</div>',
            '<h1 class="pdf-side-title">' + escapeHtml(meta.title || fileName) + '</h1>',
            '<div class="pdf-meta-ledger">' + ledgerRows.join("") + '</div>',
            (meta.summary
                ? '<div class="pdf-side-section"><h2 class="pdf-side-heading">Summary</h2><p class="pdf-side-summary">' + escapeHtml(meta.summary) + '</p></div>'
                : ''),
            (kwList.length
                ? '<div class="pdf-side-section"><h2 class="pdf-side-heading">Keywords</h2><div class="pdf-kw-list">' +
                    kwList.map(function (k) { return '<span class="pdf-kw-chip">' + escapeHtml(k) + '</span>'; }).join("") +
                  '</div></div>'
                : ''),
            (citeButtons.length
                ? '<div class="pdf-side-section"><h2 class="pdf-side-heading">Cite This Work</h2><div class="pdf-cite-grid">' + citeButtons.join("") + '</div></div>'
                : ''),
            (linkButtons.length
                ? '<div class="pdf-side-links">' + linkButtons.join("") + '</div>'
                : '')
        ].join("\n");

        const closeDrawerBtn = document.getElementById("pdf-sidebar-close");
        if (closeDrawerBtn) closeDrawerBtn.addEventListener("click", closeMobileSidebar);

        const copyDoiBtn = sidebar.querySelector('[data-copy-role="doi"]');
        if (copyDoiBtn) copyDoiBtn.addEventListener("click", function () { copyText(doiText, copyDoiBtn, "Copy"); });
        const copyApaBtn = sidebar.querySelector('[data-copy-role="apa"]');
        if (copyApaBtn) copyApaBtn.addEventListener("click", function () { copyText(meta.apa, copyApaBtn, "Copy APA"); });
        const copyBibBtn = sidebar.querySelector('[data-copy-role="bibtex"]');
        if (copyBibBtn) copyBibBtn.addEventListener("click", function () { copyText(meta.bibtex, copyBibBtn, "Copy BibTeX"); });
        const copyRisBtn = sidebar.querySelector('[data-copy-role="ris"]');
        if (copyRisBtn) copyRisBtn.addEventListener("click", function () { copyText(risText, copyRisBtn, "Copy RIS"); });
    }

    function renderDirectory(data) {
        const dock = document.getElementById("pdf-dock");
        const sidebar = document.getElementById("pdf-sidebar");
        const banner = document.getElementById("pdf-status-banner");
        const container = document.getElementById("pdf-pages-container");
        const badgeEl = document.getElementById("pdf-doc-badge");
        const titleEl = document.getElementById("lab-pdf-title");

        if (dock) dock.hidden = true;
        if (banner) banner.hidden = true;
        if (badgeEl) badgeEl.textContent = "ARCHIVE";
        if (titleEl) titleEl.textContent = "Document Library";
        document.title = "Document Library — AIEDTech Research Forum";

        if (sidebar) {
            sidebar.innerHTML = [
                '<div class="pdf-side-mobile-head">',
                '  <span>Document Library</span>',
                '  <button type="button" id="pdf-sidebar-close" class="pdf-ctrl-btn" aria-label="Close details menu">&times;</button>',
                '</div>',
                '<div class="pdf-side-top"><span class="pdf-status-pill">Full-Page Reader</span></div>',
                '<h1 class="pdf-side-title">AIEDTech PDF Library</h1>',
                '<p class="pdf-side-summary">Select any manuscript, conference paper, preprint, or researcher CV to open it in the full-page archival reader with linked bibliographic metadata and citation export.</p>',
                '<div class="pdf-side-links"><a href="publications.html" class="pdf-side-link primary">Publications Index &rarr;</a></div>'
            ].join("\n");
            const closeBtn = document.getElementById("pdf-sidebar-close");
            if (closeBtn) closeBtn.addEventListener("click", closeMobileSidebar);
        }

        const items = [];
        if (data && Array.isArray(data.entries)) {
            data.entries.forEach(function (e) {
                if (e.pdf) {
                    items.push({
                        label: e.statusLabel || e.category || "Paper",
                        year: e.year || "",
                        title: e.title,
                        meta: (e.authors || []).join(", ") + (e.venue ? " · " + e.venue : ""),
                        file: String(e.pdf).replace(/^\/+/, "")
                    });
                }
                if (e.supplementPdf) {
                    items.push({
                        label: "Supplement",
                        year: e.year || "",
                        title: e.title + " (Supplementary Material)",
                        meta: (e.authors || []).join(", "),
                        file: String(e.supplementPdf).replace(/^\/+/, "")
                    });
                }
            });
        }
        Object.keys(CV_METADATA).forEach(function (k) {
            const c = CV_METADATA[k];
            items.push({
                label: c.badge,
                year: c.year,
                title: c.title,
                meta: c.venue,
                file: k
            });
        });

        if (container) {
            container.innerHTML =
                '<div class="reader-directory">' +
                '  <div class="reader-dir-head"><h2>Available PDFs (' + items.length + ')</h2><a href="publications.html">Browse Full Index &rarr;</a></div>' +
                '  <div class="reader-dir-grid">' +
                items.map(function (it) {
                    return '<a class="reader-dir-card" href="reader.html?file=' + encodeURIComponent(it.file) + '">' +
                        '<div class="reader-dir-top"><span>' + escapeHtml(it.label) + '</span><span>' + escapeHtml(it.year) + '</span></div>' +
                        '<h3>' + escapeHtml(it.title) + '</h3>' +
                        '<p>' + escapeHtml(it.meta) + '</p>' +
                    '</a>';
                }).join("") +
                '  </div>' +
                '</div>';
        }
    }

    function updatePageIndicator() {
        const ind = document.getElementById("pdf-page-indicator");
        const prevBtn = document.getElementById("pdf-prev-page");
        const nextBtn = document.getElementById("pdf-next-page");
        if (ind) ind.textContent = totalPages > 0 ? (currentPage + " / " + totalPages) : "— / —";
        if (prevBtn) prevBtn.disabled = currentPage <= 1 || totalPages === 0;
        if (nextBtn) nextBtn.disabled = currentPage >= totalPages || totalPages === 0;
    }

    function updateZoomLabel() {
        const btn = document.getElementById("pdf-zoom-reset");
        const app = document.getElementById("reader-app");
        if (app) app.classList.toggle("is-zoomed", zoomMultiplier > 1.01);
        if (!btn) return;
        btn.textContent = (zoomMode === "fit" && zoomMultiplier === 1.0)
            ? "Fit"
            : Math.round(zoomMultiplier * 100) + "%";
    }

    function stepZoom(dir) {
        if (!activePdfDoc) return;
        let idx = ZOOM_STEPS.findIndex(function (s) { return s >= zoomMultiplier - 0.01; });
        if (idx === -1) idx = 1;
        const nextIdx = Math.max(0, Math.min(ZOOM_STEPS.length - 1, idx + dir));
        zoomMultiplier = ZOOM_STEPS[nextIdx];
        zoomMode = zoomMultiplier === 1.0 ? "fit" : "manual";
        updateZoomLabel();
        rerenderAllPages();
    }

    function computeRenderScale(pageViewport1x) {
        const stage = document.getElementById("pdf-stage");
        const isSmall = window.innerWidth <= 640;
        const pad = isSmall ? 18 : 48;
        const rawW = stage ? (stage.clientWidth || window.innerWidth) : window.innerWidth;
        const availW = Math.max(240, rawW - pad);
        const fitScale = Math.min(1.85, availW / pageViewport1x.width);
        return Math.max(0.35, fitScale * zoomMultiplier);
    }

    function cancelRenderTasks() {
        pageRenderTasks.forEach(function (task) {
            try { task.cancel(); } catch (e) {}
        });
        pageRenderTasks.clear();
    }

    function renderSinglePage(pageNum) {
        if (!activePdfDoc) return;
        const card = document.querySelector('.pdf-page-card[data-page="' + pageNum + '"]');
        if (!card) return;
        const canvas = card.querySelector("canvas");
        if (!canvas) return;

        activePdfDoc.getPage(pageNum).then(function (page) {
            if (!activePdfDoc) return;
            const vp1 = page.getViewport({ scale: 1 });
            const scale = computeRenderScale(vp1);
            if (pageRenderedScale.get(pageNum) && Math.abs(pageRenderedScale.get(pageNum) - scale) < 0.01) {
                return;
            }

            const prevTask = pageRenderTasks.get(pageNum);
            if (prevTask) {
                try { prevTask.cancel(); } catch (e) {}
            }

            const viewport = page.getViewport({ scale: scale });
            const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
            const cssW = Math.floor(viewport.width);
            const cssH = Math.floor(viewport.height);

            const frame = card.querySelector(".pdf-canvas-frame");
            if (frame) {
                frame.style.width = cssW + "px";
                frame.style.height = cssH + "px";
            }
            card.style.width = cssW + "px";

            canvas.width = Math.floor(viewport.width * dpr);
            canvas.height = Math.floor(viewport.height * dpr);
            canvas.style.width = cssW + "px";
            canvas.style.height = cssH + "px";

            const ctx = canvas.getContext("2d", { alpha: false });
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            const renderTask = page.render({
                canvasContext: ctx,
                viewport: viewport,
                transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null
            });
            pageRenderTasks.set(pageNum, renderTask);

            renderTask.promise.then(function () {
                pageRenderTasks.delete(pageNum);
                pageRenderedScale.set(pageNum, scale);
                card.classList.add("rendered");
            }).catch(function () {
                pageRenderTasks.delete(pageNum);
            });
        }).catch(function () {});
    }

    function sizeAllPlaceholders() {
        if (!activePdfDoc || !basePageSize) return;
        const scale = computeRenderScale(basePageSize);
        const cssW = Math.floor(basePageSize.width * scale);
        const cssH = Math.floor(basePageSize.height * scale);
        document.querySelectorAll(".pdf-page-card").forEach(function (card) {
            card.style.width = cssW + "px";
            const frame = card.querySelector(".pdf-canvas-frame");
            if (frame) {
                frame.style.width = cssW + "px";
                frame.style.height = cssH + "px";
            }
        });
    }

    function rerenderAllPages() {
        if (!activePdfDoc) return;
        cancelRenderTasks();
        pageRenderedScale.clear();
        sizeAllPlaceholders();
        const stage = document.getElementById("pdf-stage");
        const stageRect = stage ? stage.getBoundingClientRect() : null;
        let started = 0;
        document.querySelectorAll(".pdf-page-card").forEach(function (card) {
            const p = Number(card.getAttribute("data-page"));
            if (!stageRect) {
                if (p <= 2) renderSinglePage(p);
                return;
            }
            const r = card.getBoundingClientRect();
            const nearView = r.bottom >= stageRect.top - 700 && r.top <= stageRect.bottom + 700;
            if (nearView || (started === 0 && p === currentPage)) {
                renderSinglePage(p);
                started++;
            }
        });
    }

    function updateCurrentPageFromScroll() {
        const stage = document.getElementById("pdf-stage");
        if (!stage || totalPages === 0) return;
        const midY = stage.scrollTop + Math.min(stage.clientHeight * 0.35, 220);
        const cards = stage.querySelectorAll(".pdf-page-card");
        let found = 1;
        for (let i = 0; i < cards.length; i++) {
            if (cards[i].offsetTop <= midY) {
                found = Number(cards[i].getAttribute("data-page"));
            } else {
                break;
            }
        }
        if (found !== currentPage) {
            currentPage = found;
            updatePageIndicator();
        }
    }

    function goToPage(num) {
        if (!totalPages) return;
        const target = Math.max(1, Math.min(totalPages, num));
        const card = document.querySelector('.pdf-page-card[data-page="' + target + '"]');
        const stage = document.getElementById("pdf-stage");
        if (!card || !stage) return;
        currentPage = target;
        updatePageIndicator();
        renderSinglePage(target);
        stage.scrollTo({ top: Math.max(0, card.offsetTop - 12), behavior: "smooth" });
    }

    function showFallback(pdfUrl, titleText) {
        const banner = document.getElementById("pdf-status-banner");
        const container = document.getElementById("pdf-pages-container");
        const fallback = document.getElementById("pdf-fallback-wrap");
        if (banner) banner.hidden = true;
        if (container) container.innerHTML = "";
        if (!fallback) return;

        fallback.hidden = false;
        if (window.innerWidth <= 900) {
            fallback.innerHTML =
                '<div class="pdf-fallback-card">' +
                '  <h3>Inline preview unavailable</h3>' +
                '  <p>Open or download <strong>' + escapeHtml(titleText) + '</strong> directly on your device.</p>' +
                '  <div class="pdf-fallback-actions">' +
                '    <a href="' + escapeHtml(pdfUrl) + '" target="_blank" rel="noopener noreferrer" class="pdf-tool-btn primary">Open PDF &nearr;</a>' +
                '    <a href="' + escapeHtml(pdfUrl) + '" download class="pdf-tool-btn">Download</a>' +
                '  </div>' +
                '</div>';
        } else {
            fallback.innerHTML = '<iframe class="pdf-fallback-iframe" title="PDF Document Viewer" src="' + escapeHtml(pdfUrl) + '#view=FitH"></iframe>';
        }
    }

    function setupObservers() {
        if (renderObserver) {
            renderObserver.disconnect();
            renderObserver = null;
        }
        const stage = document.getElementById("pdf-stage");
        if (!stage || typeof IntersectionObserver === "undefined") {
            for (let p = 1; p <= Math.min(totalPages, 4); p++) renderSinglePage(p);
            return;
        }
        renderObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                const p = Number(entry.target.getAttribute("data-page"));
                if (p > 0) renderSinglePage(p);
            });
        }, {
            root: stage,
            rootMargin: "650px 0px"
        });
        stage.querySelectorAll(".pdf-page-card").forEach(function (card) {
            renderObserver.observe(card);
        });
    }

    function init() {
        bindThemeToggle();
        syncSidebarToggleAria();

        const toggleBtn = document.getElementById("pdf-sidebar-toggle");
        const scrim = document.getElementById("pdf-sidebar-scrim");
        const stage = document.getElementById("pdf-stage");

        if (toggleBtn) toggleBtn.addEventListener("click", toggleSidebar);
        if (scrim) scrim.addEventListener("click", closeMobileSidebar);
        if (stage) stage.addEventListener("scroll", updateCurrentPageFromScroll, { passive: true });

        document.getElementById("pdf-prev-page").addEventListener("click", function () { goToPage(currentPage - 1); });
        document.getElementById("pdf-next-page").addEventListener("click", function () { goToPage(currentPage + 1); });
        document.getElementById("pdf-zoom-out").addEventListener("click", function () { stepZoom(-1); });
        document.getElementById("pdf-zoom-in").addEventListener("click", function () { stepZoom(1); });
        document.getElementById("pdf-zoom-reset").addEventListener("click", function () {
            zoomMode = "fit";
            zoomMultiplier = 1.0;
            updateZoomLabel();
            rerenderAllPages();
        });

        document.addEventListener("keydown", function (e) {
            const app = document.getElementById("reader-app");
            if (e.key === "Escape" && isMobileView() && app && app.classList.contains("sidebar-open")) {
                closeMobileSidebar();
                return;
            }
            const tag = (e.target && e.target.tagName) || "";
            if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
            if (e.key === "ArrowLeft" && totalPages > 1) goToPage(currentPage - 1);
            else if (e.key === "ArrowRight" && totalPages > 1) goToPage(currentPage + 1);
        });

        window.addEventListener("resize", function () {
            syncSidebarToggleAria();
            if (!activePdfDoc) return;
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function () {
                if (zoomMode === "fit") rerenderAllPages();
            }, 180);
        });

        const params = new URLSearchParams(window.location.search);
        const cleanPath = sanitizeFilePath(params.get("file"));
        bindBackButton("publications.html");

        const papersPromise = loadPapersData();

        if (!cleanPath) {
            papersPromise.then(renderDirectory);
            return;
        }

        const pdfUrl = cleanPath;
        const fileName = cleanPath.split("/").pop() || "document.pdf";
        const downloadBtn = document.getElementById("lab-pdf-download");
        const newTabBtn = document.getElementById("lab-pdf-newtab");
        if (downloadBtn) {
            downloadBtn.href = pdfUrl;
            downloadBtn.setAttribute("download", fileName);
        }
        if (newTabBtn) {
            newTabBtn.href = pdfUrl;
        }

        // Seed immediate fallback sidebar while JSON loads
        renderSidebar(matchMetadata(cleanPath, null), cleanPath);

        papersPromise.then(function (data) {
            const matched = matchMetadata(cleanPath, data);
            renderSidebar(matched, cleanPath);
            bindBackButton(matched.url || "publications.html");
        });

        const banner = document.getElementById("pdf-status-banner");
        const container = document.getElementById("pdf-pages-container");

        loadPdfJs()
            .then(function (pdfjsLib) {
                return pdfjsLib.getDocument({ url: pdfUrl, withCredentials: false }).promise;
            })
            .then(function (pdfDoc) {
                activePdfDoc = pdfDoc;
                totalPages = pdfDoc.numPages;
                currentPage = 1;
                updatePageIndicator();
                updateZoomLabel();

                return pdfDoc.getPage(1).then(function (firstPage) {
                    const vp1 = firstPage.getViewport({ scale: 1 });
                    basePageSize = { width: vp1.width, height: vp1.height };

                    const scale = computeRenderScale(basePageSize);
                    const cssW = Math.floor(vp1.width * scale);
                    const cssH = Math.floor(vp1.height * scale);

                    const frag = document.createDocumentFragment();
                    for (let p = 1; p <= totalPages; p++) {
                        const card = document.createElement("div");
                        card.className = "pdf-page-card";
                        card.setAttribute("data-page", String(p));
                        card.style.width = cssW + "px";

                        const frame = document.createElement("div");
                        frame.className = "pdf-canvas-frame";
                        frame.style.width = cssW + "px";
                        frame.style.height = cssH + "px";

                        const canvas = document.createElement("canvas");
                        canvas.setAttribute("aria-label", "Page " + p + " of " + totalPages);
                        frame.appendChild(canvas);

                        const numEl = document.createElement("div");
                        numEl.className = "pdf-page-num";
                        numEl.textContent = "Page " + p + " of " + totalPages;

                        card.appendChild(frame);
                        card.appendChild(numEl);
                        frag.appendChild(card);
                    }

                    container.innerHTML = "";
                    container.appendChild(frag);
                    if (banner) banner.hidden = true;

                    renderSinglePage(1);
                    if (totalPages >= 2) renderSinglePage(2);
                    setupObservers();
                });
            })
            .catch(function () {
                showFallback(pdfUrl, document.getElementById("lab-pdf-title").textContent || fileName);
            });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
