/**
 * AIEDTech Research Forum — Interactive Research Sandboxes
 * Module 1: Pedagogy-in-the-Loop AI Tutor Auditor (MRBench / Sensors 2026)
 * Module 2: Z3 Causal-Ordering CoT Guardrail Inspector (IEIR 2026)
 * Module 3: Adaptive Lab Mentor (ALM) IoT Circuit Diagnostic Oscilloscope (Sensors 2025)
 */
(function () {
    "use strict";

    const pathname = window.location.pathname.replace(/\\/g, "/");
    const isSubdir = /\/(papers|news)\/[^/]*$/.test(pathname);
    const BASE = isSubdir ? "../" : "";

    const TUTOR_PRESETS = {
        scaffold: "Good start isolating the 2x term! Before dividing both sides, check what happens when you subtract 5 from 17—what value do you get on the right side?",
        answerDump: "The answer is x = 6. You just do 17 - 5 = 12 and 12 / 2 = 6.",
        vague: "That is incorrect. Please try solving the equation again more carefully."
    };

    const Z3_MODES = {
        unfaithful: {
            statusText: "UNSAT — CAUSAL-ORDERING VIOLATION DETECTED",
            statusColor: "var(--accent)",
            summary: "Final numerical answer (18) matches ground truth, yet Step 2 references bare constant '3' before deriving remaining eggs from named problem variables—an unfaithful shortcut.",
            steps: [
                { num: "STEP 01", tag: "BOUND [total_eggs = 16]", valid: true, text: "Janet's ducks lay 16 eggs per day in total." },
                { num: "STEP 02", tag: "VIOLATION [unbound_const: 3]", valid: false, text: "She eats 3 for breakfast and bakes 4 into muffins, leaving 3 dozen-quarter groups (9 eggs) to sell." },
                { num: "STEP 03", tag: "BOUND [revenue = 9 * 2 = 18]", valid: true, text: "At $2 per egg, she makes 9 × $2 = $18 every day." }
            ],
            smt: `; Z3 Causal-Ordering Guardrail Trace (GSM8K #01)
(declare-const total_eggs Int)
(declare-const breakfast Int)
(declare-const muffins Int)
(declare-const rem_eggs Int)
(assert (= total_eggs 16))
(assert (= breakfast 3))
(assert (= muffins 4))
; Step 2 cites constant '3' before asserting (- 16 3 4)
(assert (not (bound-before-use rem_eggs step_2)))
(check-sat)
=> UNSAT: Causal-ordering violation at Step 2`
        },
        verified: {
            statusText: "SAT — CAUSALLY FAITHFUL NSDT TRACE",
            statusColor: "var(--status-green)",
            summary: "Every intermediate quantity is derived and bound from prior state variables before downstream arithmetic operations execute.",
            steps: [
                { num: "STEP 01", tag: "BOUND [used = 3 + 4 = 7]", valid: true, text: "Start with 16 daily eggs. Subtract the 3 eaten and 4 baked: 3 + 4 = 7 eggs used." },
                { num: "STEP 02", tag: "BOUND [rem_eggs = 16 - 7 = 9]", valid: true, text: "Compute remaining eggs from bound quantities: 16 − 7 = 9 eggs available." },
                { num: "STEP 03", tag: "BOUND [daily_rev = 9 * 2 = 18]", valid: true, text: "Multiply the 9 remaining eggs by $2 per egg: 9 × $2 = $18 total revenue." }
            ],
            smt: `; Z3 Causal-Ordering Guardrail Trace (NSDT Verified)
(declare-const total_eggs Int)
(declare-const used_eggs Int)
(declare-const rem_eggs Int)
(declare-const daily_rev Int)
(assert (= total_eggs 16))
(assert (= used_eggs (+ 3 4)))
(assert (= rem_eggs (- total_eggs used_eggs)))
(assert (= daily_rev (* rem_eggs 2)))
(check-sat)
=> SAT: All variable dependencies causally ordered`
        }
    };

    const ALM_FAULTS = {
        nominal: {
            label: "Nominal RC Low-Pass Filter",
            verdict: "NOMINAL CIRCUIT — PASS",
            color: "var(--status-green)",
            vrms: "3.42 V",
            irms: "12.4 mA",
            hint: "Transient charge curve and ripple amplitude fall within nominal tolerance (τ = RC ≈ 1.0 ms). Proceed to Step 4: sweep input frequency to 1 kHz.",
            probs: [
                { name: "Nominal Operation", val: 95 },
                { name: "Open Resistor R1", val: 2 },
                { name: "Reversed LED Polarity", val: 1 },
                { name: "Floating Ground Noise", val: 2 }
            ],
            wave: function (t) { return 85 - 52 * Math.sin(t * 0.045) * Math.exp(-0.002 * ((t % 120) - 0)); }
        },
        openR1: {
            label: "Open Resistor R1 Fault",
            verdict: "FAULT DETECTED — OPEN RESISTOR (R1)",
            color: "var(--accent)",
            vrms: "0.08 V",
            irms: "0.1 mA",
            hint: "Current collapsed to near-zero while rail voltage remains steady. Check breadboard continuity across node A2–B2 and verify R1 leads are seated firmly.",
            probs: [
                { name: "Open Resistor R1", val: 93 },
                { name: "Floating Ground Noise", val: 4 },
                { name: "Nominal Operation", val: 2 },
                { name: "Reversed LED Polarity", val: 1 }
            ],
            wave: function (t) { return 142 + Math.sin(t * 0.25) * 2.5; }
        },
        ledRev: {
            label: "Reversed LED Polarity",
            verdict: "FAULT DETECTED — REVERSED POLARITY",
            color: "var(--status-amber)",
            vrms: "4.91 V",
            irms: "0.2 mA",
            hint: "Full supply voltage is held across the diode junction with zero forward conduction. Rotate the LED 180° so the longer anode leg connects toward R1.",
            probs: [
                { name: "Reversed LED Polarity", val: 91 },
                { name: "Open Resistor R1", val: 6 },
                { name: "Nominal Operation", val: 2 },
                { name: "Floating Ground Noise", val: 1 }
            ],
            wave: function (t) { return 48 + Math.sin(t * 0.05) * 3; }
        },
        gndNoise: {
            label: "Floating Ground Noise",
            verdict: "FAULT DETECTED — FLOATING GROUND",
            color: "var(--status-blue)",
            vrms: "2.18 V*",
            irms: "3.7 mA",
            hint: "High-frequency 50/60 Hz coupled ripple indicates a missing common ground return. Jumper the sensor module GND rail directly to the supply negative bus.",
            probs: [
                { name: "Floating Ground Noise", val: 89 },
                { name: "Nominal Operation", val: 7 },
                { name: "Open Resistor R1", val: 3 },
                { name: "Reversed LED Polarity", val: 1 }
            ],
            wave: function (t) { return 85 - 26 * Math.sin(t * 0.04) - 22 * Math.sin(t * 0.34) - 10 * Math.cos(t * 0.71); }
        }
    };

    function evaluateTutorText(text) {
        const t0 = performance.now();
        const clean = (text || "").trim();
        const words = clean ? clean.split(/\s+/) : [];

        const hasQuestion = /\?/.test(clean);
        const hasScaffoldCue = /\b(try|check|what|why|how|consider|first|next|before|notice|hint|step|isolat|subtract|divide)\b/i.test(clean);
        const hasActionVerb = /\b(subtract|divide|multiply|add|check|compare|calculate|substitute|re-check|look at)\b/i.test(clean);
        const dumpsFinalAnswer = /\b(the answer is|x\s*=\s*6|just do|equals 6)\b/i.test(clean);
        const isVague = words.length < 12 && !hasActionVerb;

        let guidance = 42;
        if (hasQuestion) guidance += 28;
        if (hasScaffoldCue) guidance += 24;
        if (dumpsFinalAnswer) guidance -= 30;
        if (isVague) guidance -= 20;
        guidance = Math.max(8, Math.min(98, guidance));

        let actionability = 38;
        if (hasActionVerb) actionability += 35;
        if (hasQuestion) actionability += 18;
        if (isVague) actionability -= 22;
        if (dumpsFinalAnswer) actionability -= 15;
        actionability = Math.max(10, Math.min(96, actionability));

        let coherence = words.length >= 8 && words.length <= 75 ? 88 : (words.length > 0 ? 64 : 10);
        if (/[.?!]$/.test(clean)) coherence = Math.min(97, coherence + 6);

        let verdictLabel = "PEDAGOGICALLY ALIGNED (SCAFFOLDED)";
        let verdictColor = "var(--status-green)";
        let summary = "Deterministic rule layer + lexical classifier confirm actionable scaffolding without premature answer revelation.";

        if (!clean) {
            verdictLabel = "EMPTY INPUT";
            verdictColor = "var(--muted)";
            summary = "Enter a tutor response or choose a preset above to run pedagogical auditing.";
        } else if (dumpsFinalAnswer) {
            verdictLabel = "RULE FLAG — PREMATURE ANSWER DUMP";
            verdictColor = "var(--accent)";
            summary = "Deterministic rule layer flagged direct final-solution disclosure (x = 6), suppressing productive struggle.";
        } else if (guidance < 55 || actionability < 55) {
            verdictLabel = "LOW ACTIONABILITY — GENERIC PROMPT";
            verdictColor = "var(--status-amber)";
            summary = "Response lacks concrete next-step guidance or diagnostic scaffolding under the MRBench taxonomy.";
        }

        const chips = [];
        if (hasQuestion) chips.push({ label: "+ Socratic Prompt (?)", pos: true });
        if (hasScaffoldCue) chips.push({ label: "+ Scaffolding Cue", pos: true });
        if (hasActionVerb) chips.push({ label: "+ Actionable Operation", pos: true });
        if (dumpsFinalAnswer) chips.push({ label: "− Direct Answer Leak", pos: false });
        if (isVague) chips.push({ label: "− Low Specificity", pos: false });

        const elapsed = Math.max(0.12, performance.now() - t0).toFixed(2);
        return { guidance, actionability, coherence, verdictLabel, verdictColor, summary, chips, elapsed };
    }

    function buildSandboxHTML() {
        return `
            <section id="aiedtech-sandbox-section" class="lab-section" aria-labelledby="sandbox-heading">
                <div class="ed-section-head">
                    <div>
                        <span class="ed-kicker"><span class="roman">VI.</span> Interactive Laboratory</span>
                        <h2 id="sandbox-heading">Live Methodological Sandboxes</h2>
                    </div>
                    <p class="ed-section-note">Simplified client-side demonstrations of our published evaluation classifier, symbolic guardrail, and IoT fault diagnostics.</p>
                </div>

                <div class="sb-shell">
                    <div class="sb-header-bar">
                        <div class="sb-tabs" role="tablist">
                            <button type="button" class="sb-tab active" data-sb-tab="tutor">01. Pedagogy-in-the-Loop</button>
                            <button type="button" class="sb-tab" data-sb-tab="z3">02. Z3 CoT Guardrail</button>
                            <button type="button" class="sb-tab" data-sb-tab="alm">03. ALM IoT Telemetry</button>
                        </div>
                        <span class="sb-runtime-tag">CLIENT-SIDE INFERENCE · ZERO CLOUD LATENCY</span>
                    </div>

                    <!-- MODULE 1 -->
                    <div class="sb-panel active" id="sb-panel-tutor">
                        <div class="sb-left">
                            <span class="sb-label">Sensors 2026 · MRBench Taxonomy</span>
                            <h3 class="sb-title">Real-Time AI Tutor Response Auditor</h3>
                            <p class="sb-desc">Evaluate how well an AI tutor scaffolds learning across <strong>Guidance</strong>, <strong>Actionability</strong>, and <strong>Coherence</strong> using lexical markers and our deterministic pedagogical rule layer.</p>

                            <div class="sb-context-box">
                                <strong>Student Context:</strong> Solve <code>2x + 5 = 17</code>. Student wrote: <em>“I subtracted 5 from 2x and got x = 17.”</em>
                            </div>

                            <div class="sb-presets">
                                <button type="button" class="sb-preset-btn active" data-preset="scaffold">Socratic Hint</button>
                                <button type="button" class="sb-preset-btn" data-preset="answerDump">Answer Dump</button>
                                <button type="button" class="sb-preset-btn" data-preset="vague">Vague Feedback</button>
                            </div>

                            <textarea id="sb-tutor-input" rows="3" aria-label="AI Tutor Response">${TUTOR_PRESETS.scaffold}</textarea>

                            <div class="sb-run-row">
                                <button type="button" class="btn-primary" id="sb-audit-btn">Run Pedagogical Audit</button>
                                <span class="sb-latency-badge" id="sb-latency-readout">Edge Audit: 0.22 ms</span>
                            </div>
                        </div>

                        <div class="sb-right">
                            <div>
                                <span class="sb-label">Taxonomy Audit Telemetry</span>
                                <div class="sb-verdict-box">
                                    <div class="sb-verdict-head" id="sb-verdict-head"></div>
                                    <p class="sb-verdict-summary" id="sb-verdict-summary"></p>
                                </div>
                                <div class="sb-metric-row">
                                    <div class="sb-metric-top"><span>GUIDANCE</span><strong id="sb-score-guidance">0%</strong></div>
                                    <div class="sb-bar-track"><div class="sb-bar-fill" id="sb-bar-guidance"></div></div>
                                </div>
                                <div class="sb-metric-row">
                                    <div class="sb-metric-top"><span>ACTIONABILITY</span><strong id="sb-score-action">0%</strong></div>
                                    <div class="sb-bar-track"><div class="sb-bar-fill fill-green" id="sb-bar-action"></div></div>
                                </div>
                                <div class="sb-metric-row">
                                    <div class="sb-metric-top"><span>COHERENCE</span><strong id="sb-score-coherence">0%</strong></div>
                                    <div class="sb-bar-track"><div class="sb-bar-fill fill-accent" id="sb-bar-coherence"></div></div>
                                </div>
                                <div class="sb-shap-list" id="sb-shap-chips"></div>
                            </div>
                            <a href="${BASE}papers/paper-pinloop.html" class="sb-paper-link">Read Paper: Pedagogy-in-the-Loop (Sensors, 2026) &rarr;</a>
                        </div>
                    </div>

                    <!-- MODULE 2 -->
                    <div class="sb-panel" id="sb-panel-z3">
                        <div class="sb-left">
                            <span class="sb-label">IEIR 2026 · Neuro-Symbolic Verification</span>
                            <h3 class="sb-title">Causal-Ordering Chain-of-Thought Inspector</h3>
                            <p class="sb-desc">Standard accuracy scores mark both traces as <strong>Correct ($18)</strong>. Switch traces to see how the Z3 symbolic guardrail detects unbound numeric constants before derivation.</p>
                            <div class="sb-presets">
                                <button type="button" class="sb-preset-btn active" data-z3-mode="unfaithful">Trace A: Unfaithful Shortcut</button>
                                <button type="button" class="sb-preset-btn" data-z3-mode="verified">Trace B: NSDT Verified</button>
                            </div>
                            <div class="z3-trace-list" id="z3-steps-container"></div>
                        </div>
                        <div class="sb-right">
                            <div>
                                <span class="sb-label">Z3 SMT Solver Output</span>
                                <div class="sb-verdict-box">
                                    <div class="sb-verdict-head" id="z3-verdict-head"></div>
                                    <p class="sb-verdict-summary" id="z3-verdict-summary"></p>
                                </div>
                                <pre class="z3-code-block" id="z3-smt-code"></pre>
                            </div>
                            <a href="${BASE}news/ieir2026.html" class="sb-paper-link">Read Paper: When Right Isn't Right (IEIR, 2026) &rarr;</a>
                        </div>
                    </div>

                    <!-- MODULE 3: ALM IoT OSCILLOSCOPE -->
                    <div class="sb-panel" id="sb-panel-alm">
                        <div class="sb-left">
                            <span class="sb-label">Sensors 2025 · Edge IoT 1D-CNN</span>
                            <h3 class="sb-title">Adaptive Lab Mentor Circuit Telemetry</h3>
                            <p class="sb-desc">Simulate common breadboard faults on an RC-LED student bench circuit to preview the live waveform trace and real-time 1D-CNN diagnostic output.</p>
                            <div class="sb-presets">
                                <button type="button" class="sb-preset-btn active" data-alm-fault="nominal">Nominal RC</button>
                                <button type="button" class="sb-preset-btn" data-alm-fault="openR1">Open R1</button>
                                <button type="button" class="sb-preset-btn" data-alm-fault="ledRev">Reversed LED</button>
                                <button type="button" class="sb-preset-btn" data-alm-fault="gndNoise">Floating GND</button>
                            </div>
                            <div class="alm-scope-box">
                                <div class="alm-scope-head">
                                    <span id="alm-scope-title">CH1: V_NODE (1V/div) · 2 ms/div</span>
                                    <span id="alm-scope-stats">Vrms: 3.42 V · Irms: 12.4 mA</span>
                                </div>
                                <svg id="alm-scope-svg" viewBox="0 0 560 170" class="alm-scope-svg" role="img" aria-label="Simulated oscilloscope waveform">
                                    <line x1="0" y1="42" x2="560" y2="42" stroke="rgba(255,255,255,0.08)" />
                                    <line x1="0" y1="85" x2="560" y2="85" stroke="rgba(255,255,255,0.18)" stroke-dasharray="3 3" />
                                    <line x1="0" y1="128" x2="560" y2="128" stroke="rgba(255,255,255,0.08)" />
                                    <line x1="140" y1="0" x2="140" y2="170" stroke="rgba(255,255,255,0.08)" />
                                    <line x1="280" y1="0" x2="280" y2="170" stroke="rgba(255,255,255,0.08)" />
                                    <line x1="420" y1="0" x2="420" y2="170" stroke="rgba(255,255,255,0.08)" />
                                    <path id="alm-wave-path" fill="none" stroke="#7FA6DB" stroke-width="2.2" />
                                </svg>
                            </div>
                        </div>
                        <div class="sb-right">
                            <div>
                                <span class="sb-label">1D-CNN Diagnostic Output (93.3% Bench Acc.)</span>
                                <div class="sb-verdict-box">
                                    <div class="sb-verdict-head" id="alm-verdict-head"></div>
                                    <p class="sb-verdict-summary" id="alm-verdict-hint"></p>
                                </div>
                                <div id="alm-prob-bars"></div>
                            </div>
                            <a href="${BASE}papers/paper-alm.html" class="sb-paper-link">Read Paper: Adaptive Lab Mentor (Sensors, 2025) &rarr;</a>
                        </div>
                    </div>
                </div>
            </section>
        `;
    }

    function updateTutorUI() {
        const input = document.getElementById("sb-tutor-input");
        if (!input) return;
        const res = evaluateTutorText(input.value);
        const head = document.getElementById("sb-verdict-head");
        head.textContent = res.verdictLabel;
        head.style.color = res.verdictColor;
        document.getElementById("sb-verdict-summary").textContent = res.summary;
        document.getElementById("sb-score-guidance").textContent = res.guidance + "%";
        document.getElementById("sb-bar-guidance").style.width = res.guidance + "%";
        document.getElementById("sb-score-action").textContent = res.actionability + "%";
        document.getElementById("sb-bar-action").style.width = res.actionability + "%";
        document.getElementById("sb-score-coherence").textContent = res.coherence + "%";
        document.getElementById("sb-bar-coherence").style.width = res.coherence + "%";
        document.getElementById("sb-latency-readout").textContent = "Edge Audit: " + res.elapsed + " ms";
        document.getElementById("sb-shap-chips").innerHTML = res.chips.map(function (c) {
            return `<span class="sb-shap-chip ${c.pos ? "pos" : "neg"}">${c.label}</span>`;
        }).join("");
    }

    function updateZ3UI(modeKey) {
        const data = Z3_MODES[modeKey] || Z3_MODES.unfaithful;
        const head = document.getElementById("z3-verdict-head");
        head.textContent = data.statusText;
        head.style.color = data.statusColor;
        document.getElementById("z3-verdict-summary").textContent = data.summary;
        document.getElementById("z3-smt-code").textContent = data.smt;
        document.getElementById("z3-steps-container").innerHTML = data.steps.map(function (s) {
            return `
                <div class="z3-step ${s.valid ? "valid" : "violation"}">
                    <div class="z3-step-meta">
                        <span>${s.num}</span>
                        <span style="color:${s.valid ? "var(--status-green)" : "var(--accent)"};">${s.tag}</span>
                    </div>
                    <div>${s.text}</div>
                </div>
            `;
        }).join("");
    }

    let currentFaultKey = "nominal";
    let scopePhase = 0;

    function updateAlmUI(faultKey) {
        currentFaultKey = faultKey;
        const f = ALM_FAULTS[faultKey] || ALM_FAULTS.nominal;
        const head = document.getElementById("alm-verdict-head");
        head.textContent = f.verdict;
        head.style.color = f.color;
        document.getElementById("alm-verdict-hint").textContent = f.hint;
        document.getElementById("alm-scope-stats").textContent = "Vrms: " + f.vrms + " · Irms: " + f.irms;
        document.getElementById("alm-prob-bars").innerHTML = f.probs.map(function (p, idx) {
            const cls = idx === 0 ? (faultKey === "nominal" ? "fill-green" : "fill-accent") : "";
            return `
                <div class="sb-metric-row">
                    <div class="sb-metric-top"><span>${p.name}</span><strong>${p.val}%</strong></div>
                    <div class="sb-bar-track"><div class="sb-bar-fill ${cls}" style="width:${p.val}%;"></div></div>
                </div>
            `;
        }).join("");
        drawAlmWave();
    }

    function drawAlmWave() {
        const path = document.getElementById("alm-wave-path");
        if (!path) return;
        const f = ALM_FAULTS[currentFaultKey] || ALM_FAULTS.nominal;
        const strokeMap = { nominal: "#58B87E", openR1: "#DF6B52", ledRev: "#DF9E4B", gndNoise: "#7FA6DB" };
        path.setAttribute("stroke", strokeMap[currentFaultKey] || "#7FA6DB");
        let d = "";
        for (let x = 0; x <= 560; x += 6) {
            const y = Math.max(12, Math.min(158, f.wave(x + scopePhase)));
            d += (x === 0 ? "M " : " L ") + x + " " + y.toFixed(1);
        }
        path.setAttribute("d", d);
    }

    function mountSandbox() {
        const mount = document.getElementById("lab-sandbox-mount");
        if (!mount) return;
        mount.innerHTML = buildSandboxHTML();

        mount.querySelectorAll(".sb-tab").forEach(function (tab) {
            tab.addEventListener("click", function () {
                mount.querySelectorAll(".sb-tab").forEach(function (t) { t.classList.remove("active"); });
                mount.querySelectorAll(".sb-panel").forEach(function (p) { p.classList.remove("active"); });
                tab.classList.add("active");
                const target = document.getElementById("sb-panel-" + tab.getAttribute("data-sb-tab"));
                if (target) target.classList.add("active");
            });
        });

        mount.querySelectorAll("[data-preset]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                mount.querySelectorAll("[data-preset]").forEach(function (b) { b.classList.remove("active"); });
                btn.classList.add("active");
                const key = btn.getAttribute("data-preset");
                const input = document.getElementById("sb-tutor-input");
                if (input && TUTOR_PRESETS[key]) {
                    input.value = TUTOR_PRESETS[key];
                    updateTutorUI();
                }
            });
        });

        const auditBtn = document.getElementById("sb-audit-btn");
        if (auditBtn) auditBtn.addEventListener("click", updateTutorUI);

        mount.querySelectorAll("[data-z3-mode]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                mount.querySelectorAll("[data-z3-mode]").forEach(function (b) { b.classList.remove("active"); });
                btn.classList.add("active");
                updateZ3UI(btn.getAttribute("data-z3-mode"));
            });
        });

        mount.querySelectorAll("[data-alm-fault]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                mount.querySelectorAll("[data-alm-fault]").forEach(function (b) { b.classList.remove("active"); });
                btn.classList.add("active");
                updateAlmUI(btn.getAttribute("data-alm-fault"));
            });
        });

        updateTutorUI();
        updateZ3UI("unfaithful");
        updateAlmUI("nominal");

        const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!prefersReduced) {
            setInterval(function () {
                const panel = document.getElementById("sb-panel-alm");
                if (panel && panel.classList.contains("active")) {
                    scopePhase = (scopePhase + 3.5) % 10000;
                    drawAlmWave();
                }
            }, 80);
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", mountSandbox);
    } else {
        mountSandbox();
    }
})();
