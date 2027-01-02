---
id: "socraticguard"
slug: "paper-socraticguard"
routeSection: "papers"
order: 11
category: "software"
statusLabel: "Upcoming Project"
badgeClass: "tag-purple"
year: "JAN 2027"
date: "2027-01-02"
featuredHero: false
featuredShowcase: false
feedCategory: ""
title: "SocraticGuard: Dual-Axis Neuro-Symbolic Guardrail & Counterexample-Guided Repair Runtime for Trustworthy AI Tutors"
authors: ["Hasan, M. S."]
authorKeys: ["shakib"]
venue: "Upcoming Open-Source Research Runtime · AIEDTech Research Forum (GitHub)"
doi: ""
publisherUrl: "https://github.com/iskb-official/SocraticGuard"
pdf: ""
supplementPdf: ""
codeUrl: "https://github.com/iskb-official/SocraticGuard"
image: ""
venueTag: "Upcoming Runtime • GitHub"
summary: "Solo-authored OpenAI-compatible proxy and Python SDK coupling SymPy/Z3 & AST sandbox verification with <5 ms pedagogical screening, counterexample-guided repair (CEGTR), and verifiable governance audit receipts."
keywords: ["Neuro-Symbolic Guardrail", "AI Tutors", "SymPy", "Z3 SMT Solver", "Pedagogy-in-the-Loop", "Counterexample-Guided Repair", "AI Governance", "Python SDK"]
apa: "Hasan, M. S. (2027). SocraticGuard: Dual-Axis Neuro-Symbolic Guardrail & Counterexample-Guided Repair Runtime for Trustworthy AI Tutors [Computer software]. AIEDTech Research Forum. https://github.com/iskb-official/SocraticGuard"
bibtex: "@software{hasan2027socraticguard,\n  title = {SocraticGuard: Dual-Axis Neuro-Symbolic Guardrail & Counterexample-Guided Repair Runtime for Trustworthy AI Tutors},\n  author = {Hasan, Md Shakib},\n  year = {2027},\n  publisher = {AIEDTech Research Forum},\n  url = {https://github.com/iskb-official/SocraticGuard},\n  note = {Upcoming open-source research runtime (solo author)}\n}"
journalMetricsHtml: ""
citationMeta:
  publicationDate: "2027/01/02"
  publisher: "AIEDTech Research Forum (GitHub)"
  authorFull: ["Hasan, Md Shakib"]
---

**SocraticGuard** is an upcoming, solo-authored open-source research runtime by **Md Shakib Hasan** designed as a model-agnostic, OpenAI-compatible proxy and Python SDK that sits between any LLM/SLM and the learner. Before a tutor reply reaches the student, SocraticGuard verifies every turn along two complementary axes, repairs failing drafts with symbolic counterexamples, and emits a structured governance audit receipt.

**1. Axis 1 — Symbolic & Epistemic Grounding**

- **Mathematics (`sympy` + `z3-solver`):** Checks student step-by-step derivations for exact first-error localization and counterexamples; audits tutor drafts for arithmetic contradictions, causal-ordering violations, false praise, and false rejection.
- **Python (`ast` + isolated subprocess sandbox):** Statically blocks unsafe imports/calls, executes student code against unit tests inside an isolated temporary directory with timeout and CPU limits, detects hallucinated line references, and measures AST/functional solution leakage.

**2. Axis 2 — Fast Pedagogical Screening (`Pedagogy-in-the-Loop v2`)**

- **Tier 0 (`<5 ms` deterministic gate):** Blocks direct final-answer reveals (distinguishing problem givens from derived answers), full-code solutions, and answer-dump openings before costly verification.
- **Tier 1 (hybrid rule + pluggable scorer interface):** Evaluates mistake identification, mistake localization, guidance, actionability, and coherence.

**3. Counterexample-Guided Targeted Repair (CEGTR)**

When either axis fails, SocraticGuard emits a structured `DiagnosticCounterexample` capturing error locus, symbolic counterexample, violated axes, and forbidden spoilers, then executes `1–2` bounded repair hops with full re-verification—falling back to a guaranteed spoiler-free Socratic hint if repair does not converge.

**4. Verifiable Audit Receipts & Governance Profiles**

Every interaction emits a structured JSON `AuditReceipt` compatible with four configurable governance profiles: `socratic_strict`, `exam_prep`, `guided_discovery`, and `eu_cn_sg_transparent`.

**5. Proxy API, Python SDK & Local SLM Deployment**

Exposes OpenAI-compatible HTTP endpoints (`GET /health`, `POST /v1/guard/verify`, `POST /v1/chat/completions`) and a typed Python SDK (`SocraticGuardClient`). Built for local 7B–8B 4-bit quantized SLMs on Apple Silicon (e.g., `Qwen2.5-7B-Instruct`, `Llama-3.1-8B-Instruct` via Ollama or MLX-LM on a 16 GB Mac Mini M4) as well as any remote OpenAI-compatible endpoint.
