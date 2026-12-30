/**
 * AIEDTech Research Forum — PDF Reader Router
 * Routes normal clicks on same-origin .pdf links to the dedicated full-page reader (/reader.html?file=...),
 * preserving raw .pdf hrefs for Google Scholar indexing, right-click save, and Cmd/Ctrl+click.
 */
(function () {
    "use strict";

    const pathname = window.location.pathname.replace(/\\/g, "/");
    const isSubdir = /\/(papers|news)\/[^/]*$/.test(pathname);
    const BASE = isSubdir ? "../" : "";

    function toRelativePdfPath(pdfUrl) {
        try {
            const u = new URL(pdfUrl, window.location.href);
            if (u.origin !== window.location.origin) return "";
            const p = decodeURIComponent(u.pathname).replace(/^\/+/, "");
            const m = p.match(/((?:papers|news|assets)\/.+\.pdf)$/i);
            return m ? m[1] : p;
        } catch (err) {
            return "";
        }
    }

    function openFullPageReader(pdfUrl) {
        const rel = toRelativePdfPath(pdfUrl);
        if (!rel || !/\.pdf$/i.test(rel)) {
            window.location.href = pdfUrl;
            return;
        }
        window.location.href = BASE + "reader.html?file=" + encodeURIComponent(rel);
    }

    window.openLabPdf = openFullPageReader;

    document.addEventListener("click", function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const link = e.target.closest("a[href]");
        if (!link || link.hasAttribute("data-direct-download") || link.hasAttribute("download")) return;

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
        openFullPageReader(resolvedUrl.href);
    });
})();
