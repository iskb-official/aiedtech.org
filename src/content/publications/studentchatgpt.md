---
id: studentchatgpt
slug: paper-studentchatgpt
routeSection: papers
order: 10
category: preprint
statusLabel: Preprint
badgeClass: tag-purple
year: OCT 2026
date: "2026-10-12"
featuredHero: false
featuredShowcase: false
feedCategory: journal
title: >-
  Do Student–ChatGPT Dialogues Incrementally Predict Learning Outcomes?
  Out-of-Sample Evidence from Two Datasets
authors:
  - Hasan, M. S.
  - Jabe, M. M. N.
authorKeys:
  - shakib
  - jabe
venue: alphaXiv
doi: 10.83249/qy9b-e645
publisherUrl: https://www.alphaxiv.org/abs/2610.ai-chats-vs-grades
pdf: papers/stugpt.pdf
supplementPdf: ""
codeUrl: ""
image: ""
venueTag: alphaXiv • Preprint
summary: >-
  Out-of-sample evaluation across StudyChat (16,851 turns, 181 students) and
  RECIPE4U (1,913 turns, 130 EFL students) showing aggregated student–ChatGPT
  dialogue logs add negligible predictive value beyond prior academic
  performance.
keywords:
  - Learning Analytics
  - Student-AI Dialogue
  - ChatGPT
  - Generative AI in Education
  - Out-of-Sample Validation
  - Predictive Modeling
apa: >-
  Hasan, M. S., & Jabe, M. M. N. (2026). Do Student–ChatGPT Dialogues
  Incrementally Predict Learning Outcomes? Out-of-Sample Evidence from Two
  Datasets. alphaXiv. https://doi.org/10.83249/qy9b-e645
bibtex: |-
  @misc{hasan2026studentchatgpt,
    title = {Do Student--ChatGPT Dialogues Incrementally Predict Learning Outcomes? Out-of-Sample Evidence from Two Datasets},
    author = {Hasan, Md Shakib and Jabe, MST Mosaddeka Naher},
    year = {2026},
    publisher = {alphaXiv},
    url = {https://www.alphaxiv.org/abs/2610.ai-chats-vs-grades},
    keywords = {Learning Analytics, Student-AI Dialogue, ChatGPT, Generative AI in Education, Out-of-Sample Validation, Predictive Modeling},
    doi = {10.83249/qy9b-e645}
  }
journalMetricsHtml: ""
citationMeta:
  publicationDate: "2026/10/12"
  journalTitle: alphaXiv
  publisher: alphaXiv
  authorFull:
    - Hasan, Md Shakib
    - Jabe, MST Mosaddeka Naher
---
As generative artificial intelligence (AI) becomes embedded in education, student-chatbot conversation logs are increasingly proposed as predictive inputs for learning analytics. However, the out-of-sample predictive value of these dialogue features remains largely untested against robust historical baselines. This study examines if students’ AI conversations add incremental predictive value beyond previous academic outcomes for predicting academic outcomes and learning behaviors. We used two public datasets, StudyChat (16,851 dialogue turns from 181 undergraduate students) and RECIPE4U (1,913 turns from 130 English as a foreign language students), to apply student-grouped crossvalidation and student-cluster bootstrap confidence intervals. Incorporating aggregated dialogue acts even further reduced the proportion of variance explained for the StudyChat (0.191 to 0.161), with no improvement over an intercept only model. For RECIPE4U, the application of request and reply features to improve prediction of essay-edit uptake by just 0.025 did not reach a pre-specified threshold for a meaningful improvement in accuracy, as measured by the area under the receiver operating characteristic curve. The results suggest that the student-AI interaction might seem informative but the aggregated dialogue is a very small amount of information when generalizing across unseen students. The results highlight that prior academic performance remains an exceptionally difficult benchmark to exceed, cautioning against the deployment of early-warning systems based on AI chat logs without rigorous out-of-sample validation.
