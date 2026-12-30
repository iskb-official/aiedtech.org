/**
 * AIEDTech Research Forum — Archival PDF Reader (PDF.js + Metadata Side Menu)
 * Pure vanilla JS module. Renders PDFs onto HiDPI canvases for reliable desktop & mobile viewing,
 * with a structured left-hand bibliographic menu sourced from assets/data/papers.json.
 */
(function () {
    "use strict";

    const pathname = window.location.pathname.replace(/\\/g, "/");
    const isSubdir = /\/(papers|news)\/[^/]*$/.test(pathname);
    const BASE = isSubdir ? "../" : "";
    const PDFJS_SRC = BASE + "assets/vendor/pdfjs/pdf.min.js";
    const PDFJS_WORKER = BASE + "assets/vendor/pdfjs/pdf.worker.min.js";
    const PAPERS_JSON = BASE + "assets/data/papers.json";
    const ZOOM_STEPS = [0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.5];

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
            keywords: ["AIED", "Neuro-Symbolic AI", "XAI", "ORCID: 0009-0005-1243-074X"],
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
            keywords: ["人工智能教育", "神经符号AI", "华中师范大学"],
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
            keywords: ["Software Engineering", "AI Governance", "XAI", "ORCID: 0009-0000-1686-3765"],
            url: "jabe.html",
            publisherUrl: "https://orcid.org/0009-0000-1686-3765"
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
            keywords: ["GenAI", "Computing Education", "Learning Analytics"],
            url: "pirzado.html"
        }
    };

    const ICON_PANEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1.5"/><line x1="9" y1="4" x2="9" y2="20"/></svg>';
    const ICON_DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5"/><path d="M4 17v2.5A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5V17"/></svg>';
    const ICON_EXT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6"/></svg>';

    let papersPromise = null;
    let pdfjsPromise = null;
    let currentSession = 0;
    let activePdfDoc = null;
    let activePdfUrl = "";
    let activeMeta = null;
    let totalPages = 0;
    let currentPage = 1;
    let zoomMode = "fit";
    let zoomMultiplier = 1.0;
    let basePageSize = null;
    let pageRenderTasks = new Map();
    let pageRenderedScale = new Map();
    let renderObserver = null;
    let resizeTimer = null;
    let previousOverflow = "";

    function escapeHtml(s) {
        return String(s || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function normalizePdfKey(pdfUrl) {
        try {
            const u = new URL(pdfUrl, window.location.href);
            const path = decodeURIComponent(u.pathname).replace(/^\/+/, "").toLowerCase();
            // Strip leading repository subpath if hosted under a subpath
            const match = path.match(/(papers|news|assets)\/.+\.pdf$/);
            return match ? match[0] : path;
        } catch (e) {
            return String(pdfUrl || "").replace(/^[./]+/, "").toLowerCase();
        }
    }

    function resolveSiteUrl(href) {
        if (!href) return "";
        if (/^https?:\/\//i.test(href)) return href;
        return BASE + String(href).replace(/^\/+/, "");
    }

    function isSamePage(targetUrl) {
        if (!targetUrl) return false;
        try {
            const a = new URL(targetUrl, window.location.href);
            const b = new URL(window.location.href);
            return a.origin === b.origin && a.pathname.replace(/\/$/, "") === b.pathname.replace(/\/$/, "");
        } catch (e) {
            return false;
        }
    }

    function isMobileView() {
        return window.innerWidth <= 900;
    }

    function authorHref(name) {
        const s = String(name || "");
        if (/Hasan|韩文韬/i.test(s)) return BASE + "shakib.html";
        if (/Jabe|Mosaddeka/i.test(s)) return BASE + "jabe.html";
        if (/Pirzado/i.test(s)) return BASE + "pirzado.html";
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

    function parseKeywords(raw) {
        if (Array.isArray(raw)) return raw.filter(Boolean);
        if (!raw) return [];
        const s = String(raw).trim();
        if (!s) return [];
        if (s.indexOf(",") !== -1) {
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

    function loadPapersData() {
        if (window.AIEDTechData && Array.isArray(window.AIEDTechData.entries)) {
            return Promise.resolve(window.AIEDTechData);
        }
        if (papersPromise) return papersPromise;
        papersPromise = fetch(PAPERS_JSON)
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (json) {
                if (json && Array.isArray(json.entries)) {
                    window.AIEDTechData = json;
                    return json;
                }
                return null;
            })
            .catch(function () { return null; });
        return papersPromise;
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
                reject(new Error("Failed to load PDF.js script"));
            };
            document.head.appendChild(script);
        });
        return pdfjsPromise;
    }

    function matchMetadata(pdfUrl, data, fallbackTitle, overrideMeta) {
        if (overrideMeta && typeof overrideMeta === "object") {
            return overrideMeta;
        }
        const key = normalizePdfKey(pdfUrl);
        if (data && Array.isArray(data.entries)) {
            for (let i = 0; i < data.entries.length; i++) {
                const entry = data.entries[i];
                const ePdf = entry.pdf ? normalizePdfKey(entry.pdf) : "";
                const eSup = entry.supplementPdf ? normalizePdfKey(entry.supplementPdf) : "";
                if (ePdf && (key === ePdf || key.endsWith("/" + ePdf) || ePdf.endsWith("/" + key))) {
                    return Object.assign({ isSupplement: false }, entry);
                }
                if (eSup && (key === eSup || key.endsWith("/" + eSup) || eSup.endsWith("/" + key))) {
                    return Object.assign({ isSupplement: true }, entry);
                }
            }
        }
        if (CV_METADATA[key]) {
            return Object.assign({ isCv: true }, CV_METADATA[key]);
        }
        const fileName = String(pdfUrl || "").split("/").pop().split("?")[0] || "document.pdf";
        return {
            title: fallbackTitle || fileName,
            authors: [],
            badge: "PDF",
            statusLabel: "Document",
            fileName: fileName
        };
    }

    function ensureModal() {
        let backdrop = document.getElementById("lab-pdf-backdrop");
        if (backdrop) return backdrop;

        backdrop = document.createElement("div");
        backdrop.id = "lab-pdf-backdrop";
        backdrop.setAttribute("role", "dialog");
        backdrop.setAttribute("aria-modal", "true");
        backdrop.setAttribute("aria-label", "Archival PDF Reader");

        backdrop.innerHTML = [
            '<div id="lab-pdf-modal">',
            '  <header class="pdf-toolbar">',
            '    <div class="pdf-toolbar-left">',
            '      <button type="button" id="pdf-sidebar-toggle" class="pdf-tool-btn pdf-details-btn" aria-expanded="true" aria-controls="pdf-sidebar" title="Toggle publication details menu">',
            '        ' + ICON_PANEL + '<span>Details</span>',
            '      </button>',
            '      <span class="pdf-doc-badge" id="pdf-doc-badge">PDF</span>',
            '      <span class="pdf-doc-title" id="lab-pdf-title">Document Preview</span>',
            '    </div>',
            '    <button type="button" id="lab-pdf-close" class="pdf-tool-btn pdf-close-btn" aria-label="Close PDF Reader" title="Close (Esc)">',
            '      <span aria-hidden="true">&times;</span><span class="pdf-btn-text-desktop">Close</span>',
            '    </button>',
            '  </header>',
            '  <div class="pdf-dock">',
            '    <div class="pdf-controls-group" aria-label="Page and zoom controls">',
            '      <button type="button" id="pdf-prev-page" class="pdf-ctrl-btn" aria-label="Previous page" title="Previous page">&lsaquo;</button>',
            '      <span id="pdf-page-indicator" class="pdf-page-indicator" aria-live="polite">&mdash; / &mdash;</span>',
            '      <button type="button" id="pdf-next-page" class="pdf-ctrl-btn" aria-label="Next page" title="Next page">&rsaquo;</button>',
            '      <span class="pdf-ctrl-sep" aria-hidden="true"></span>',
            '      <button type="button" id="pdf-zoom-out" class="pdf-ctrl-btn" aria-label="Zoom out" title="Zoom out">&minus;</button>',
            '      <button type="button" id="pdf-zoom-reset" class="pdf-ctrl-btn pdf-zoom-label" title="Fit to width">Fit</button>',
            '      <button type="button" id="pdf-zoom-in" class="pdf-ctrl-btn" aria-label="Zoom in" title="Zoom in">+</button>',
            '    </div>',
            '    <div class="pdf-toolbar-actions">',
            '      <a href="#" id="lab-pdf-download" download class="pdf-tool-btn primary">' + ICON_DL + '<span class="pdf-btn-text-desktop">Download</span></a>',
            '      <a href="#" id="lab-pdf-newtab" target="_blank" rel="noopener noreferrer" class="pdf-tool-btn">' + ICON_EXT + '<span class="pdf-btn-text-desktop">New Tab</span></a>',
            '    </div>',
            '  </div>',
            '  <div class="pdf-workspace">',
            '    <aside id="pdf-sidebar" class="pdf-sidebar" aria-label="Publication Details"></aside>',
            '    <div id="pdf-sidebar-scrim" class="pdf-sidebar-scrim" aria-hidden="true"></div>',
            '    <div id="pdf-stage" class="pdf-stage">',
            '      <div id="pdf-status-banner" class="pdf-status-banner" role="status">Loading document&hellip;</div>',
            '      <div id="pdf-pages-container" class="pdf-pages-container"></div>',
            '      <div id="pdf-fallback-wrap" class="pdf-fallback-wrap" hidden></div>',
            '    </div>',
            '  </div>',
            '</div>'
        ].join("\n");

        document.body.appendChild(backdrop);

        const modal = document.getElementById("lab-pdf-modal");
        const stage = document.getElementById("pdf-stage");

        backdrop.addEventListener("click", function (e) {
            if (e.target === backdrop) closePdfViewer();
        });
        document.getElementById("lab-pdf-close").addEventListener("click", closePdfViewer);
        document.getElementById("pdf-sidebar-toggle").addEventListener("click", toggleSidebar);
        document.getElementById("pdf-sidebar-scrim").addEventListener("click", closeMobileSidebar);

        document.getElementById("pdf-prev-page").addEventListener("click", function () {
            goToPage(currentPage - 1);
        });
        document.getElementById("pdf-next-page").addEventListener("click", function () {
            goToPage(currentPage + 1);
        });
        document.getElementById("pdf-zoom-out").addEventListener("click", function () { stepZoom(-1); });
        document.getElementById("pdf-zoom-in").addEventListener("click", function () { stepZoom(1); });
        document.getElementById("pdf-zoom-reset").addEventListener("click", function () {
            zoomMode = "fit";
            zoomMultiplier = 1.0;
            updateZoomLabel();
            rerenderAllPages();
        });

        stage.addEventListener("scroll", updateCurrentPageFromScroll, { passive: true });

        document.addEventListener("keydown", function (e) {
            if (!backdrop.classList.contains("open")) return;
            if (e.key === "Escape") {
                if (isMobileView() && modal.classList.contains("sidebar-open")) {
                    closeMobileSidebar();
                } else {
                    closePdfViewer();
                }
                return;
            }
            const tag = (e.target && e.target.tagName) || "";
            if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
            if (e.key === "ArrowLeft" && totalPages > 1) {
                goToPage(currentPage - 1);
            } else if (e.key === "ArrowRight" && totalPages > 1) {
                goToPage(currentPage + 1);
            }
        });

        window.addEventListener("resize", function () {
            if (!backdrop.classList.contains("open") || !activePdfDoc) return;
            syncSidebarToggleAria();
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function () {
                if (zoomMode === "fit") {
                    rerenderAllPages();
                }
            }, 180);
        });

        return backdrop;
    }

    function syncSidebarToggleAria() {
        const modal = document.getElementById("lab-pdf-modal");
        const btn = document.getElementById("pdf-sidebar-toggle");
        if (!modal || !btn) return;
        const expanded = isMobileView()
            ? modal.classList.contains("sidebar-open")
            : !modal.classList.contains("sidebar-collapsed");
        btn.setAttribute("aria-expanded", expanded ? "true" : "false");
    }

    function toggleSidebar() {
        const modal = document.getElementById("lab-pdf-modal");
        if (!modal) return;
        if (isMobileView()) {
            modal.classList.toggle("sidebar-open");
        } else {
            modal.classList.toggle("sidebar-collapsed");
            if (zoomMode === "fit" && activePdfDoc) {
                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(rerenderAllPages, 60);
            }
        }
        syncSidebarToggleAria();
    }

    function closeMobileSidebar() {
        const modal = document.getElementById("lab-pdf-modal");
        if (!modal) return;
        modal.classList.remove("sidebar-open");
        syncSidebarToggleAria();
    }

    function renderSidebar(meta, pdfUrl) {
        const sidebar = document.getElementById("pdf-sidebar");
        if (!sidebar) return;

        const fileName = String(pdfUrl || "").split("/").pop().split("?")[0] || "document.pdf";
        const badgeText = meta.isSupplement
            ? "SUPPLEMENT"
            : (meta.badge || (meta.category ? String(meta.category).toUpperCase() : "PDF"));
        const badgeEl = document.getElementById("pdf-doc-badge");
        if (badgeEl) badgeEl.textContent = badgeText;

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
        const kwList = parseKeywords(meta.keywordsList || meta.keywords);
        const pageHref = resolveSiteUrl(meta.url);
        const showPaperLink = pageHref && !isSamePage(pageHref);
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
        if (showPaperLink) {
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
            '<h2 class="pdf-side-title">' + escapeHtml(meta.title || fileName) + '</h2>',
            '<div class="pdf-meta-ledger">' + ledgerRows.join("") + '</div>',
            (meta.summary
                ? '<div class="pdf-side-section"><h3 class="pdf-side-heading">Summary</h3><p class="pdf-side-summary">' + escapeHtml(meta.summary) + '</p></div>'
                : ''),
            (kwList.length
                ? '<div class="pdf-side-section"><h3 class="pdf-side-heading">Keywords</h3><div class="pdf-kw-list">' +
                    kwList.map(function (k) { return '<span class="pdf-kw-chip">' + escapeHtml(k) + '</span>'; }).join("") +
                  '</div></div>'
                : ''),
            (citeButtons.length
                ? '<div class="pdf-side-section"><h3 class="pdf-side-heading">Cite This Work</h3><div class="pdf-cite-grid">' + citeButtons.join("") + '</div></div>'
                : ''),
            (linkButtons.length
                ? '<div class="pdf-side-links">' + linkButtons.join("") + '</div>'
                : '')
        ].join("\n");

        const closeDrawerBtn = document.getElementById("pdf-sidebar-close");
        if (closeDrawerBtn) {
            closeDrawerBtn.addEventListener("click", closeMobileSidebar);
        }

        const copyDoiBtn = sidebar.querySelector('[data-copy-role="doi"]');
        if (copyDoiBtn) {
            copyDoiBtn.addEventListener("click", function () { copyText(doiText, copyDoiBtn, "Copy"); });
        }
        const copyApaBtn = sidebar.querySelector('[data-copy-role="apa"]');
        if (copyApaBtn) {
            copyApaBtn.addEventListener("click", function () { copyText(meta.apa, copyApaBtn, "Copy APA"); });
        }
        const copyBibBtn = sidebar.querySelector('[data-copy-role="bibtex"]');
        if (copyBibBtn) {
            copyBibBtn.addEventListener("click", function () { copyText(meta.bibtex, copyBibBtn, "Copy BibTeX"); });
        }
        const copyRisBtn = sidebar.querySelector('[data-copy-role="ris"]');
        if (copyRisBtn) {
            copyRisBtn.addEventListener("click", function () { copyText(risText, copyRisBtn, "Copy RIS"); });
        }
    }

    function updatePageIndicator() {
        const ind = document.getElementById("pdf-page-indicator");
        const prevBtn = document.getElementById("pdf-prev-page");
        const nextBtn = document.getElementById("pdf-next-page");
        if (ind) {
            ind.textContent = totalPages > 0 ? (currentPage + " / " + totalPages) : "— / —";
        }
        if (prevBtn) prevBtn.disabled = currentPage <= 1 || totalPages === 0;
        if (nextBtn) nextBtn.disabled = currentPage >= totalPages || totalPages === 0;
    }

    function updateZoomLabel() {
        const btn = document.getElementById("pdf-zoom-reset");
        if (!btn) return;
        const modal = document.getElementById("lab-pdf-modal");
        if (modal) {
            modal.classList.toggle("is-zoomed", zoomMultiplier > 1.01);
        }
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

    function renderSinglePage(pageNum, sessionId) {
        if (!activePdfDoc || sessionId !== currentSession) return;
        const card = document.querySelector('.pdf-page-card[data-page="' + pageNum + '"]');
        if (!card) return;
        const canvas = card.querySelector("canvas");
        if (!canvas) return;

        activePdfDoc.getPage(pageNum).then(function (page) {
            if (!activePdfDoc || sessionId !== currentSession) return;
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
                if (sessionId !== currentSession) return;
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
        const sessionId = currentSession;
        const stage = document.getElementById("pdf-stage");
        const stageRect = stage ? stage.getBoundingClientRect() : null;
        let started = 0;
        document.querySelectorAll(".pdf-page-card").forEach(function (card) {
            const p = Number(card.getAttribute("data-page"));
            if (!stageRect) {
                if (p <= 2) renderSinglePage(p, sessionId);
                return;
            }
            const r = card.getBoundingClientRect();
            const nearView = r.bottom >= stageRect.top - 700 && r.top <= stageRect.bottom + 700;
            if (nearView || (started === 0 && p === currentPage)) {
                renderSinglePage(p, sessionId);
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
            const top = cards[i].offsetTop;
            if (top <= midY) {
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
        renderSinglePage(target, currentSession);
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

    function setupObservers(sessionId) {
        if (renderObserver) {
            renderObserver.disconnect();
            renderObserver = null;
        }
        const stage = document.getElementById("pdf-stage");
        if (!stage || typeof IntersectionObserver === "undefined") {
            for (let p = 1; p <= Math.min(totalPages, 4); p++) {
                renderSinglePage(p, sessionId);
            }
            return;
        }
        renderObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                const p = Number(entry.target.getAttribute("data-page"));
                if (p > 0) renderSinglePage(p, sessionId);
            });
        }, {
            root: stage,
            rootMargin: "650px 0px"
        });
        stage.querySelectorAll(".pdf-page-card").forEach(function (card) {
            renderObserver.observe(card);
        });
    }

    function cleanupPdf() {
        cancelRenderTasks();
        pageRenderedScale.clear();
        if (renderObserver) {
            renderObserver.disconnect();
            renderObserver = null;
        }
        if (activePdfDoc) {
            try { activePdfDoc.destroy(); } catch (e) {}
            activePdfDoc = null;
        }
        totalPages = 0;
        currentPage = 1;
        basePageSize = null;
        updatePageIndicator();
    }

    function openPdfViewer(pdfUrl, titleText, overrideMeta) {
        const backdrop = ensureModal();
        const modal = document.getElementById("lab-pdf-modal");
        const downloadBtn = document.getElementById("lab-pdf-download");
        const newTabBtn = document.getElementById("lab-pdf-newtab");
        const titleEl = document.getElementById("lab-pdf-title");
        const banner = document.getElementById("pdf-status-banner");
        const container = document.getElementById("pdf-pages-container");
        const fallback = document.getElementById("pdf-fallback-wrap");
        const stage = document.getElementById("pdf-stage");

        const sessionId = ++currentSession;
        cleanupPdf();

        activePdfUrl = pdfUrl;
        zoomMode = "fit";
        zoomMultiplier = 1.0;
        updateZoomLabel();

        const fileName = String(pdfUrl).split("/").pop().split("?")[0] || "document.pdf";
        titleEl.textContent = titleText || fileName;
        downloadBtn.href = pdfUrl;
        downloadBtn.setAttribute("download", fileName);
        newTabBtn.href = pdfUrl;

        if (container) container.innerHTML = "";
        if (fallback) {
            fallback.hidden = true;
            fallback.innerHTML = "";
        }
        if (banner) {
            banner.hidden = false;
            banner.classList.remove("error");
            banner.textContent = "Loading document…";
        }
        if (stage) stage.scrollTop = 0;

        // Open sidebar by default on desktop; keep drawer closed on mobile so PDF fills the screen
        modal.classList.remove("sidebar-open");
        modal.classList.remove("sidebar-collapsed");
        syncSidebarToggleAria();

        // Seed immediate metadata so sidebar isn't blank while JSON resolves
        const initialMeta = matchMetadata(pdfUrl, window.AIEDTechData, titleText, overrideMeta);
        activeMeta = initialMeta;
        renderSidebar(initialMeta, pdfUrl);

        if (!backdrop.classList.contains("open")) {
            previousOverflow = document.body.style.overflow;
            document.body.style.overflow = "hidden";
            backdrop.classList.add("open");
        }

        // Hydrate full metadata from papers.json if not loaded yet
        if (!overrideMeta && !(window.AIEDTechData && Array.isArray(window.AIEDTechData.entries))) {
            loadPapersData().then(function (data) {
                if (sessionId !== currentSession || !data) return;
                const matched = matchMetadata(pdfUrl, data, titleText);
                activeMeta = matched;
                if (matched.title) titleEl.textContent = matched.title;
                renderSidebar(matched, pdfUrl);
            });
        } else if (initialMeta.title) {
            titleEl.textContent = initialMeta.title;
        }

        loadPdfJs()
            .then(function (pdfjsLib) {
                if (sessionId !== currentSession) return null;
                return pdfjsLib.getDocument({
                    url: pdfUrl,
                    withCredentials: false
                }).promise;
            })
            .then(function (pdfDoc) {
                if (!pdfDoc || sessionId !== currentSession) {
                    if (pdfDoc) { try { pdfDoc.destroy(); } catch (e) {} }
                    return;
                }
                activePdfDoc = pdfDoc;
                totalPages = pdfDoc.numPages;
                currentPage = 1;
                updatePageIndicator();

                return pdfDoc.getPage(1).then(function (firstPage) {
                    if (sessionId !== currentSession) return;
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

                    renderSinglePage(1, sessionId);
                    if (totalPages >= 2) renderSinglePage(2, sessionId);
                    setupObservers(sessionId);
                });
            })
            .catch(function () {
                if (sessionId !== currentSession) return;
                showFallback(pdfUrl, (activeMeta && activeMeta.title) || titleText || fileName);
            });
    }

    function closePdfViewer() {
        currentSession++;
        const backdrop = document.getElementById("lab-pdf-backdrop");
        const modal = document.getElementById("lab-pdf-modal");
        const container = document.getElementById("pdf-pages-container");
        const fallback = document.getElementById("pdf-fallback-wrap");
        cleanupPdf();
        if (container) container.innerHTML = "";
        if (fallback) {
            fallback.hidden = true;
            fallback.innerHTML = "";
        }
        if (modal) {
            modal.classList.remove("sidebar-open");
            modal.classList.remove("sidebar-collapsed");
        }
        if (backdrop) backdrop.classList.remove("open");
        document.body.style.overflow = previousOverflow;
    }

    window.openLabPdf = openPdfViewer;

    document.addEventListener("click", function (e) {
        const link = e.target.closest("a[href]");
        if (!link || link.closest("#lab-pdf-modal") || link.hasAttribute("data-direct-download")) return;

        const rawHref = link.getAttribute("href") || "";
        if (!/\.pdf(\?|#|$)/i.test(rawHref)) return;

        let resolvedUrl;
        try {
            resolvedUrl = new URL(link.href, window.location.href);
        } catch (err) {
            return;
        }
        if (resolvedUrl.origin !== window.location.origin) return;

        e.preventDefault();
        const parentCard = link.closest(".bib-entry, .pub-row, .paper-frame, .cmd-item, .cv-archive-row");
        const headingEl = parentCard ? parentCard.querySelector("h1, h3, h4, .cmd-item-title, strong") : null;
        const label = headingEl ? headingEl.textContent.trim() : link.textContent.trim();
        openPdfViewer(resolvedUrl.href, label);
    });
})();
