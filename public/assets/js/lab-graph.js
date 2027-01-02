/**
 * AIEDTech Research Forum — Interactive Research Knowledge Graph & Framework Blueprint Explorer
 * Signature Lab Feature: connects Frameworks, Publications, and Core Methods visually
 * with interactive subgraph highlighting, domain filters, and animated pipeline diagrams.
 */
(function () {
    "use strict";

    const pathname = window.location.pathname.replace(/\\/g, "/");
    const isSubdir = /\/(papers|news)\/[^/]*$/.test(pathname);
    const BASE = isSubdir ? "../" : "";

    const GRAPH_NODES = [
        // Frameworks (Indigo rectangles)
        {
            id: "nsdt", kind: "framework", domain: "neuro", x: 185, y: 120, label: "NSDT",
            title: "Neuro-Symbolic Didactic Transposition",
            typeLabel: "Framework • 4-Phase Architecture",
            desc: "Maps formal mathematical expertise into verifiable tutoring steps by coupling neural language generation with State-Transform Graphs and First-Order Logic verification.",
            metrics: [{ val: "4 Phases", lbl: "Pipeline" }, { val: "37 Studies", lbl: "PRISMA Basis" }],
            url: BASE + "publications.html"
        },
        {
            id: "strucinx", kind: "framework", domain: "pedagogy", x: 355, y: 95, label: "StrucIn-X",
            title: "StrucIn-X Expert Diagnostic Pipeline",
            typeLabel: "Framework • Explainable Diagnostics",
            desc: "Structural invariance-based XAI pipeline producing transparent step-level solution traces to diagnose Atomic Skill Failures (ASF) across STEM tasks.",
            metrics: [{ val: "Zero-Shot", lbl: "ASF Diagnosis" }, { val: "Traceable", lbl: "Step Logic" }],
            url: BASE + "publications.html"
        },
        {
            id: "z3guard", kind: "framework", domain: "neuro", x: 225, y: 245, label: "Z3 Guardrail",
            title: "Z3 Causal-Ordering CoT Guardrail",
            typeLabel: "Framework • Symbolic Verification",
            desc: "Encodes chain-of-thought math steps into SMT constraints to catch causally unfaithful LLM reasoning where numeric constants are cited before derivation.",
            metrics: [{ val: "SMT/FOL", lbl: "Formal Logic" }, { val: "SAT/UNSAT", lbl: "Verdicts" }],
            url: BASE + "news/ieir2026.html"
        },
        {
            id: "socraticguard", kind: "framework", domain: "neuro", x: 375, y: 175, label: "SocraticGuard",
            title: "SocraticGuard Runtime (Upcoming)",
            typeLabel: "Upcoming Project • Solo Author: M. S. Hasan",
            desc: "OpenAI-compatible proxy and Python SDK coupling SymPy/Z3 & AST sandbox verification with <5 ms pedagogical screening, CEGTR repair, and verifiable audit receipts.",
            metrics: [{ val: "<5 ms", lbl: "Tier-0 Gate" }, { val: "CEGTR", lbl: "1–2 Hop Repair" }],
            url: BASE + "papers/paper-socraticguard.html"
        },
        {
            id: "pinloop_fw", kind: "framework", domain: "pedagogy", x: 525, y: 165, label: "PinLoop",
            title: "Pedagogy-in-the-Loop Classifier",
            typeLabel: "Framework • Real-Time Tutor Audit",
            desc: "Hybrid MRBench taxonomy-grounded classifier combining TF-IDF + XGBoost with a deterministic rule layer for edge-deployable AI tutor auditing.",
            metrics: [{ val: "116.2 ms", lbl: "Edge Latency" }, { val: "0.74 F1", lbl: "OOF Score" }],
            url: BASE + "papers/paper-pinloop.html"
        },
        {
            id: "alm_fw", kind: "framework", domain: "edge", x: 560, y: 315, label: "ALM IoT",
            title: "Adaptive Lab Mentor (ALM)",
            typeLabel: "Framework • Cyber-Physical Lab",
            desc: "Sensor-instrumented hardware and 1D-CNN diagnostic system providing real-time, personalized guidance inside hands-on electrical engineering laboratories.",
            metrics: [{ val: "93.3%", lbl: "Accuracy" }, { val: "Real-Time", lbl: "1D-CNN" }],
            url: BASE + "papers/paper-alm.html"
        },
        {
            id: "snn_fw", kind: "framework", domain: "edge", x: 375, y: 345, label: "Physics SNN",
            title: "Physics-Guided Multi-Task SNN",
            typeLabel: "Framework • Neuromorphic PHM",
            desc: "Jointly classifies inverter drive faults and estimates component remaining health via bond-wire degradation physics and Spiking Neural Networks.",
            metrics: [{ val: ">0.99", lbl: "ROC-AUC" }, { val: "Multi-Task", lbl: "SNN + PHM" }],
            url: BASE + "news/eieai2026.html"
        },

        // Core Publications (Vermilion circles)
        {
            id: "p_mceslr", kind: "pub", domain: "neuro", x: 85, y: 185, label: "NeSy SLR '26",
            title: "Neuro-Symbolic AI in Education (SLR)",
            typeLabel: "Preprint • Neurocomputing Review",
            desc: "Synthesizes 40 PRISMA-vetted studies from 3,492 records and catalogs 92 framework-level neuro-symbolic educational systems.",
            metrics: [{ val: "92", lbl: "Frameworks" }, { val: "3,492", lbl: "Records" }],
            url: BASE + "papers/paper-mceslr.html",
            pdf: BASE + "papers/mce-slr.pdf"
        },
        {
            id: "p_mwp", kind: "pub", domain: "neuro", x: 115, y: 55, label: "IEEE TLT '26",
            title: "Bridging the AI–Education Divide",
            typeLabel: "Manuscript • IEEE TLT (Under Review)",
            desc: "PRISMA 2020 review identifying the 'Two Solitudes' gap in LLM math tutoring and formalizing the four-phase NSDT roadmap.",
            metrics: [{ val: "37", lbl: "MWP Studies" }, { val: "TLT", lbl: "Target Venue" }],
            url: BASE + "papers/paper-mwp.html"
        },
        {
            id: "p_ieir", kind: "pub", domain: "neuro", x: 115, y: 310, label: "IEIR '26",
            title: "When Right Isn't Right (IEIR 2026)",
            typeLabel: "Conference • IEIR 2026",
            desc: "Demonstrates how Z3 symbolic verification detects causal-ordering violations in LLM chain-of-thought math solutions.",
            metrics: [{ val: "Z3 SMT", lbl: "Verifier" }, { val: "GSM8K", lbl: "Benchmark" }],
            url: BASE + "news/ieir2026.html",
            pdf: BASE + "news/paperieir.pdf"
        },
        {
            id: "p_pinloop", kind: "pub", domain: "pedagogy", x: 645, y: 110, label: "Sensors '26",
            title: "Pedagogy-in-the-Loop (Sensors 2026)",
            typeLabel: "Q1 Journal • MDPI Sensors 26(21)",
            desc: "Benchmarks sub-120 ms edge auditing of AI tutors against a 6,834 ms local 3B LLM baseline across Guidance, Actionability, and Coherence.",
            metrics: [{ val: "58×", lbl: "Speedup" }, { val: "68.2%", lbl: "OOF Acc." }],
            url: BASE + "papers/paper-pinloop.html",
            pdf: BASE + "papers/pinloop.pdf"
        },
        {
            id: "p_alm", kind: "pub", domain: "edge", x: 668, y: 265, label: "Sensors '25",
            title: "Adaptive Lab Mentor (Sensors 2025)",
            typeLabel: "Q1 Journal • MDPI Sensors 25(24)",
            desc: "Real-time electrical sensing and 1D-CNN inference for personalized scaffolding in hands-on engineering labs.",
            metrics: [{ val: "93.3%", lbl: "Diagnostic" }, { val: "IoT", lbl: "Edge Node" }],
            url: BASE + "papers/paper-alm.html",
            pdf: BASE + "papers/alm.pdf"
        },
        {
            id: "p_eieai", kind: "pub", domain: "edge", x: 465, y: 405, label: "EIEAI '26",
            title: "Unified Diagnosis & Prognosis (IEEE EIEAI)",
            typeLabel: "IEEE Conference • Nov 2026",
            desc: "Physics-guided bond-wire degradation modeling fused with spiking neural networks for noise-robust motor drive diagnostics.",
            metrics: [{ val: ">0.99", lbl: "Crit. AUC" }, { val: "IEEE", lbl: "Xplore" }],
            url: BASE + "news/eieai2026.html",
            pdf: BASE + "news/papereieai.pdf"
        },
        {
            id: "p_emoai", kind: "pub", domain: "policy", x: 660, y: 378, label: "JKSU-CIS '26",
            title: "Blockchain Emotion AI Framework",
            typeLabel: "Journal • Springer Nature",
            desc: "Privacy-preserving DID-anchored affective analytics running at 1,200 sentences/s on edge-compatible classroom devices.",
            metrics: [{ val: "1,200/s", lbl: "Throughput" }, { val: "DID", lbl: "Privacy" }],
            url: BASE + "papers/paper-emoai.html",
            pdf: BASE + "papers/emoai.pdf"
        },
        {
            id: "p_policy", kind: "pub", domain: "policy", x: 485, y: 55, label: "Policy '26",
            title: "AI Governance: China, Singapore & EU",
            typeLabel: "Manuscript • Discover Education",
            desc: "Six-dimensional comparative analysis examining optimization versus restructuring imaginaries across seven authoritative policies.",
            metrics: [{ val: "κ = 1.00", lbl: "Reliability" }, { val: "3 Regions", lbl: "Scope" }],
            url: BASE + "papers/paper-aipolicy.html",
            pdf: BASE + "papers/aipolicy.pdf"
        },

        // Methods & Core Concepts (Slate diamonds)
        {
            id: "m_shap", kind: "method", domain: "pedagogy", x: 430, y: 245, label: "SHAP XAI",
            title: "Explainability & Feature Attribution",
            typeLabel: "Core Method • Interpretability",
            desc: "Shapley-value attribution verifying that fault detectors, tutor classifiers, and diagnostic pipelines ground decisions in physically or pedagogically meaningful cues.",
            metrics: [{ val: "Local", lbl: "Attribution" }, { val: "Global", lbl: "Audits" }],
            url: BASE + "about.html"
        },
        {
            id: "m_policy", kind: "method", domain: "policy", x: 615, y: 45, label: "AI Governance",
            title: "Comparative Educational AI Policy",
            typeLabel: "Core Domain • Policy & Ethics",
            desc: "Examining epistemic accountability, data privacy, and governance trajectories across international educational AI legislation.",
            metrics: [{ val: "7 Laws", lbl: "Analyzed" }, { val: "6 Axes", lbl: "Rubric" }],
            url: BASE + "papers/paper-aipolicy.html"
        },
        {
            id: "m_z3", kind: "method", domain: "neuro", x: 255, y: 360, label: "Z3 SMT",
            title: "Formal Verification & First-Order Logic",
            typeLabel: "Core Method • Automated Reasoning",
            desc: "Constraint-solving engine verifying intermediate mathematical derivations, causal variable dependencies, and didactic validity.",
            metrics: [{ val: "Deterministic", lbl: "Proof" }, { val: "Zero-Halluc.", lbl: "Guarantee" }],
            url: BASE + "news/ieir2026.html"
        }
    ];

    const GRAPH_EDGES = [
        ["nsdt", "p_mwp"], ["nsdt", "p_mceslr"], ["nsdt", "z3guard"], ["nsdt", "strucinx"],
        ["strucinx", "m_shap"], ["strucinx", "pinloop_fw"], ["strucinx", "p_mceslr"],
        ["z3guard", "p_ieir"], ["z3guard", "m_z3"], ["z3guard", "p_mceslr"],
        ["pinloop_fw", "p_pinloop"], ["pinloop_fw", "m_shap"], ["pinloop_fw", "p_policy"],
        ["alm_fw", "p_alm"], ["alm_fw", "m_shap"], ["alm_fw", "p_emoai"],
        ["snn_fw", "p_eieai"], ["snn_fw", "m_shap"], ["snn_fw", "alm_fw"],
        ["m_policy", "p_policy"], ["m_policy", "pinloop_fw"], ["m_z3", "p_ieir"],
        ["p_emoai", "m_policy"],
        ["socraticguard", "z3guard"], ["socraticguard", "pinloop_fw"], ["socraticguard", "nsdt"],
        ["socraticguard", "m_z3"], ["socraticguard", "m_policy"]
    ];

    const BLUEPRINTS = {
        socraticguard: {
            title: "SocraticGuard Runtime (Upcoming · Solo Author)",
            desc: "Dual-axis OpenAI-compatible proxy and Python SDK intercepting AI tutor replies before they reach learners.",
            stages: [
                { id: "sg1", label: "01. Tier 0", sub: "<5 ms Gate", detail: "<strong>Deterministic Gate:</strong> Blocks direct final-answer reveals, full-code solutions, and answer-dump openings in under 5 ms." },
                { id: "sg2", label: "02. Dual-Axis", sub: "SymPy/Z3 + AST", detail: "<strong>Symbolic &amp; Pedagogical Axes:</strong> Verifies math (SymPy/Z3) or Python (AST + isolated sandbox) alongside Pedagogy-in-the-Loop v2 criteria." },
                { id: "sg3", label: "03. CEGTR", sub: "1–2 Hop Repair", detail: "<strong>Targeted Repair:</strong> Emits a DiagnosticCounterexample and runs 1–2 bounded repair hops with spoiler-free Socratic hint fallback." },
                { id: "sg4", label: "04. Receipt", sub: "Audit + Gov.", detail: "<strong>Verifiable Audit Receipt:</strong> Outputs structured JSON governance receipts for socratic_strict, exam_prep, guided_discovery, and eu_cn_sg_transparent." }
            ]
        },
        nsdt: {
            title: "NSDT Four-Phase Didactic Pipeline",
            desc: "Click any stage to inspect how formal domain knowledge is transposed into verified, student-facing scaffolding.",
            stages: [
                { id: "s1", label: "01. Parse", sub: "Expert Knowledge", detail: "<strong>Phase I — Epistemic Decomposition:</strong> Extracts mathematical premises, units, and target concepts from curricular problems into typed symbolic atoms." },
                { id: "s2", label: "02. STG", sub: "State-Transform", detail: "<strong>Phase II — State-Transform Graph:</strong> Constructs an explicit directed acyclic graph linking valid operations between bound intermediate states." },
                { id: "s3", label: "03. Verify", sub: "FOL / Z3 Loop", detail: "<strong>Phase III — Neuro-Symbolic Guardrail:</strong> First-Order Logic and Z3 SMT reject any candidate LLM step that violates causal ordering or arithmetic equivalence." },
                { id: "s4", label: "04. Tutor", sub: "ASF Scaffold", detail: "<strong>Phase IV — Pedagogical Transposition:</strong> Emits a calibrated, step-level hint tailored to the learner's diagnosed Atomic Skill Failure." }
            ]
        },
        pinloop: {
            title: "Pedagogy-in-the-Loop (116.20 ms Edge Pipeline)",
            desc: "Lightweight hybrid classification architecture eliminating costly cloud LLM-as-a-judge calls.",
            stages: [
                { id: "p1", label: "01. Input", sub: "Dialogue Turn", detail: "<strong>Context Ingestion:</strong> Accepts student attempt, problem statement, and candidate AI tutor response inside local classroom RAM." },
                { id: "p2", label: "02. TF-IDF", sub: "Lexical Vectors", detail: "<strong>Sparse Feature Extraction:</strong> Deterministic n-gram vectorization trained under Stratified Group K-Fold CV to prevent semantic leakage." },
                { id: "p3", label: "03. XGBoost", sub: "MRBench Score", detail: "<strong>Taxonomy Classifier:</strong> Rates Guidance, Actionability, and Coherence simultaneously with SHAP-inspectable decision trees (F1 = 0.74)." },
                { id: "p4", label: "04. Rules", sub: "Safety Net", detail: "<strong>Deterministic Rule Layer:</strong> Preserves canonical pedagogical moves and blocks premature answer dumps (McNemar p = 0.25, mean latency 116.20 ms)." }
            ]
        },
        alm: {
            title: "Adaptive Lab Mentor (Cyber-Physical IoT Loop)",
            desc: "Closed-loop sensing, inference, and personalized guidance for hands-on electronics laboratories.",
            stages: [
                { id: "a1", label: "01. Sense", sub: "I/V Telemetry", detail: "<strong>Multi-Node IoT Acquisition:</strong> Captures real-time breadboard voltage, current, and waveform envelopes via local microcontroller nodes." },
                { id: "a2", label: "02. Filter", sub: "Edge Preproc.", detail: "<strong>Signal Conditioning:</strong> Removes line jitter and segments transient responses directly on Raspberry Pi / Jetson hardware—zero cloud upload." },
                { id: "a3", label: "03. 1D-CNN", sub: "Fault Class.", detail: "<strong>Diagnostic Inference:</strong> Classifies nominal, open-circuit, short, and polarity faults with 93.3% accuracy on lab telemetry benchmarks." },
                { id: "a4", label: "04. Guide", sub: "Bench Prompt", detail: "<strong>Adaptive Scaffolding:</strong> Surfaces targeted troubleshooting prompts on the student's workbench display before frustration escalates." }
            ]
        }
    };

    function getConnected(nodeId) {
        const set = new Set([nodeId]);
        GRAPH_EDGES.forEach(function (pair) {
            if (pair[0] === nodeId) set.add(pair[1]);
            if (pair[1] === nodeId) set.add(pair[0]);
        });
        return set;
    }

    function renderKnowledgeExplorer(mount) {
        let mode = "graph";
        let activeDomain = "all";
        let selectedId = "nsdt";
        let bpKey = "nsdt";
        let bpStageIdx = 0;

        mount.innerHTML = `
            <div class="kg-shell">
                <div class="kg-toolbar">
                    <div class="kg-mode-switch" role="tablist" aria-label="Explorer View Mode">
                        <button type="button" class="kg-mode-btn active" data-kg-mode="graph">Knowledge Graph</button>
                        <button type="button" class="kg-mode-btn" data-kg-mode="blueprint">Pipeline Blueprints</button>
                    </div>
                    <div class="kg-filters" id="kg-filter-group">
                        <button type="button" class="kg-filter-btn active" data-kg-domain="all">All Domains</button>
                        <button type="button" class="kg-filter-btn" data-kg-domain="neuro">Neuro-Symbolic</button>
                        <button type="button" class="kg-filter-btn" data-kg-domain="pedagogy">Pedagogical AI</button>
                        <button type="button" class="kg-filter-btn" data-kg-domain="edge">Edge &amp; IoT</button>
                        <button type="button" class="kg-filter-btn" data-kg-domain="policy">Governance</button>
                    </div>
                </div>
                <div id="kg-bp-picker" class="bp-picker" style="display:none;">
                    <button type="button" class="kg-filter-btn active" data-bp="nsdt">NSDT 4-Phase</button>
                    <button type="button" class="kg-filter-btn" data-bp="socraticguard">SocraticGuard Runtime</button>
                    <button type="button" class="kg-filter-btn" data-bp="pinloop">Pedagogy-in-the-Loop</button>
                    <button type="button" class="kg-filter-btn" data-bp="alm">Adaptive Lab Mentor</button>
                </div>
                <div class="kg-body">
                    <div class="kg-canvas-wrap" id="kg-canvas-wrap"></div>
                    <aside class="kg-inspector" id="kg-inspector" aria-live="polite"></aside>
                </div>
            </div>
        `;

        const canvasWrap = mount.querySelector("#kg-canvas-wrap");
        const inspector = mount.querySelector("#kg-inspector");
        const filterGroup = mount.querySelector("#kg-filter-group");
        const bpPicker = mount.querySelector("#kg-bp-picker");

        function renderGraph() {
            const connected = getConnected(selectedId);

            const edgesSvg = GRAPH_EDGES.map(function (pair) {
                const a = GRAPH_NODES.find(function (n) { return n.id === pair[0]; });
                const b = GRAPH_NODES.find(function (n) { return n.id === pair[1]; });
                if (!a || !b) return "";
                const domainMatch = activeDomain === "all" || a.domain === activeDomain || b.domain === activeDomain;
                const isHi = pair[0] === selectedId || pair[1] === selectedId;
                const cls = isHi ? "highlighted" : (!domainMatch ? "dimmed" : "");
                return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="kg-edge ${cls}" />`;
            }).join("");

            const nodesSvg = GRAPH_NODES.map(function (n) {
                const inDomain = activeDomain === "all" || n.domain === activeDomain || connected.has(n.id);
                const isSelected = n.id === selectedId;
                const cls = "kg-node" + (isSelected ? " selected" : "") + (!inDomain ? " dimmed" : "");
                let shape = "";
                if (n.kind === "framework") {
                    shape = `<rect class="kg-node-shape" x="${n.x - 16}" y="${n.y - 16}" width="32" height="32" rx="3" fill="var(--primary)" stroke="var(--surface)" stroke-width="1.5" />`;
                } else if (n.kind === "pub") {
                    shape = `<circle class="kg-node-shape" cx="${n.x}" cy="${n.y}" r="12" fill="var(--accent)" stroke="var(--surface)" stroke-width="1.5" />`;
                } else {
                    const pts = `${n.x},${n.y - 14} ${n.x + 14},${n.y} ${n.x},${n.y + 14} ${n.x - 14},${n.y}`;
                    shape = `<polygon class="kg-node-shape" points="${pts}" fill="var(--surface)" stroke="var(--ink-soft)" stroke-width="1.6" />`;
                }
                const labelY = n.y + (n.kind === "framework" ? 30 : 25);
                return `
                    <g class="${cls}" data-node-id="${n.id}" tabindex="0" role="button" aria-label="${n.title}">
                        <circle cx="${n.x}" cy="${n.y}" r="24" fill="transparent" />
                        ${shape}
                        <text x="${n.x}" y="${labelY}" text-anchor="middle" class="kg-node-label">${n.label}</text>
                    </g>
                `;
            }).join("");

            canvasWrap.innerHTML = `
                <svg viewBox="0 0 755 450" class="kg-svg" role="img" aria-label="AIEDTech Research Knowledge Graph">
                    ${edgesSvg}
                    ${nodesSvg}
                </svg>
                <div class="kg-legend">
                    <span class="kg-legend-item"><span class="kg-swatch sw-fw"></span> Core Framework</span>
                    <span class="kg-legend-item"><span class="kg-swatch sw-pub"></span> Publication / Manuscript</span>
                    <span class="kg-legend-item"><span class="kg-swatch sw-m"></span> Method / Domain</span>
                    <span style="margin-left:auto;">Click any node to inspect subgraph</span>
                </div>
            `;

            canvasWrap.querySelectorAll(".kg-node").forEach(function (el) {
                const id = el.getAttribute("data-node-id");
                el.addEventListener("click", function () {
                    selectedId = id;
                    renderGraph();
                    renderInspector();
                });
                el.addEventListener("keydown", function (e) {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        selectedId = id;
                        renderGraph();
                        renderInspector();
                    }
                });
            });
        }

        function renderInspector() {
            const node = GRAPH_NODES.find(function (n) { return n.id === selectedId; }) || GRAPH_NODES[0];
            const neighborIds = Array.from(getConnected(node.id)).filter(function (id) { return id !== node.id; });
            const neighbors = neighborIds.map(function (id) {
                return GRAPH_NODES.find(function (n) { return n.id === id; });
            }).filter(Boolean);

            const metricsHtml = (node.metrics || []).map(function (m) {
                return `<div class="kg-metric-box"><div class="kg-metric-val">${m.val}</div><div class="kg-metric-lbl">${m.lbl}</div></div>`;
            }).join("");

            const connHtml = neighbors.map(function (nb) {
                const kindShort = nb.kind === "framework" ? "FW" : (nb.kind === "pub" ? "PAPER" : "METHOD");
                return `<button type="button" class="kg-conn-btn" data-jump-id="${nb.id}"><span>${nb.label}</span><span class="kg-conn-tag">${kindShort}</span></button>`;
            }).join("");

            inspector.innerHTML = `
                <div>
                    <div class="kg-insp-type">${node.typeLabel}</div>
                    <h3 class="kg-insp-title">${node.title}</h3>
                    <p class="kg-insp-desc">${node.desc}</p>
                    <div class="kg-insp-metrics">${metricsHtml}</div>
                    <div class="kg-conn-title">Connected Research Nodes (${neighbors.length})</div>
                    <div class="kg-conn-list">${connHtml}</div>
                </div>
                <div class="kg-insp-actions">
                    <a href="${node.url}" class="btn-primary" style="padding:0.55rem 1.05rem; font-size:0.78rem;">Open Dossier &rarr;</a>
                    ${node.pdf ? `<a href="${node.pdf}" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="padding:0.55rem 1rem; font-size:0.78rem;">Read PDF</a>` : ""}
                </div>
            `;

            inspector.querySelectorAll("[data-jump-id]").forEach(function (btn) {
                btn.addEventListener("click", function () {
                    selectedId = btn.getAttribute("data-jump-id");
                    renderGraph();
                    renderInspector();
                });
            });
        }

        function renderBlueprint() {
            const bp = BLUEPRINTS[bpKey] || BLUEPRINTS.nsdt;
            const stages = bp.stages;
            const activeStage = stages[bpStageIdx] || stages[0];

            const xs = [20, 200, 380, 560];
            const lines = [0, 1, 2].map(function (i) {
                return `<path d="M ${xs[i] + 150} 145 L ${xs[i + 1]} 145" class="bp-flow-line" />`;
            }).join("");

            const boxes = stages.map(function (s, i) {
                const isAct = i === bpStageIdx;
                return `
                    <g class="bp-stage ${isAct ? "active" : ""}" data-bp-idx="${i}" tabindex="0" role="button">
                        <rect x="${xs[i]}" y="95" width="150" height="100" rx="3" fill="var(--surface)" stroke="${isAct ? "var(--accent)" : "var(--rule-strong)"}" stroke-width="${isAct ? "2" : "1.2"}" />
                        <rect x="${xs[i]}" y="95" width="150" height="6" fill="${isAct ? "var(--accent)" : "var(--primary)"}" />
                        <text x="${xs[i] + 75}" y="138" text-anchor="middle" style="font-family:var(--serif); font-size:16px; fill:var(--ink); font-weight:500;">${s.label}</text>
                        <text x="${xs[i] + 75}" y="162" text-anchor="middle" style="font-family:var(--mono); font-size:10px; fill:var(--muted);">${s.sub}</text>
                    </g>
                `;
            }).join("");

            canvasWrap.innerHTML = `
                <svg viewBox="0 0 730 290" class="bp-flow-svg" role="img" aria-label="${bp.title}">
                    ${lines}
                    ${boxes}
                    <path d="M 635 195 L 635 238 L 95 238 L 95 197" class="bp-flow-line" style="stroke-opacity:0.45;" />
                    <text x="365" y="258" text-anchor="middle" style="font-family:var(--mono); font-size:9.5px; fill:var(--muted);">CLOSED-LOOP AUDIT &amp; VERIFICATION FEEDBACK</text>
                </svg>
                <div class="kg-legend">
                    <span>Click any stage box above to inspect architectural inputs &amp; invariants</span>
                </div>
            `;

            inspector.innerHTML = `
                <div>
                    <div class="kg-insp-type">Architecture Blueprint</div>
                    <h3 class="kg-insp-title">${bp.title}</h3>
                    <p class="kg-insp-desc">${bp.desc}</p>
                    <div class="sb-verdict-box" style="margin-top:0.5rem;">
                        <p class="sb-verdict-summary">${activeStage.detail}</p>
                    </div>
                </div>
                <div class="kg-insp-actions">
                    <a href="${BASE}publications.html" class="btn-primary" style="padding:0.55rem 1.05rem; font-size:0.78rem;">View Supporting Papers &rarr;</a>
                </div>
            `;

            canvasWrap.querySelectorAll(".bp-stage").forEach(function (el) {
                el.addEventListener("click", function () {
                    bpStageIdx = parseInt(el.getAttribute("data-bp-idx"), 10) || 0;
                    renderBlueprint();
                });
            });
        }

        function refresh() {
            if (mode === "graph") {
                filterGroup.style.display = "flex";
                bpPicker.style.display = "none";
                renderGraph();
                renderInspector();
            } else {
                filterGroup.style.display = "none";
                bpPicker.style.display = "flex";
                renderBlueprint();
            }
        }

        mount.querySelectorAll("[data-kg-mode]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                mount.querySelectorAll("[data-kg-mode]").forEach(function (b) { b.classList.remove("active"); });
                btn.classList.add("active");
                mode = btn.getAttribute("data-kg-mode");
                refresh();
            });
        });

        mount.querySelectorAll("[data-kg-domain]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                mount.querySelectorAll("[data-kg-domain]").forEach(function (b) { b.classList.remove("active"); });
                btn.classList.add("active");
                activeDomain = btn.getAttribute("data-kg-domain");
                refresh();
            });
        });

        mount.querySelectorAll("[data-bp]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                mount.querySelectorAll("[data-bp]").forEach(function (b) { b.classList.remove("active"); });
                btn.classList.add("active");
                bpKey = btn.getAttribute("data-bp");
                bpStageIdx = 0;
                renderBlueprint();
            });
        });

        refresh();
    }

    function boot() {
        const mount = document.getElementById("lab-knowledge-explorer");
        if (mount) renderKnowledgeExplorer(mount);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();
