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

Ran 2026-12-14T06:46:01.354Z.

Cited passages: 10.

### Anthropic

Flagged $1600B. Choice selected c1. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 949 input tokens, 78 output tokens.

Candidates code found:

- `c1` $1.6T → 1600 billion USD · Noul 0.64 · https://multiples.vc/public-comps/anthropic-valuation-multiples
  **As of December 2026, Anthropic has a market cap of $1.6T**, revenue of $54B and revenue valuation multiple of 33.1x.
- `c2` $54B → 54 billion USD · Noul 0.30 · https://multiples.vc/public-comps/anthropic-valuation-multiples
  **As of December 2026, Anthropic has a market cap of $1.6T**, revenue of $54B and revenue valuation multiple of 33.1x.

Choice: c1 (confidence 0.58). Probabilities: c1 0.72, none 0.27, c2 0.01.

### OpenAI

Kept $852B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 681 input tokens, 51 output tokens.

Candidates code found:

- `c1` $50 billion → 50 billion USD · Noul 0.03 · https://en.wikipedia.org/wiki/OpenAI
  - Founded: December 8, 2015; 11 years ago - Revenue: US$50 billion (2026) - Number of employees: 4,500 (2026) - Subsidiaries: OpenAI Deployment Comp...

Choice: none (confidence 0.68). Probabilities: none 0.84, c1 0.16.

### xAI

Kept $230B. No cited amount named this company, so Jev was not asked.

### Databricks

Wrote $190B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1801 input tokens, 156 output tokens.

Candidates code found:

- `c1` $5 billion → 5 billion USD · Noul 0.22 · https://www.cnbc.com/2026/08/13/databricks-funding-round-190-billion-valuation.html
  Databricks on Thursday wrapped a $5 billion funding round at a **$190 billion valuation**.
- `c2` $190 billion → 190 billion USD · Noul 0.96 · https://www.cnbc.com/2026/08/13/databricks-funding-round-190-billion-valuation.html
  Databricks on Thursday wrapped a $5 billion funding round at a **$190 billion valuation**.
- `c3` $2 billion → 2 billion USD · Noul 0.04 · https://seekingalpha.com/news/4678925-databricks-in-talks-for-funding-round-at-232b-valuation---bloomberg
  Databricks is in talks to **raise $2 billion to $3 billion at a $232 billion valuation**, Bloomberg reports, with TPG discussing a lead role.
- `c4` $3 billion → 3 billion USD · Noul 0.02 · https://seekingalpha.com/news/4678925-databricks-in-talks-for-funding-round-at-232b-valuation---bloomberg
  Databricks is in talks to **raise $2 billion to $3 billion at a $232 billion valuation**, Bloomberg reports, with TPG discussing a lead role.
- `c5` $232 billion → 232 billion USD · Noul 0.03 · https://seekingalpha.com/news/4678925-databricks-in-talks-for-funding-round-at-232b-valuation---bloomberg
  Databricks is in talks to **raise $2 billion to $3 billion at a $232 billion valuation**, Bloomberg reports, with TPG discussing a lead role.

Choice: c2 (confidence 0.98). Probabilities: c2 0.98, none 0.02, c1 0.00, c3 0.00, c4 0.00, c5 0.00.

### DeepSeek

Wrote $71B. Choice selected c3, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1283 input tokens, 104 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c2` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c3` $71 billion → 71 billion USD · Noul 0.44 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...

Choice: c3 (confidence 0.64). Probabilities: c3 0.73, none 0.26, c1 0.01, c2 0.00.

### Anduril

Wrote $61B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 982 input tokens, 78 output tokens.

Candidates code found:

- `c1` $61 billion → 61 billion USD · Noul 0.94 · https://www.bloomberg.com/news/articles/2026-05-13/anduril-valued-at-61-billion-in-round-led-by-thrive-andreessen
  Anduril Industries Inc. **doubled its valuation to $61 billion in a fresh $5 billion funding round** led by Thrive Capital and Andreessen Horowitz, a ...
