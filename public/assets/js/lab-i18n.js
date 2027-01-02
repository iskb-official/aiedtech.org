/**
 * AIEDTech Research Forum — Offline Simplified Chinese (zh-CN) Translation Engine
 * 100% Mainland-China accessible (zero Google Translate or blocked external APIs).
 * Supports reversible EN <-> zh-CN switching, localStorage persistence, ?lang=zh/en,
 * automatic zh browser-locale detection on first visit, and dynamic DOM observation.
 */
(function () {
    "use strict";

    const STORAGE_KEY = "aiedtech-lang";
    const PAGE_FILE = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    const IS_NATIVE_ZH_PAGE = PAGE_FILE === "shakibcn.html" || (document.documentElement.getAttribute("lang") || "").toLowerCase().indexOf("zh") === 0;

    // Exact text dictionary (whitespace-normalized keys)
    const DICT = {
        // ---- Global Header / Nav / Footer ----
        "Research Forum": "研究论坛",
        "Home": "首页",
        "About": "关于",
        "Team": "团队",
        "Research": "研究",
        "Profiles": "简历",
        "Contact": "联系",
        "Search": "搜索",
        "Dark": "深色",
        "Paper": "纸感",
        "Skip to main content": "跳转至正文",
        "Directory": "网站导航",
        "Investigators": "研究成员",
        "Academic Desk": "学术联络",
        "About & Charter": "实验室简介与章程",
        "Research Team": "研究团队",
        "Publications Index": "论文与成果索引",
        "Profiles & CVs": "成员简介与简历",
        "Full Biography": "个人传记",
        "FAQs": "常见问题",
        "DMCA & Copyright": "版权与 DMCA 声明",
        "An international academic research group advancing verifiable Neuro-Symbolic AI, Explainable AI, and Edge IoT diagnostics for STEM and engineering education.":
            "致力于推进可验证神经符号人工智能、可解释人工智能及边缘物联网诊断的国际学术研究团队，服务于理工科与工程教育。",
        "Faculty of Artificial Intelligence in Education": "人工智能教育学部",
        "Central China Normal University": "华中师范大学",
        "Wuhan, Hubei, China": "中国湖北武汉",
        "© 2023–2026 AIEDTech Research Forum · Wuhan & Nanchong": "© 2023–2026 AIEDTech 研究论坛 · 武汉与南充",
        "Faculty of AI in Education · Central China Normal University": "华中师范大学人工智能教育学部",
        "Wuhan, Hubei, China · Est. 2023": "中国湖北武汉 · 成立于 2023 年",

        // ---- Home (index.html) ----
        "AIEDTECH RESEARCH FORUM": "AIEDTECH 研究论坛",
        "· EST. 2023": "· 成立于 2023",
        "WUHAN & NANCHONG · NEURO-SYMBOLIC AI & EDGE IOT": "武汉 · 南充 · 神经符号 AI 与边缘物联网",
        "Precision Academic Laboratory": "严谨学术研究实验室",
        "Verifiable & Interpretable Intelligence for": "面向工程教育的",
        "Engineering Education": "可验证与可解释智能",
        "Bridging formal symbolic verification, edge IoT sensing, and learning-science taxonomies to build accountable educational systems.":
            "融合形式化符号验证、边缘物联网传感与学习科学分类体系，构建可追溯、可问责的智能教育系统。",
        "is an international academic research group anchored at Central China Normal University and China West Normal University. Rather than deploying opaque black-box language models into classrooms, we engineer deterministic, taxonomy-grounded, and low-latency architectures—from sub-120 ms AI tutor auditors to Z3 Theorem Prover reasoning guardrails and sensor-instrumented smart laboratory assistants.":
            "是依托华中师范大学与西华师范大学的国际学术研究团队。我们摒弃直接将黑箱大模型引入课堂的做法，专注于构建确定性、基于教育分类学且低延迟的技术架构——涵盖 120 毫秒以内 AI 辅导审计器、Z3 定理证明器推理护栏以及多传感智能实验助手。",
        "Publications Index →": "论文与成果索引 →",
        "Explore Research Graph": "探索研究知识图谱",
        "Research Group": "了解研究团队",
        "Fig. 00 · Verification Loop": "图 00 · 验证闭环",
        "Hover or click stage": "悬停或点击节点",
        "NEURAL": "神经生成",
        "Proposal": "候选步骤",
        "STG": "状态转换图",
        "Graph Map": "图谱映射",
        "Z3 SMT": "Z3 求解器",
        "Guardrail": "因果护栏",
        "HINT": "教学提示",
        "116 ms": "116 毫秒",
        "CLOSED-LOOP PEDAGOGICAL FEEDBACK · ZERO CLOUD LEAK": "闭环教学反馈 · 零云端数据泄露",
        "Pedagogy-in-the-Loop Evaluation": "教学法在环实时评估",
        "Sub-120 ms edge classifiers auditing AI tutors on MRBench dimensions.": "基于 MRBench 维度的百毫秒级边缘 AI 辅导质量审计分类器。",
        "Neuro-Symbolic Guardrails": "神经符号推理护栏",
        "Z3 SMT verification catching causally unfaithful LLM derivations.": "基于 Z3 SMT 求解器检测大语言模型推理中的因果违背。",
        "Edge IoT & Neuromorphic Labs": "边缘物联网与类脑实验室",
        "Sensor fusion, Spiking NNs, and DID-anchored affective analytics.": "多传感融合、脉冲神经网络及基于去中心化身份的情感分析。",
        "Academic Hub:": "学术依托：",
        "Faculty of AI in Education, Central China Normal University (CCNU) & China West Normal University (CWNU).":
            "华中师范大学人工智能教育学部（CCNU）与西华师范大学（CWNU）。",
        "Neuro-symbolic educational frameworks synthesized via PRISMA 2020": "基于 PRISMA 2020 系统综述整理的神经符号教育框架",
        "Mean edge inference latency for real-time AI tutor auditing": "AI 辅导实时审计的平均边缘推理延迟",
        "Diagnostic accuracy on Adaptive Lab Mentor IoT telemetry": "Adaptive Lab Mentor 物联网实验遥测诊断准确率",
        "Inter-coder reliability across comparative AI policy dimensions": "跨国教育 AI 政策比较维度的编码者间信度",
        "Interactive Explorer": "交互式探索",
        "Research Knowledge Graph & Architecture Blueprints": "研究知识图谱与系统架构蓝图",
        "Inspect how our core frameworks, peer-reviewed papers, and formal methods connect — or toggle to step-by-step pipeline blueprints.":
            "查看核心框架、同行评审论文与形式化方法之间的关联，或切换至分步流程架构蓝图。",
        "Chronicle & Dispatches": "学术动态与发布",
        "Lab News & Recent Publications": "实验室新闻与最新论文",
        "Conferences": "会议论文",
        "Journals & SLRs": "期刊与综述",
        "Milestones": "里程碑",
        "Latest Publication": "最新发表",
        "Conference Published": "会议已发表",
        "Published Journal": "期刊已发表",
        "Journal Under Review": "期刊审稿中",
        "Preprint": "预印本",
        "Preprint / Under Review": "预印本 / 审稿中",
        "Software / Hardware": "开源软硬件",
        "Read Abstract & Citation": "查看摘要与引用",
        "IEEE Xplore / DOI": "IEEE Xplore / DOI",
        "Research Program": "研究方向",
        "Four Core Inquiry Axes": "四大核心研究主线",
        "Interconnected tracks spanning formal logic, low-power hardware inference, and empirical learning sciences.":
            "横跨形式逻辑、低功耗硬件推理与实证学习科学的交叉研究体系。",
        "Neuromorphic & Edge Engineering": "类脑计算与边缘工程",
        "Leaky Integrate-and-Fire Spiking Neural Networks and lightweight gradient-boosted ensembles for sub-second, event-driven inference on constrained hardware.":
            "面向受限硬件的漏积分发放脉冲神经网络（SNN）与轻量级梯度提升集成模型，实现亚秒级事件驱动推理。",
        "Neuro-Symbolic Verification": "神经符号形式化验证",
        "Hybrid loops coupling neural language generation with First-Order Logic and Z3 Theorem Provers to guarantee causally faithful mathematical reasoning.":
            "结合神经语言生成、一阶逻辑与 Z3 定理证明器的混合验证闭环，保障数学推理过程的因果忠实性。",
        "Multimodal Sensor Grounding": "多模态传感语义 grounding",
        "Real-time electrical telemetry, physical sensor streams, and structural primitives mapped into State-Transform Graphs to diagnose atomic skill failures.":
            "将实时电路遥测、物理传感器数据流与结构原语映射至状态转换图，精准诊断原子技能缺陷。",
        "Explainable AI & Policy": "可解释人工智能与教育政策",
        "SHAP-inspectable expert systems grounded in pedagogical taxonomies alongside comparative international AI governance analyses.":
            "构建基于教育分类学与 SHAP 可解释性的专家系统，并开展跨国人工智能教育治理比较研究。",
        "Selected Works": "代表性成果",
        "Featured Publications & Systems": "精选论文与系统",
        "Complete Bibliography →": "完整论文列表 →",
        "Read Paper →": "阅读详情 →",
        "Laboratory Mandate": "实验室使命",
        "Trustworthy Infrastructure for Accountable Classrooms": "面向可问责课堂的可信智能基础设施",
        "Reproducible computational stack engineered for local edge deployment and student privacy.": "专为本地边缘部署与学生隐私保护设计的可复现技术栈。",
        "From Black-Box LLMs to Pedagogical Accountability": "从黑箱大模型走向教学可问责性",
        "Cyber-Physical Classrooms & Privacy-First Edge AI": "信息物理课堂与隐私优先边缘智能",
        "High final-answer accuracy alone does not constitute good teaching. Generative models frequently bypass step-by-step scaffolding, miss subtle misconceptions, or rely on expensive cloud-hosted LLM judges. Our laboratory builds deterministic, taxonomy-aligned systems—such as Pedagogy-in-the-Loop and StrucIn-X—that audit tutoring interactions locally and transparently.":
            "单纯的高答案准确率并不等于高质量教学。生成式模型往往跳过分步支架、忽视隐蔽迷思概念，或依赖昂贵的云端大模型评审。本实验室构建了 Pedagogy-in-the-Loop 与 StrucIn-X 等确定性、符合教学分类学的系统，在本地透明地审计教学交互过程。",
        "Real-world STEM laboratories operate under tight latency, bandwidth, and student-data governance constraints. By fusing IoT hardware sensing, Spiking Neural Networks, and blockchain-backed decentralized identity, our frameworks support hands-on instruction without transmitting raw student records to external cloud APIs.":
            "真实理工科实验教学面临严格的延迟、带宽及学生数据合规约束。通过融合边缘物联网传感、脉冲神经网络与区块链去中心化身份（DID），我们的系统能够在不向外部云端上传原始学生数据的前提下支持实操教学。",
        "Interactive evaluation toolkits & decision apps": "交互式评估工具包与决策应用",
        "Interpretable pedagogical classifiers": "可解释教学分类模型",
        "Neuromorphic edge fault diagnostics": "类脑边缘故障诊断",
        "Raspberry Pi & Jetson sensor telemetry": "树莓派与 Jetson 传感遥测",
        "Causal-ordering reasoning guardrails": "因果顺序推理护栏",
        "Step-level tutor benchmarking": "步骤级 AI 辅导基准评测",
        "Privacy-preserving affective analytics": "隐私保护情感计算分析",
        "Comparative educational policy rubrics": "跨国教育政策比较量表",

        // ---- About (about.html) ----
        "ABOUT THE LABORATORY · CHARTER & SCOPE": "关于实验室 · 章程与研究范围",
        "FOUNDED MARCH 2023 · WUHAN, CHINA": "成立于 2023 年 3 月 · 中国武汉",
        "About AIEDTech Research Forum": "关于 AIEDTech 研究论坛",
        "Bridging theoretical Artificial Intelligence with practical, verifiable Educational Engineering.": "连接人工智能理论与可验证的工程教育实践。",
        "Academic Affiliations & Networks": "学术依托与合作网络",
        "Primary Academic Hub": "核心学术基地",
        "Central China Normal University (CCNU)": "华中师范大学（CCNU）",
        "Collaborating Institutions": "合作院校",
        "China West Normal University (CWNU)": "西华师范大学（CWNU）",
        "Tecnológico de Monterrey": "蒙特雷理工学院",
        "University of Electronic Science and Technology of China (UESTC)": "电子科技大学（UESTC）",
        "Professional Memberships": "学术协会与会员身份",
        "Meet Our Researchers →": "认识我们的研究团队 →",
        "Guiding Principles": "指导理念",
        "Mission & Vision Charter": "使命与愿景章程",
        "Designing educational technologies centered on cognitive transparency, student agency, and privacy-by-design.":
            "设计以认知透明、学生主体性与隐私内生为核心的教育技术。",
        "Charter 01 — Our Mission": "章程一 · 我们的使命",
        "Democratizing Expert-Level Mentorship": "让专家级指导触手可及",
        "Charter 02 — Our Vision": "章程二 · 我们的愿景",
        "Cognitive Accountability in Cyber-Physical Classrooms": "信息物理课堂中的认知可问责性",
        "Research Domains": "研究领域",
        "What We Do": "核心研究方向",
        "Four methodological pillars uniting machine learning interpretability, formal logic, and physical sensor systems.":
            "四大方法论支柱，融汇机器学习可解释性、形式逻辑与物理传感系统。",
        "Explainable AI (XAI)": "可解释人工智能（XAI）",
        "Multimodal Grounding": "多模态语义映射",
        "Neuro-Symbolic AI": "神经符号人工智能",
        "Neuromorphic & Edge AI": "类脑与边缘人工智能",
        "Laboratory Outputs": "实验室成果",
        "Flagship Frameworks & Deployed Systems": "代表性框架与已部署系统",
        "All Publications →": "查看全部论文 →",
        "Read Publication & Code →": "查看论文与代码 →",
        "View Architectural Roadmap →": "查看架构路线图 →",
        "Read ALM Paper →": "阅读 ALM 论文 →",
        "Read Policy Study →": "阅读政策研究 →",
        "Collaborate with the AIEDTech Research Forum": "与 AIEDTech 研究论坛开展合作",
        "Contact Our Lab": "联系实验室",
        "Read FAQs": "阅读常见问题",

        // ---- Team & Profiles ----
        "RESEARCH PERSONNEL & AFFILIATIONS": "研究人员与学术依托",
        "CENTRAL CHINA NORMAL UNIVERSITY · CHINA WEST NORMAL UNIVERSITY": "华中师范大学 · 西华师范大学",
        "Research Team & Collaborators": "研究团队与合作学者",
        "Collective Identity": "团队定位",
        "Who We Are": "我们是谁",
        "Research Mandate": "研究使命",
        "Mission & Vision": "使命与愿景",
        "Core Investigators": "核心研究人员",
        "Primary Lab Members": "核心实验室成员",
        "International Collaborators": "国际合作学者",
        "Associated Scholars": "合作学者",
        "Focus Areas:": "研究方向：",
        "View CV": "查看简历",
        "Biography": "个人传记",
        "Download PDF": "下载 PDF",
        "PDF CV": "PDF 简历",
        "PERSONNEL DIRECTORY & CURRICULA VITAE": "人员目录与学术简历",
        "AIEDTECH RESEARCH FORUM · WUHAN & NANCHONG": "AIEDTech 研究论坛 · 武汉与南充",
        "Team Profiles & CVs": "成员简介与简历",
        "Research Group Overview →": "返回研究团队 →",
        "Investigator Records": "学者档案",
        "Academic Profiles": "学术主页",
        "Document Repository": "文档仓库",
        "Curriculum Vitae PDF Archive": "学术简历 PDF 档案",
        "Researcher": "研究人员",
        "Affiliation": "所属机构",
        "Language": "语言",
        "Document": "文档",
        "English (PDF)": "英文（PDF）",
        "中文 / Chinese (PDF)": "中文（PDF）",
        "Program:": "项目：",
        "Email:": "邮箱：",
        "M.S. Student & Lead Researcher": "硕士研究生 · 首席研究员",
        "B.S. Student & Researcher": "本科生 · 研究员",
        "Junior Research Member": "初级研究员",
        "Ph.D. Student & Collaborator": "博士研究生 · 合作学者",
        "Co-Author & Collaborator": "合作作者与学者",
        "Tecnológico de Monterrey, Mexico": "墨西哥蒙特雷理工学院",

        // ---- Publications (publications.html) ----
        "BIBLIOGRAPHY & SYSTEMS ARCHIVE": "论文书目与系统档案",
        "AIEDTECH RESEARCH FORUM · PEER-REVIEWED OUTPUT": "AIEDTech 研究论坛 · 同行评审成果",
        "Research & Publications": "研究与论文发表",
        "Reproducible Lab Stack": "可复现实验技术栈",
        "Published Journal Articles": "已发表期刊论文",
        "IEEE Conference Proceedings": "IEEE 会议论文",
        "Manuscripts Under Peer Review": "同行评审中稿件",
        "Zenodo Hardware & Sim Releases": "Zenodo 硬件与仿真发布",
        "Core Architectures": "核心架构",
        "Active Frameworks & Pipelines": "在研框架与流程管道",
        "Complete Record": "完整记录",
        "Indexed Bibliography & Analytics": "已索引书目与统计分析",
        "Output Distribution by Track": "各类型成果分布",
        "Journal": "期刊",
        "Conference": "会议",
        "Review": "审稿中",
        "Software": "开源软件",
        "Published & Accepted Journals": "已发表与录用期刊论文",
        "Conference Proceedings": "会议论文集",
        "Submitted & Under Peer Review": "已投稿与审稿中稿件",
        "Preprints & Supplementary Datasets": "预印本与补充数据集",
        "Software & Open-Source Hardware Projects": "开源软件与硬件项目",
        "Authors:": "作者：",
        "Venue:": "发表载体：",
        "Abstract": "摘要",
        "Publisher": "出版商",
        "Supplement": "补充材料",
        "No publications match your current filter or search query.": "没有符合当前筛选或搜索条件的论文。",

        // ---- Paper / News Detail Pages ----
        "← Back to Publications Index": "← 返回论文索引",
        "STATUS:": "状态：",
        "Venue:": "发表载体：",
        "Abstract & Summary": "摘要与概述",
        "Indexing Terms": "检索关键词",
        "Keywords": "关键词",
        "Export Reference": "导出引用",
        "Cite This Work": "引用本文",
        "Full Text & Links": "全文与链接",
        "Access Publication": "获取全文",
        "Read Full PDF": "阅读全文 PDF",
        "Supplement PDF": "补充材料 PDF",
        "Publisher Site": "出版商网站",
        "Code Repository": "代码仓库",
        "Manuscript currently under peer review.": "该稿件目前处于同行评审阶段。",
        "Visual Plate": "论文预览图",
        "Paper Preview": "论文预览",
        "Indexing": "检索指标",
        "Journal Metrics": "期刊指标",
        "Dissemination": "学术传播",
        "Share This Work": "分享本文",

        // ---- Contact (contact.html) ----
        "CORRESPONDENCE & PARTNERSHIPS": "学术联络与合作",
        "AIEDTECH RESEARCH FORUM · WUHAN, CHINA": "AIEDTech 研究论坛 · 中国武汉",
        "Contact & Collaboration": "联系与合作",
        "Direct Dispatch": "在线联络",
        "Send Us a Message": "发送消息",
        "Name / Institution *": "姓名 / 单位 *",
        "Email Address *": "电子邮箱 *",
        "Inquiry Category *": "咨询类别 *",
        "— Select Reason for Inquiry —": "— 请选择咨询事由 —",
        "Research Collaboration & Co-Authorship": "科研合作与共同署名",
        "Dataset & Code Repository Access": "数据集与代码仓库申请",
        "Framework Implementation (ALM / StrucIn-X / NSDT)": "框架部署与应用（ALM / StrucIn-X / NSDT）",
        "Student & Research Group Inquiry": "学生加入与研究团队咨询",
        "General / Media Inquiry": "综合与媒体咨询",
        "Message *": "留言内容 *",
        "Send Message": "发送消息",
        "Clear Form": "清空表单",
        "Laboratory Desk": "实验室联络台",
        "Direct Contact": "直接联系",
        "Primary Academic Correspondence": "主要学术通信邮箱",
        "General Forum Desk": "论坛综合邮箱",
        "Central China Normal University (CCNU), Wuhan": "华中师范大学（武汉）",
        "Mailing Address": "通信地址",
        "Academic & Code": "学术主页与代码",
        "Research Channels": "学术渠道",
        "Quick Links": "快捷链接",
        "Social & FAQs": "社交媒体与常见问题",
        "Read FAQs": "阅读常见问题",

        // ---- FAQs (faqs.html) ----
        "FREQUENTLY ASKED QUESTIONS": "常见问题解答",
        "AIEDTECH RESEARCH FORUM · REFERENCE DESK": "AIEDTech 研究论坛 · 参考指南",
        "Frequently Asked Questions": "常见问题",
        "Scope & Methods": "研究范围与方法",
        "Research & Focus": "研究方向与重点",
        "Partnerships": "合作与开放获取",
        "Collaboration & Open Access": "合作与开源共享",
        "What is the primary focus of the AIEDTech Research Forum?": "AIEDTech 研究论坛的核心研究方向是什么？",
        "What is the StrucIn-X pipeline?": "什么是 StrucIn-X 诊断流程？",
        "Do you focus only on software, or hardware as well?": "团队仅做软件研究，还是也涉及硬件？",
        "How can I or my institution collaborate with your team?": "个人或机构如何与团队开展合作？",
        "Are your datasets and computational tools open-source?": "团队的数据集与工具是否开源？",
        "Can university students join the research group?": "高校学生能否加入研究团队？",

        // ---- Full-Page PDF Reader (reader.html) ----
        "Back": "返回",
        "Details": "详情",
        "Document Details": "文档详情",
        "Document Reader": "文档阅读器",
        "Document Library": "文档馆藏",
        "Fit": "适应",
        "Download": "下载",
        "Raw PDF": "原文件",
        "Authors": "作者",
        "Published": "发表时间",
        "Venue": "发表载体",
        "File": "文件",
        "Summary": "摘要",
        "Copy": "复制",
        "Copied": "已复制",
        "Copy APA": "复制 APA",
        "Copy BibTeX": "复制 BibTeX",
        "Copy RIS": "复制 RIS",
        "Paper Page →": "论文详情页 →",
        "Profile Page →": "个人主页 →",
        "Publisher / Source ↗": "出版商 / 来源 ↗",
        "IEEE Xplore ↗": "IEEE Xplore ↗",
        "ORCID Record ↗": "ORCID 档案 ↗",
        "Previous page": "上一页",
        "Next page": "下一页",
        "Loading document…": "正在加载文档…",
        "Full-Page Reader": "全屏阅读器",
        "AIEDTech PDF Library": "AIEDTech PDF 文献库",
        "Browse Full Index →": "浏览完整索引 →",
        "Inline preview unavailable": "无法内嵌预览",

        // ---- Interactive Widgets (Graph / Sandbox / Palette) ----
        "Knowledge Graph": "知识图谱",
        "Architecture Blueprints": "架构蓝图",
        "All Nodes": "全部节点",
        "Frameworks": "核心框架",
        "Publications": "论文成果",
        "Methods": "形式方法",
        "CONNECTED NODES": "关联节点",
        "MRBench Tutor Auditor": "MRBench 辅导审计器",
        "Z3 CoT Guardrail": "Z3 思维链护栏",
        "ALM IoT Telemetry": "ALM 物联网遥测",
        "Run Live Audit": "运行实时审计",
        "Browse Publications": "浏览论文",
        "Return to Home": "返回首页",
        "Upcoming Project": "即将推出的项目",
        "Upcoming Flagship Project": "即将推出的旗舰项目",
        "Project Overview →": "查看项目详情 →",
        "GitHub Repository ↗": "GitHub 代码仓库 ↗",
        "Solo Author": "独立作者",
        "Solo Author: Md Shakib Hasan": "独立作者：Md Shakib Hasan",
        "Dual-Axis Neuro-Symbolic Guardrail & Counterexample-Guided Repair Runtime for Trustworthy AI Tutors": "面向可信 AI 辅导系统的双轴神经符号护栏与反例引导修复运行时",
        "Tier-0 Deterministic Gate": "第 0 层确定性门控",
        "Symbolic & Pedagogical": "符号验证与教学评估",
        "CEGTR Targeted Repair": "CEGTR 定向修复",
        "Verifiable Audit Receipts": "可验证审计回执",
        "Search Archive (⌘K)": "搜索档案 (⌘K)",
        "Verified Endpoints": "有效页面导航",
        "Open-Source Releases": "开源发布",
        "Released Open-Source Software & Agent Skills": "已发布的开源软件与智能体技能",
        "GitHub Profile ↗": "GitHub 主页 ↗",
        "OPEN-SOURCE CATALOG": "开源目录",
        "GitHub Repo ↗": "GitHub 仓库 ↗",
        "README & Setup ↗": "说明与安装 ↗",
        "Compatible AI Coding Agents (6+)": "兼容的 AI 编程智能体（6+）",
        "Target Scholarships & Runtime": "覆盖奖学金与运行环境"
    };

    // Placeholder / attribute dictionary
    const ATTR_DICT = {
        "Filter by title, author, venue, or DOI...": "按标题、作者、期刊或 DOI 筛选…",
        "Dr. Jane Doe / University": "张三教授 / 某大学",
        "name@institution.edu": "name@institution.edu",
        "Describe your research interest, institutional affiliation, or specific inquiry...": "请简要描述您的研究方向、所属单位或具体合作意向…",
        "Search papers, DOIs, frameworks, researchers...": "搜索论文、DOI、框架或研究人员…",
        "Clear Form": "清空表单",
        "Toggle publication details menu": "展开/收起文档详情菜单",
        "Fit to width": "适应窗口宽度",
        "Zoom in": "放大",
        "Zoom out": "缩小",
        "Previous page": "上一页",
        "Next page": "下一页",
        "Go back": "返回上一页"
    };

    // Dynamic regex translators (applied only in zh mode)
    const PATTERNS = [
        [/^All \((\d+)\)$/, "全部 ($1)"],
        [/^Journals \((\d+)\)$/, "期刊论文 ($1)"],
        [/^Conferences \((\d+)\)$/, "会议论文 ($1)"],
        [/^Under Review \((\d+)\)$/, "审稿中 ($1)"],
        [/^Preprints \((\d+)\)$/, "预印本 ($1)"],
        [/^Software \((\d+)\)$/, "开源软件 ($1)"],
        [/^(\d+)\s+ARTICLES$/i, "$1 篇期刊"],
        [/^(\d+)\s+PROCEEDINGS$/i, "$1 篇会议"],
        [/^(\d+)\s+MANUSCRIPTS$/i, "$1 篇审稿中"],
        [/^(\d+)\s+PREPRINTS$/i, "$1 篇预印本"],
        [/^(\d+)\s+ARTIFACTS$/i, "$1 项开源"],
        [/^Annual Output Timeline \((\d+) Total Indexed Works\)$/, "年度发表趋势（共收录 $1 项成果）"],
        [/^Page (\d+) of (\d+)$/, "第 $1 / $2 页"],
        [/^Available PDFs \((\d+)\)$/, "可用 PDF 文档 ($1)"],
        [/^RECORD · (.+)$/, "记录编号 · $1"],
        [/^REC · (.+)$/, "编号 · $1"],
        [/^DOI: (.+)$/, "DOI：$1"],
        [/^(\d+)\s+Released Software\s+·\s+(\d+)\s+Agent Skills?$/i, "$1 款开源软件 · $2 项智能体技能"],
        [/^SOFTWARE\s+(\d+)$/i, "开源软件 $1"],
        [/^AGENT SKILL\s+(\d+)$/i, "智能体技能 $1"],
        [/^Release\s+(v[\d.]+)(\s+\(.*\))?(\s*↗)?$/i, "发布版本 $1$2$3"]
    ];

    // Hero schematic captions (interactive SVG)
    const origTextMap = new WeakMap();
    const origAttrMap = new WeakMap();
    let observer = null;
    let isApplying = false;

    function norm(s) {
        return String(s || "").replace(/\s+/g, " ").trim();
    }

    function translateStr(raw) {
        const key = norm(raw);
        if (!key) return null;
        if (Object.prototype.hasOwnProperty.call(DICT, key)) {
            return DICT[key];
        }
        for (let i = 0; i < PATTERNS.length; i++) {
            if (PATTERNS[i][0].test(key)) {
                return key.replace(PATTERNS[i][0], PATTERNS[i][1]);
            }
        }
        return null;
    }

    function translateAttrStr(raw) {
        const key = norm(raw);
        if (!key) return null;
        if (Object.prototype.hasOwnProperty.call(ATTR_DICT, key)) {
            return ATTR_DICT[key];
        }
        if (Object.prototype.hasOwnProperty.call(DICT, key)) {
            return DICT[key];
        }
        return null;
    }

    function shouldSkipNode(node) {
        const el = node.parentElement;
        if (!el) return true;
        const tag = el.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || tag === "CODE" || tag === "PRE" || tag === "TEXTAREA" || tag === "CANVAS") {
            return true;
        }
        if (el.closest(".cite-box, .citation-box, .z3-code-block, .doi-chip, .paper-doi-pill, .pdf-doi-link, #lab-lang-toggle, #nav-lang-toggle, #reader-lang-toggle, #nav-theme-toggle, #reader-theme-toggle")) {
            return true;
        }
        if (el.classList && el.classList.contains("no-translate")) return true;
        return false;
    }

    function applyToTree(root, lang) {
        if (!root) return;
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        let node;
        while ((node = walker.nextNode())) {
            if (shouldSkipNode(node)) continue;
            if (lang === "zh") {
                const current = node.nodeValue;
                const el = node.parentElement;
                if (el && el.tagName === "P" && el.classList.contains("hero-body") && norm(current) === "The") {
                    if (!origTextMap.has(node)) origTextMap.set(node, current);
                    node.nodeValue = "";
                    continue;
                }
                const translated = translateStr(current);
                if (translated !== null) {
                    if (!origTextMap.has(node)) origTextMap.set(node, current);
                    const lead = (current.match(/^\s*/) || [""])[0];
                    const trail = (current.match(/\s*$/) || [""])[0];
                    const nextVal = lead + translated + trail;
                    if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
                }
            } else {
                if (origTextMap.has(node)) {
                    const orig = origTextMap.get(node);
                    if (node.nodeValue !== orig) node.nodeValue = orig;
                }
            }
        }

        const attrElements = root.querySelectorAll
            ? root.querySelectorAll("[placeholder], input[type='reset'], [title], [aria-label]")
            : [];
        attrElements.forEach(function (el) {
            if (el.id === "nav-lang-toggle" || el.id === "reader-lang-toggle" || el.id === "nav-theme-toggle" || el.id === "reader-theme-toggle") return;
            ["placeholder", "value", "title", "aria-label"].forEach(function (attr) {
                if (attr === "value" && !(el.tagName === "INPUT" && el.type === "reset")) return;
                if (!el.hasAttribute(attr)) return;
                let saved = origAttrMap.get(el);
                if (!saved) {
                    saved = {};
                    origAttrMap.set(el, saved);
                }
                const cur = el.getAttribute(attr);
                if (lang === "zh") {
                    const tr = translateAttrStr(cur);
                    if (tr !== null) {
                        if (!(attr in saved)) saved[attr] = cur;
                        if (cur !== tr) el.setAttribute(attr, tr);
                    }
                } else if (attr in saved) {
                    if (cur !== saved[attr]) el.setAttribute(attr, saved[attr]);
                }
            });
        });
    }

    function detectInitialLang() {
        if (IS_NATIVE_ZH_PAGE) return "zh";
        try {
            const urlParam = new URLSearchParams(window.location.search).get("lang");
            if (urlParam === "zh" || urlParam === "en") {
                localStorage.setItem(STORAGE_KEY, urlParam);
                return urlParam;
            }
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved === "zh" || saved === "en") return saved;
        } catch (e) {}
        const navLang = (navigator.language || (navigator.languages && navigator.languages[0]) || "").toLowerCase();
        return navLang.indexOf("zh") === 0 ? "zh" : "en";
    }

    function getLang() {
        return document.documentElement.getAttribute("data-lang") === "zh" ? "zh" : "en";
    }

    function updateToggleButtons(lang) {
        const btns = [
            document.getElementById("nav-lang-toggle"),
            document.getElementById("reader-lang-toggle")
        ];
        btns.forEach(function (btn) {
            if (!btn) return;
            const span = btn.querySelector(".lang-btn-label");
            if (span) span.textContent = lang === "zh" ? "EN" : "中文";
            btn.setAttribute("aria-pressed", lang === "zh" ? "true" : "false");
            btn.setAttribute("aria-label", lang === "zh" ? "Switch to English" : "切换为简体中文");
            btn.setAttribute("title", lang === "zh" ? "Switch to English" : "切换为简体中文");
        });
    }

    function apply(lang) {
        if (isApplying) return;
        isApplying = true;
        if (observer) observer.disconnect();
        try {
            if (lang === "zh") {
                document.documentElement.setAttribute("data-lang", "zh");
                document.documentElement.setAttribute("lang", "zh-CN");
            } else {
                document.documentElement.removeAttribute("data-lang");
                document.documentElement.setAttribute("lang", "en");
            }
            if (!IS_NATIVE_ZH_PAGE) {
                applyToTree(document.body, lang);
            }
            updateToggleButtons(lang);
            document.dispatchEvent(new CustomEvent("aiedtech:langchange", { detail: { lang: lang } }));
        } finally {
            isApplying = false;
            if (observer) {
                observer.observe(document.body, { childList: true, subtree: true });
            }
        }
    }

    function setLang(lang) {
        const target = lang === "zh" ? "zh" : "en";
        try { localStorage.setItem(STORAGE_KEY, target); } catch (e) {}

        // Smart switch between native bilingual CV pages
        if (PAGE_FILE === "shakib.html" && target === "zh") {
            window.location.href = "shakibcn.html";
            return;
        }
        if (PAGE_FILE === "shakibcn.html" && target === "en") {
            window.location.href = "shakib.html";
            return;
        }
        apply(target);
    }

    function toggleLang() {
        if (IS_NATIVE_ZH_PAGE) {
            setLang("en");
            return;
        }
        setLang(getLang() === "zh" ? "en" : "zh");
    }

    function init() {
        const initial = detectInitialLang();
        const navBtn = document.getElementById("nav-lang-toggle");
        const readerBtn = document.getElementById("reader-lang-toggle");
        if (navBtn) navBtn.addEventListener("click", toggleLang);
        if (readerBtn) readerBtn.addEventListener("click", toggleLang);

        observer = new MutationObserver(function (mutations) {
            if (isApplying || getLang() !== "zh" || IS_NATIVE_ZH_PAGE) return;
            isApplying = true;
            observer.disconnect();
            try {
                for (let i = 0; i < mutations.length; i++) {
                    const added = mutations[i].addedNodes;
                    for (let j = 0; j < added.length; j++) {
                        const n = added[j];
                        if (n.nodeType === 1) applyToTree(n, "zh");
                        else if (n.nodeType === 3 && n.parentElement) applyToTree(n.parentElement, "zh");
                    }
                }
            } finally {
                isApplying = false;
                observer.observe(document.body, { childList: true, subtree: true });
            }
        });

        apply(initial);
    }

    window.AIEDTechI18n = {
        getLang: getLang,
        setLang: setLang,
        toggleLang: toggleLang,
        apply: apply
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
