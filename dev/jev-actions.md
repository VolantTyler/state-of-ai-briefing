# What Jev did on the valuations refresh

This file is not served on the site. The nightly refresh rewrites it.
The dashboard copy does not describe these judgments.

Jev does not search and does not invent the number. Code finds dollar amounts in cited passages. Jev judges those passages. Code copies one parsed amount, or leaves the previous mark in place.

## The questions

Each company is one request. The Choice and every Noul see the same state and do not see each other's answers. State is the company name plus the candidates (`id`, the matched amount, the snippet, the source).

### Choice — which candidate is the latest completed price

> Which candidate is the latest completed price for the company in `company`? A completed price is a completed funding round's post-money valuation of that company, or the market capitalization of that company on an exchange where that company itself is listed.

The options are the candidate ids, plus `none` when no candidate is that price. Code records Choice confidence and does not use it as permission to write. A split between two real prices can lower confidence without making either price false.

### Noul — does this snippet report a completed price

One Noul per candidate. For candidate `c1` the question is:

> Does candidate c1 report a completed price for the company in `company`? Read that candidate's snippet in `candidates`.

- **Yes:** A completed funding round's post-money valuation of this company, or the market capitalization of this company on an exchange where this company itself is listed.
- **No:** The size of a round, a price still being negotiated, revenue or annualized revenue, the market cap of a parent or acquirer, an IPO offering price, or a price for a different company.

The answer is the probability of yes. Code records it and does not use it as a write gate. Choice's pick is the candidate. A pick that matches the stored mark is published. A pick that moves, or that the snippet marks as a round size or a run rate, is flagged for a second source.

A yes covers a private last-round mark and the market cap of a company that itself trades. Whether a source is trustworthy is a different question.

## What code does before Jev

A regex pulls dollar amounts out of cited passages that name the company. Amounts under $1 billion are dropped. At most 12 candidates are sent. The number later written on the panel is one of those regex matches, normalized to billions of USD.

## What code does after Jev

Code flags the chosen amount when its snippet shows a round size beside a higher valuation, when the amount is revenue or a run rate, or when it falls to half or less of the prior mark. A second source and a later Choice decide whether to publish a move, a round size, or a run rate. A drop to half or less of the prior mark is not published from that check, and the previous mark stays. A bare dollar figure with the unit cut off is used only to notice the higher valuation, and is never written.

## Latest run

Ran 2026-12-11T10:37:51.908Z.

Cited passages: 7.

### Anthropic

Wrote $965B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 2280 input tokens, 182 output tokens.

Candidates code found:

- `c1` $65 billion → 65 billion USD · Noul 0.07 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  **Anthropic announced a $65 billion Series H financing at a $965 billion valuation**, a round led by Altimeter Capital, Dragoneer, Greenoaks and Sequo...
- `c2` $965 billion → 965 billion USD · Noul 0.91 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  **Anthropic announced a $65 billion Series H financing at a $965 billion valuation**, a round led by Altimeter Capital, Dragoneer, Greenoaks and Sequo...
- `c3` $122 billion → 122 billion USD · Noul 0.28 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI to $230 billion, and Waymo to $126 billion — a lo...
- `c4` $965 billion → 965 billion USD · Noul 0.90 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI to $230 billion, and Waymo to $126 billion — a lo...
- `c5` $230 billion → 230 billion USD · Noul 0.04 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI to $230 billion, and Waymo to $126 billion — a lo...
- `c6` $126 billion → 126 billion USD · Noul 0.04 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI to $230 billion, and Waymo to $126 billion — a lo...

Choice: c2 (confidence 0.84). Probabilities: c2 0.86, c4 0.09, none 0.04, c1 0.01, c3 0.00, c5 0.00, c6 0.00.

### OpenAI

Wrote $852B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 2275 input tokens, 182 output tokens.

Candidates code found:

- `c1` $122 billion → 122 billion USD · Noul 0.09 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  OpenAI closed a $122 billion round on March 31 at an $852 billion valuation, the largest private financing in Silicon Valley history and the top of a ...
- `c2` $852 billion → 852 billion USD · Noul 0.92 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  OpenAI closed a $122 billion round on March 31 at an $852 billion valuation, the largest private financing in Silicon Valley history and the top of a ...
- `c3` $122 billion → 122 billion USD · Noul 0.04 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI to $230 billion, and Waymo to $126 billion — a lo...
- `c4` $965 billion → 965 billion USD · Noul 0.03 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI to $230 billion, and Waymo to $126 billion — a lo...
- `c5` $230 billion → 230 billion USD · Noul 0.03 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI to $230 billion, and Waymo to $126 billion — a lo...
- `c6` $126 billion → 126 billion USD · Noul 0.03 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI to $230 billion, and Waymo to $126 billion — a lo...

