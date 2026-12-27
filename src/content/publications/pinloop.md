---
id: "pinloop"
slug: "paper-pinloop"
routeSection: "papers"
order: 3
category: "journal"
statusLabel: "Published Journal"
badgeClass: "tag-green"
year: "NOV 2026"
date: "2026-11-02"
featuredHero: false
featuredShowcase: true
feedCategory: "journal"
title: "Pedagogy-in-the-Loop: An Efficient Taxonomy-Grounded Classifier for Real-Time AI Tutor Evaluation"
authors: ["Jabe, M. M. N.", "Hasan, M. S.", "Ahmed, A.", "Tasiu, I. A.", "Rasool, N.", "Abdullah, M."]
authorKeys: ["jabe", "shakib"]
venue: "Sensors (MDPI), Vol. 26, Issue 21, Article 6928"
doi: "10.3390/s26216928"
publisherUrl: "https://www.mdpi.com/1424-8220/26/21/6928"
pdf: "papers/pinloop.pdf"
supplementPdf: ""
codeUrl: "https://github.com/iskb-official/tutoreval"
image: "images/pic02.jpg"
venueTag: "MDPI Sensors • 2026"
summary: "An efficient MRBench taxonomy-grounded hybrid classifier for real-time, explainable AI tutor evaluation on edge devices (116.20 ms latency, Sensors 26(21), 6928)."
keywords: ["AI tutors", "edge computing", "pedagogical evaluation", "IoT-enabled education", "hybrid classifier", "explainable AI"]
apa: "Jabe, M. M. N., Hasan, M. S., Ahmed, A., Tasiu, I. A., Rasool, N., & Abdullah, M. (2026). Pedagogy-in-the-Loop: An Efficient Taxonomy-Grounded Classifier for Real-Time AI Tutor Evaluation. Sensors, 26(21), 6928. https://doi.org/10.3390/s26216928"
bibtex: "@article{jabe2026pedagogy,\n  title={Pedagogy-in-the-Loop: An Efficient Taxonomy-Grounded Classifier for Real-Time AI Tutor Evaluation},\n  author={Jabe, Mst Mosaddeka Naher and Hasan, Md Shakib and Ahmed, Awais and Tasiu, Ibrahim Adamu and Rasool, Nouman and Abdullah, Mohammad},\n  journal={Sensors},\n  volume={26},\n  number={21},\n  pages={6928},\n  year={2026},\n  publisher={MDPI},\n  doi={10.3390/s26216928}\n}"
journalMetricsHtml: "<a href=\"https://www.scimagojr.com/journalsearch.php?q=130124&amp;tip=sid&amp;exact=no\" title=\"SCImago Journal Rank\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"border-bottom: none;\">\n                                        <img src=\"https://www.scimagojr.com/journal_img.php?id=130124\" alt=\"SCImago Journal Rank for Sensors\" style=\"max-width: 100%; height: auto; display: block;\" loading=\"lazy\" />\n                                    </a>"
citationMeta:
  publicationDate: "2026/11/02"
  journalTitle: "Sensors"
  volume: "26"
  issue: "21"
  firstpage: "6928"
  publisher: "MDPI"
  issn: "1424-8220"
  authorFull: ["Jabe, MST Mosaddeka Naher", "Hasan, Md Shakib", "Ahmed, Awais", "Tasiu, Ibrahim Adamu", "Rasool, Nouman", "Abdullah, Mohammad"]
---

Despite the considerable potential of large language models (LLMs) as interactive AI tutors, the systematic, large-scale evaluation of their pedagogical quality remains an open challenge. Assessment instruments currently in use are mostly based on informal criteria, or task completion is based on ad hoc criteria or binary task-completion indicators. In response, we propose a lightweight and edge-deployable classifier based on the MRBench taxonomy, which applies the principle of experts teaching and explicitly rates the tutor's responses for guidance, actionability, and coherence. The architecture is embedded with training through rigorous Stratified Group K-Fold Cross-Validation, which avoids semantic leakage from the augmented datasets and is backed by an XGBoost model with TF-IDF vectorization. To ground statistical predictions in pedagogical theory, we add a deterministic rule layer that preserves canonical scaffolding interventions. This hybrid classifier achieves a strict out-of-fold (OOF) accuracy of 68.2% and an F1-score of 0.74. The deterministic rule layer acts as a qualitative safety net and does not statistically change the overall shift (McNemar's test, p = 0.25), but still helps to identify pedagogical moves that are valid, while maintaining predictive fidelity. Most importantly, single-threaded edge-simulated benchmarking of the complete end-to-end pipeline (vectorization and classification) shows a mean latency of 116.20 ms, compared to an average of 6834 ms per inference for a locally hosted 3B-parameter LLM baseline. In conclusion, this transparent and taxonomy-based framework provides a practical, real-time auditing toolkit for educators and researchers to benchmark AI tutors and observe model behavior in resource-limited deployment environments. The proposed lightweight framework ensures that robust, taxonomy-grounded tutor evaluation can be carried out without relying on costly, cloud-based LLM-as-a-judge pipelines, allowing for real-time pedagogical auditing of AI tutors in resource-limited environments.
