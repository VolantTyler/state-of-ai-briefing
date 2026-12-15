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

Ran 2026-12-15T05:40:02.585Z.

Cited passages: 9.

### Anthropic

Flagged $965B. Choice selected c2. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 1622 input tokens, 130 output tokens.

Candidates code found:

- `c1` $65 billion → 65 billion USD · Noul 0.21 · https://valueaddvc.com/blog/biggest-us-startup-funding-rounds-of-2026-tracked-and-ranked
  That second-place round, **Anthropic's $65 billion Series H announced May 28, 2026, valued the company at $965 billion** and came just over three mont...
- `c2` $965 billion → 965 billion USD · Noul 0.90 · https://valueaddvc.com/blog/biggest-us-startup-funding-rounds-of-2026-tracked-and-ranked
  That second-place round, **Anthropic's $65 billion Series H announced May 28, 2026, valued the company at $965 billion** and came just over three mont...
- `c3` $122 billion → 122 billion USD · Noul 0.65 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  # The biggest AI funding rounds of 2026, ranked OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI t...
- `c4` $965 billion → 965 billion USD · Noul 0.87 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  # The biggest AI funding rounds of 2026, ranked OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI t...

Choice: c2 (confidence 0.69). Probabilities: c2 0.75, c4 0.15, none 0.09, c1 0.01, c3 0.00.

### OpenAI

Wrote $852B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1595 input tokens, 130 output tokens.

Candidates code found:

- `c1` $122 billion → 122 billion USD · Noul 0.08 · https://parallect.ai/reports/openai-anthropic-2026-valuations-secondary-markets-ipo-timeline-36fa16
  OpenAI closed what all four research providers confirm was the largest private tech funding round in history — approximately $122 billion at an $852 b...
- `c2` $852 b → 852 billion USD · Noul 0.89 · https://parallect.ai/reports/openai-anthropic-2026-valuations-secondary-markets-ipo-timeline-36fa16
  OpenAI closed what all four research providers confirm was the largest private tech funding round in history — approximately $122 billion at an $852 b...
- `c3` $122 billion → 122 billion USD · Noul 0.04 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  # The biggest AI funding rounds of 2026, ranked OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI t...
- `c4` $965 billion → 965 billion USD · Noul 0.03 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  # The biggest AI funding rounds of 2026, ranked OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI t...

Choice: c2 (confidence 0.91). Probabilities: c2 0.93, none 0.06, c1 0.01, c3 0.00, c4 0.00.

### xAI

Kept $230B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1002 input tokens, 77 output tokens.

Candidates code found:

- `c1` $122 billion → 122 billion USD · Noul 0.03 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  # The biggest AI funding rounds of 2026, ranked OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI t...
- `c2` $965 billion → 965 billion USD · Noul 0.03 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  # The biggest AI funding rounds of 2026, ranked OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI t...

Choice: none (confidence 0.82). Probabilities: none 0.88, c1 0.11, c2 0.01.

### Databricks

Kept $190B. No cited amount named this company, so Jev was not asked.

### DeepSeek

Wrote $71B. Choice selected c3, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1283 input tokens, 104 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c2` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c3` $71 billion → 71 billion USD · Noul 0.43 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...

Choice: c3 (confidence 0.63). Probabilities: c3 0.72, none 0.28, c1 0.00, c2 0.00.

### Anduril

Wrote $61B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 962 input tokens, 78 output tokens.

Candidates code found:

- `c1` $5 billion → 5 billion USD · Noul 0.09 · https://techcrunch.com/2026/05/13/anduril-raises-5b-doubles-valuation-to-61b/
  **Anduril has raised a $5 billion Series H round at a $61 billion valuation**, led by returning investors Thrive Capital and Andreessen Horowitz, the ...
