---
id: "eieai2026"
slug: "eieai2026"
routeSection: "news"
order: 2
category: "conference"
statusLabel: "Conference Published"
badgeClass: "tag-blue"
year: "NOV 2026"
date: "2026-11"
featuredHero: false
featuredShowcase: false
feedCategory: "conference"
title: "Toward Unified Diagnosis and Prognosis in Power Electronic Drives Using Physics-Guided Multi-Task Learning"
authors: ["Jabe, M. M. N.", "Hasan, M. S.", "Tasiu, I. A."]
authorKeys: ["jabe", "shakib"]
venue: "Proceedings of the 2026 EIEAI Conference (IEEE Xplore)"
doi: "10.1109/EIEAI71155.2026.11794845"
publisherUrl: "https://doi.org/10.1109/EIEAI71155.2026.11794845"
pdf: "news/papereieai.pdf"
supplementPdf: ""
codeUrl: ""
image: "papers/eieai.jpg"
venueTag: "IEEE EIEAI • 2026"
summary: "Combining neuromorphic spiking architectures with a physics-guided bond-wire degradation model based on temperature-swing statistics, the framework jointly classifies inverter faults and estimates component remaining health (ROC-AUC > 0.99 for critical health states) without dedicated prognostic hardware."
keywords: ["Spiking neural networks", "fault diagnosis", "prognostics and health management", "physics-informed machine learning", "explainable AI"]
apa: "Jabe, M. M. N., Hasan, M. S., & Tasiu, I. A. (2026). Toward Unified Diagnosis and Prognosis in Power Electronic Drives Using Physics-Guided Multi-Task Learning. In Proceedings of the 2026 EIEAI Conference. IEEE. https://doi.org/10.1109/EIEAI71155.2026.11794845"
bibtex: "@inproceedings{jabe2026unified,\n  title={Toward Unified Diagnosis and Prognosis in Power Electronic Drives Using Physics-Guided Multi-Task Learning},\n  author={Jabe, Mst Mosaddeka Naher and Hasan, Md Shakib and Tasiu, Ibrahim Adamu},\n  booktitle={Proceedings of the 2026 EIEAI Conference},\n  year={2026},\n  organization={IEEE},\n  doi={10.1109/EIEAI71155.2026.11794845}\n}"
journalMetricsHtml: ""
citationMeta:
  conferenceTitle: "EIEAI 2026"
  authorFull: ["Jabe, Mst Mosaddeka Naher", "Hasan, Md Shakib", "Tasiu, Ibrahim Adamu"]
---

Reliable operation of inverter-driven motor drives requires both fast fault detection and awareness of the underlying power device's remaining health, yet these two problems are typically addressed by separate, disconnected pipelines. This paper presents a multi-task neuromorphic approach to jointly classify faults and estimate the health of components based on the shared current and thermal sensor signals, where the health index is obtained using a physics-guided bond-wire degradation model based on temperature-swing statistics, without dedicated prognostic hardware.

On a public multi-sensor inverter-driven motor dataset, the framework shows that robustness improvements depend on the task and failure mode, with the spiking model outperforming a matched dense network baseline under sensor noise, but being more sensitive to sensor loss. The Shapley-value attribution also contains the correct locality to the temperature channel that is physically relevant to the fault location, with nearly perfect predictions of the rare Critical health state (ROC-AUC > 0.99) for both models. These findings pave a repeatable route to understanding diagnosis-prognosis co-estimation in interpretable, physics-consistent fashion for edge-deployed motor drives.
