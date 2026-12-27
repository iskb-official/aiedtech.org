/**
 * AIEDTech Research Forum — Archival PDF Reader Modal
 * Automatically intercepts same-origin .pdf links; styled via lab-components.css tokens.
 */
(function () {
    "use strict";

    function ensureModal() {
        let backdrop = document.getElementById("lab-pdf-backdrop");
        if (backdrop) return backdrop;

        backdrop = document.createElement("div");
        backdrop.id = "lab-pdf-backdrop";
        backdrop.setAttribute("role", "dialog");
        backdrop.setAttribute("aria-modal", "true");
        backdrop.setAttribute("aria-label", "Archival PDF Reader");

        backdrop.innerHTML = `
            <div id="lab-pdf-modal">
                <div class="pdf-toolbar">
                    <div class="pdf-doc-info">
                        <span class="pdf-doc-badge">PDF READER</span>
                        <span class="pdf-doc-title" id="lab-pdf-title">Document Preview</span>
                    </div>
                    <div class="pdf-toolbar-actions">
                        <a href="#" id="lab-pdf-download" download class="pdf-tool-btn primary">Download</a>
                        <a href="#" id="lab-pdf-newtab" target="_blank" rel="noopener noreferrer" class="pdf-tool-btn">New Tab</a>
                        <button type="button" id="lab-pdf-close" class="pdf-tool-btn" aria-label="Close PDF Reader">Close</button>
                    </div>
                </div>
                <div class="pdf-frame-wrap">
                    <iframe id="lab-pdf-iframe" title="PDF Document Viewer"></iframe>
                </div>
            </div>
        `;
        document.body.appendChild(backdrop);

        backdrop.addEventListener("click", function (e) {
            if (e.target === backdrop) closePdfViewer();
        });
        document.getElementById("lab-pdf-close").addEventListener("click", closePdfViewer);

        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && backdrop.classList.contains("open")) {
                closePdfViewer();
            }
        });
        return backdrop;
    }

    function openPdfViewer(pdfUrl, titleText) {
        const backdrop = ensureModal();
        const iframe = document.getElementById("lab-pdf-iframe");
        const downloadBtn = document.getElementById("lab-pdf-download");
        const newTabBtn = document.getElementById("lab-pdf-newtab");
        const titleEl = document.getElementById("lab-pdf-title");

        const fileName = pdfUrl.split("/").pop().split("?")[0] || "document.pdf";
        titleEl.textContent = titleText || fileName;
        downloadBtn.href = pdfUrl;
        downloadBtn.setAttribute("download", fileName);
        newTabBtn.href = pdfUrl;
        iframe.src = pdfUrl + "#view=FitH";

        backdrop.classList.add("open");
        document.body.style.overflow = "hidden";
    }

    function closePdfViewer() {
        const backdrop = document.getElementById("lab-pdf-backdrop");
        const iframe = document.getElementById("lab-pdf-iframe");
        if (backdrop) backdrop.classList.remove("open");
        if (iframe) iframe.src = "about:blank";
        document.body.style.overflow = "";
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