- `c2` $61 billion → 61 billion USD · Noul 0.92 · https://techcrunch.com/2026/05/13/anduril-raises-5b-doubles-valuation-to-61b/
  **Anduril has raised a $5 billion Series H round at a $61 billion valuation**, led by returning investors Thrive Capital and Andreessen Horowitz, the ...

Choice: c2 (confidence 0.98). Probabilities: c2 0.99, none 0.01, c1 0.00.

### Moonshot AI

Kept $50B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1285 input tokens, 103 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.05 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c2` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c3` $71 billion → 71 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...

Choice: none (confidence 0.91). Probabilities: none 0.93, c1 0.05, c2 0.01, c3 0.01.

### Z.ai (Zhipu)

Flagged $93B. Choice selected c1. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 3173 input tokens, 260 output tokens.

Candidates code found:

- `c1` $93 billion → 93 billion USD · Noul 0.80 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  Zhipu AI, now trading as Knowledge Atlas, has seen its market capitalization climb to approximately **$93 billion**—a roughly 1,300% gain from its IPO...
- `c2` $67 billion → 67 billion USD · Noul 0.86 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c3` $15 billion → 15 billion USD · Noul 0.06 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c4` $71 billion → 71 billion USD · Noul 0.06 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c5` 954 million → 1 billion USD · Noul 0.38 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a market cap of about HK$557.3 billion; MiniMax: RMB 543 mi...
- `c6` 2 billion → 2 billion USD · Noul 0.04 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a market cap of about HK$557.3 billion; MiniMax: RMB 543 mi...
- `c7` $557.3 billion → 557.3 billion USD · Noul 0.87 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a market cap of about HK$557.3 billion; MiniMax: RMB 543 mi...
- `c8` $439.6 billion → 439.6 billion USD · Noul 0.89 · https://finance.biggo.com/news/UdKivp0B5edQG9E4tJNW
  As of the close on April 22, **Zhipu AI's market capitalization was approximately HK$439.6 billion (approximately $56.1 billion), and MiniMax's was ap...
- `c9` $56.1 billion → 56.1 billion USD · Noul 0.92 · https://finance.biggo.com/news/UdKivp0B5edQG9E4tJNW
  As of the close on April 22, **Zhipu AI's market capitalization was approximately HK$439.6 billion (approximately $56.1 billion), and MiniMax's was ap...

Choice: c1 (confidence 0.47). Probabilities: c1 0.52, c9 0.30, c7 0.06, none 0.05, c2 0.05, c8 0.02, c3 0.00, c4 0.00, c5 0.00, c6 0.00.

### MiniMax

Kept $33B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 2870 input tokens, 233 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.14 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c2` $15 billion → 15 billion USD · Noul 0.73 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c3` $71 billion → 71 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 billi...
- `c4` 954 million → 1 billion USD · Noul 0.03 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a market cap of about HK$557.3 billion; MiniMax: RMB 543 mi...
- `c5` 2 billion → 2 billion USD · Noul 0.03 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a market cap of about HK$557.3 billion; MiniMax: RMB 543 mi...
- `c6` $557.3 billion → 557.3 billion USD · Noul 0.05 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a market cap of about HK$557.3 billion; MiniMax: RMB 543 mi...
- `c7` $439.6 billion → 439.6 billion USD · Noul 0.20 · https://finance.biggo.com/news/UdKivp0B5edQG9E4tJNW
  As of the close on April 22, **Zhipu AI's market capitalization was approximately HK$439.6 billion (approximately $56.1 billion), and MiniMax's was ap...
- `c8` $56.1 billion → 56.1 billion USD · Noul 0.16 · https://finance.biggo.com/news/UdKivp0B5edQG9E4tJNW
  As of the close on April 22, **Zhipu AI's market capitalization was approximately HK$439.6 billion (approximately $56.1 billion), and MiniMax's was ap...

Choice: none (confidence 0.46). Probabilities: none 0.52, c8 0.22, c2 0.18, c7 0.04, c1 0.01, c4 0.01, c5 0.01, c6 0.01, c3 0.00.