Choice: c2 (confidence 0.96). Probabilities: c2 0.97, none 0.02, c1 0.01, c3 0.00, c4 0.00, c5 0.00, c6 0.00.

### xAI

Wrote $230B. Choice selected c3, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1672 input tokens, 130 output tokens.

Candidates code found:

- `c1` $122 billion → 122 billion USD · Noul 0.04 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI to $230 billion, and Waymo to $126 billion — a lo...
- `c2` $965 billion → 965 billion USD · Noul 0.03 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI to $230 billion, and Waymo to $126 billion — a lo...
- `c3` $230 billion → 230 billion USD · Noul 0.65 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI to $230 billion, and Waymo to $126 billion — a lo...
- `c4` $126 billion → 126 billion USD · Noul 0.03 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI to $230 billion, and Waymo to $126 billion — a lo...

Choice: c3 (confidence 0.92). Probabilities: c3 0.94, none 0.06, c1 0.00, c2 0.00, c4 0.00.

### Databricks

Wrote $190B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 901 input tokens, 78 output tokens.

Candidates code found:

- `c1` $5 billion → 5 billion USD · Noul 0.09 · https://www.cnbc.com/2026/08/13/databricks-funding-round-190-billion-valuation.html
  Databricks on Thursday wrapped a $5 billion funding round at a **$190 billion valuation**.
- `c2` $190 billion → 190 billion USD · Noul 0.94 · https://www.cnbc.com/2026/08/13/databricks-funding-round-190-billion-valuation.html
  Databricks on Thursday wrapped a $5 billion funding round at a **$190 billion valuation**.

Choice: c2 (confidence 0.97). Probabilities: c2 0.98, none 0.02, c1 0.00.

### Z.ai (Zhipu)

Flagged $67B. Choice selected c3. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 1819 input tokens, 156 output tokens.

Candidates code found:

- `c1` $93 billion → 93 billion USD · Noul 0.31 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  **Zhipu AI at $93 billion and MiniMax at $33 billion** are pricing in years of exponential growth.
- `c2` $33 billion → 33 billion USD · Noul 0.04 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  **Zhipu AI at $93 billion and MiniMax at $33 billion** are pricing in years of exponential growth.
- `c3` $67 billion → 67 billion USD · Noul 0.72 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c4` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c5` $71 billion → 71 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...

Choice: c3 (confidence 0.59). Probabilities: c3 0.66, none 0.26, c1 0.07, c5 0.01, c2 0.00, c4 0.00.

### Anduril

Wrote $61B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 982 input tokens, 78 output tokens.

Candidates code found:

- `c1` $61 billion → 61 billion USD · Noul 0.94 · https://www.bloomberg.com/news/articles/2026-05-13/anduril-valued-at-61-billion-in-round-led-by-thrive-andreessen
  Anduril Industries Inc. **doubled its valuation to $61 billion in a fresh $5 billion funding round** led by Thrive Capital and Andreessen Horowitz, a ...
- `c2` $5 billion → 5 billion USD · Noul 0.05 · https://www.bloomberg.com/news/articles/2026-05-13/anduril-valued-at-61-billion-in-round-led-by-thrive-andreessen
  Anduril Industries Inc. **doubled its valuation to $61 billion in a fresh $5 billion funding round** led by Thrive Capital and Andreessen Horowitz, a ...

Choice: c1 (confidence 0.97). Probabilities: c1 0.98, none 0.01, c2 0.01.

### DeepSeek

Flagged $71B. Choice selected c3. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 1283 input tokens, 104 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c2` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c3` $71 billion → 71 billion USD · Noul 0.44 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...

Choice: c3 (confidence 0.75). Probabilities: c3 0.81, none 0.19, c1 0.00, c2 0.00.

### Moonshot AI

Kept $50B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1285 input tokens, 103 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.05 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c2` $15 billion → 15 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c3` $71 billion → 71 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...

Choice: none (confidence 0.88). Probabilities: none 0.91, c1 0.07, c2 0.01, c3 0.01.

### MiniMax

Flagged $15B. Choice selected c4. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1814 input tokens, 156 output tokens.

Candidates code found:

- `c1` $93 billion → 93 billion USD · Noul 0.05 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  **Zhipu AI at $93 billion and MiniMax at $33 billion** are pricing in years of exponential growth.
- `c2` $33 billion → 33 billion USD · Noul 0.41 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  **Zhipu AI at $93 billion and MiniMax at $33 billion** are pricing in years of exponential growth.
- `c3` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c4` $15 billion → 15 billion USD · Noul 0.65 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c5` $71 billion → 71 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...

Choice: c4 (confidence 0.28). Probabilities: c4 0.40, c2 0.34, none 0.23, c1 0.02, c3 0.01, c5 0.00.

