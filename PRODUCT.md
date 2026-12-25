# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React 18 + TypeScript + Vite + Tailwind CSS + React Router (`HashRouter`), 100% client-side static deployment (Vercel / GitHub Pages) with zero backend inference or token cost.

## Users

Mystery, ARG, and narrative puzzle players (especially desktop web browsers and Bilibili viewers/streamers) who enjoy realistic internet archaeology, deductive timeline reconstruction, and emotional hard-sci-fi plot twists.

## Product Purpose

《截面 0417》(Section 0417) is a cross-tab narrative ARG mystery told entirely through four diegetic websites from different internet eras—no game HUD or immersion-breaking chrome. Players help Shen Xiaoman investigate a mysterious 28-year-old man in a grey jacket ("Ayu") who appears across 68 years of municipal archives beside her grandmother Lin Zhiwei, moving through three cognitive reversals: from suspecting immortality, to uncovering reverse physical wear and same-minute bilocation, to realizing he is a four-dimensional visitor whose 30 subjective days intersected her 77-year life out of order.

## Positioning

Combines authentic multi-tab web archaeology across four distinct era websites (2026 Canghai Tieba forum thread, Wayback-wrapped 2003 municipal digital archive portal, 1996 raw HTML BBS mirror, and 2002 Canghai Telecom 96169 legacy webmail migration portal) with real client-side engineering mechanisms—a Web Worker `Intl.Segmenter` BM25 search engine with Top-5 truncation, character-level Myers Diff between 1999 and 2021 archive scans, `BroadcastChannel` real-time cross-tab state sync, Multi-Clock DAG causal validation powering 4 legacy webmail security questions, and a zero-token fourth-wall-breaking 2003 webmail draft driven by the player's own search history and login timestamp.

## Operating Context

Used primarily on desktop/laptop browsers with multiple real browser tabs open side by side (`/#/post/90421`, `/#/archive`, `/#/bbs1996`, `/#/mail`), inspecting forensic photo details via zoom lightbox, querying municipal archive snapshots, comparing 1999/2021 scan diffs, posting archive codes back to the Tieba thread, and unlocking the legacy telecom webmail via physical-clock causal security questions.

## Capabilities and Constraints

- Zero runtime LLM/server cost: 100% static frontend execution with zero external font blocking.
- Four independent visual identities with real new-tab cross-site navigation via `HashRouter`.
- Web Worker BM25 search (`Intl.Segmenter('zh-CN', { granularity: 'word' })`, field weights: title 3.0, meta/tags/code 2.0, body 1.0, notes 0.8, $k_1 = 1.5, b = 0.75$) strictly truncated to Top-5 results, with non-spoiler routine records shown by default and 2026 hospital notes excluded from 2021 archive snapshots.
- Character-level Myers Diff comparing `legacyContent1999` vs 2021 rescan text.
- `BroadcastChannel('section_0417_sync')` + `localStorage` persistence across tabs, including dynamic tab title unread alerts (`(1条新回复) ...`).
- Three monotone physical clocks (left eyebrow scar progression, Shanghai mechanical watch state, grey jacket right cuff wear/mend) forming a DAG with unique topological sort `S1 -> S8`, backing the 2002 legacy webmail's 4 security recovery questions.
- Dynamic-height HTML Canvas export of the final 2002 IE6-style webmail printout PNG (`沧海电信96169老邮局_信件打印存根_ayu0417.png`).

## Brand Commitments

- Title: 《截面 0417》
- Factual setting: Canghai City (沧海市), spanning 1958–2026.
- Tone: Restrained, grounded documentary realism across municipal archives and period web pages, building toward a devastatingly intimate hard-sci-fi emotional payoff.

## Evidence on Hand

- Two forensic evidence images generated for the project: 1974 Canghai Lighthouse black-and-white photograph (showing narrow eyebrow bandage, broken watch, and cross-stitched right cuff) and 2026 hospital bedside macro photo of the broken Shanghai mechanical watch frozen at `04:17`.

## Product Principles

1. Diegetic immersion first: every screen belongs to a believable website of its era rather than a game UI wrapper.
2. Deduction through retrieval & physical causality: Top-5 BM25 truncation, non-spoiler default listings, and strictly monotone physical clocks reward real observation over guesswork.
3. Seamless cross-tab guidance: anti-lost affordances (dropdown of recently viewed archive codes, tab-title reply notifications, dual-letter completion gate) keep multi-tab exploration effortless.