- `c2` $5 billion → 5 billion USD · Noul 0.05 · https://www.bloomberg.com/news/articles/2026-05-13/anduril-valued-at-61-billion-in-round-led-by-thrive-andreessen
  Anduril Industries Inc. **doubled its valuation to $61 billion in a fresh $5 billion funding round** led by Thrive Capital and Andreessen Horowitz, a ...

Choice: c1 (confidence 0.98). Probabilities: c1 0.99, none 0.01, c2 0.00.

### Moonshot AI

Wrote $50B. Choice selected c4, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1895 input tokens, 156 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c2` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c3` $71 billion → 71 billion USD · Noul 0.02 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c4` $50 billion → 50 billion USD · Noul 0.74 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  ## Moonshot AI: Hong Kong in the First Quarter of 2027 Moonshot AI was valued at nearly $50 billion (about 42.7 billion euros) in its latest funding r...
- `c5` 42.7 billion → 42.7 billion USD · Noul 0.52 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  ## Moonshot AI: Hong Kong in the First Quarter of 2027 Moonshot AI was valued at nearly $50 billion (about 42.7 billion euros) in its latest funding r...

Choice: c4 (confidence 0.95). Probabilities: c4 0.96, none 0.02, c5 0.02, c1 0.00, c2 0.00, c3 0.00.

### Z.ai (Zhipu)

Wrote $46.6B. Choice selected c6, so code copied the amount the regex had parsed.

Model jev-1.14.0. 2391 input tokens, 208 output tokens.

Candidates code found:

- `c1` $93 billion → 93 billion USD · Noul 0.42 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  **Zhipu AI at $93 billion and MiniMax at $33 billion** are pricing in years of exponential growth.
- `c2` $33 billion → 33 billion USD · Noul 0.08 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  **Zhipu AI at $93 billion and MiniMax at $33 billion** are pricing in years of exponential growth.
- `c3` $67 billion → 67 billion USD · Noul 0.82 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c4` $15 billion → 15 billion USD · Noul 0.05 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c5` $71 billion → 71 billion USD · Noul 0.05 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c6` $46.6 billion → 46.6 billion USD · Noul 0.84 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  Zhipu, which operates under the name Z.ai, and MiniMax have gone public and were **most recently valued at $46.6 billion and $13 billion**.
- `c7` $13 billion → 13 billion USD · Noul 0.06 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  Zhipu, which operates under the name Z.ai, and MiniMax have gone public and were **most recently valued at $46.6 billion and $13 billion**.

Choice: c6 (confidence 0.91). Probabilities: c6 0.92, c3 0.04, none 0.03, c1 0.01, c2 0.00, c4 0.00, c5 0.00, c7 0.00.

### MiniMax

Flagged $13B. Choice selected c7. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 2386 input tokens, 208 output tokens.

Candidates code found:

- `c1` $93 billion → 93 billion USD · Noul 0.06 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  **Zhipu AI at $93 billion and MiniMax at $33 billion** are pricing in years of exponential growth.
- `c2` $33 billion → 33 billion USD · Noul 0.52 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  **Zhipu AI at $93 billion and MiniMax at $33 billion** are pricing in years of exponential growth.
- `c3` $67 billion → 67 billion USD · Noul 0.39 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c4` $15 billion → 15 billion USD · Noul 0.78 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c5` $71 billion → 71 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c6` $46.6 billion → 46.6 billion USD · Noul 0.24 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  Zhipu, which operates under the name Z.ai, and MiniMax have gone public and were **most recently valued at $46.6 billion and $13 billion**.
- `c7` $13 billion → 13 billion USD · Noul 0.82 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  Zhipu, which operates under the name Z.ai, and MiniMax have gone public and were **most recently valued at $46.6 billion and $13 billion**.

Choice: c7 (confidence 0.89). Probabilities: c7 0.90, none 0.04, c6 0.03, c2 0.02, c4 0.01, c1 0.00, c3 0.00, c5 0.00.

