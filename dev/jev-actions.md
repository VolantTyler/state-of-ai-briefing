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

Ran 2026-12-18T05:53:50.210Z.

Cited passages: 9.

### Anthropic

Flagged $965B. Choice selected c2. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 1971 input tokens, 156 output tokens.

Candidates code found:

- `c1` $65 billion → 65 billion USD · Noul 0.11 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  **Anthropic announced a $65 billion Series H financing at a $965 billion valuation**, a round led by Altimeter Capital, Dragoneer, Greenoaks and Sequo...
- `c2` $965 billion → 965 billion USD · Noul 0.88 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  **Anthropic announced a $65 billion Series H financing at a $965 billion valuation**, a round led by Altimeter Capital, Dragoneer, Greenoaks and Sequo...
- `c3` $65B → 65 billion USD · Noul 0.04 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  OpenAI + Anthropic H1 2026 Anthropic — $65B Round xAI — $20B Series E | xAI | $20B | Round size alone doesn't tell the whole story — a $1.5B round...
- `c4` $20B → 20 billion USD · Noul 0.03 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  OpenAI + Anthropic H1 2026 Anthropic — $65B Round xAI — $20B Series E | xAI | $20B | Round size alone doesn't tell the whole story — a $1.5B round...
- `c5` $1.5B → 1.5 billion USD · Noul 0.02 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  OpenAI + Anthropic H1 2026 Anthropic — $65B Round xAI — $20B Series E | xAI | $20B | Round size alone doesn't tell the whole story — a $1.5B round...

Choice: c2 (confidence 0.86). Probabilities: c2 0.88, none 0.11, c1 0.01, c3 0.00, c4 0.00, c5 0.00.

### OpenAI

Wrote $852B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1966 input tokens, 156 output tokens.

Candidates code found:

- `c1` $122 billion → 122 billion USD · Noul 0.18 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  OpenAI closed a $122 billion round on March 31 at an $852 billion valuation, the largest private financing in Silicon Valley history and the top of a ...
- `c2` $852 billion → 852 billion USD · Noul 0.91 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  OpenAI closed a $122 billion round on March 31 at an $852 billion valuation, the largest private financing in Silicon Valley history and the top of a ...
- `c3` $65B → 65 billion USD · Noul 0.03 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  OpenAI + Anthropic H1 2026 Anthropic — $65B Round xAI — $20B Series E | xAI | $20B | Round size alone doesn't tell the whole story — a $1.5B round...
- `c4` $20B → 20 billion USD · Noul 0.03 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  OpenAI + Anthropic H1 2026 Anthropic — $65B Round xAI — $20B Series E | xAI | $20B | Round size alone doesn't tell the whole story — a $1.5B round...
- `c5` $1.5B → 1.5 billion USD · Noul 0.03 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  OpenAI + Anthropic H1 2026 Anthropic — $65B Round xAI — $20B Series E | xAI | $20B | Round size alone doesn't tell the whole story — a $1.5B round...

Choice: c2 (confidence 0.93). Probabilities: c2 0.94, none 0.05, c1 0.01, c3 0.00, c4 0.00, c5 0.00.

### xAI

Kept $230B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1363 input tokens, 103 output tokens.

Candidates code found:

- `c1` $65B → 65 billion USD · Noul 0.04 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  OpenAI + Anthropic H1 2026 Anthropic — $65B Round xAI — $20B Series E | xAI | $20B | Round size alone doesn't tell the whole story — a $1.5B round...
- `c2` $20B → 20 billion USD · Noul 0.04 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  OpenAI + Anthropic H1 2026 Anthropic — $65B Round xAI — $20B Series E | xAI | $20B | Round size alone doesn't tell the whole story — a $1.5B round...
- `c3` $1.5B → 1.5 billion USD · Noul 0.04 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  OpenAI + Anthropic H1 2026 Anthropic — $65B Round xAI — $20B Series E | xAI | $20B | Round size alone doesn't tell the whole story — a $1.5B round...

Choice: none (confidence 0.60). Probabilities: none 0.70, c2 0.25, c3 0.04, c1 0.01.

### Databricks

Flagged $236B. Choice selected c2. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 957 input tokens, 78 output tokens.

Candidates code found:

- `c1` $4 billion → 4 billion USD · Noul 0.17 · https://finance.yahoo.com/technology/ai/articles/databricks-raises-4-billion-236-141030693.html
  Investing.com -- Databricks said Wednesday it **raised $4 billion in a funding round valuing the company at $236 billion**, as its annual revenue run-...
- `c2` $236 billion → 236 billion USD · Noul 0.90 · https://finance.yahoo.com/technology/ai/articles/databricks-raises-4-billion-236-141030693.html
  Investing.com -- Databricks said Wednesday it **raised $4 billion in a funding round valuing the company at $236 billion**, as its annual revenue run-...

Choice: c2 (confidence 0.98). Probabilities: c2 0.99, none 0.01, c1 0.00.

### DeepSeek

Wrote $71B. Choice selected c4, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1565 input tokens, 130 output tokens.

Candidates code found:

- `c1` $250 billion → 250 billion USD · Noul 0.08 · https://longbridge.com/en/topics/45761163
  Recent market reports indicate that DeepSeek is seeking an IPO on the STAR Market with a valuation of $250 billion, planning to file for listing befor...
- `c2` $67 billion → 67 billion USD · Noul 0.05 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c3` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c4` $71 billion → 71 billion USD · Noul 0.48 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...

Choice: c4 (confidence 0.64). Probabilities: c4 0.71, none 0.28, c1 0.01, c2 0.00, c3 0.00.

### Z.ai (Zhipu)

Flagged $93B. Choice selected c1. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 2558 input tokens, 208 output tokens.

Candidates code found:

- `c1` $93 billion → 93 billion USD · Noul 0.78 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  Zhipu AI, now trading as Knowledge Atlas, has seen its **market capitalization climb to approximately $93 billion—a** roughly 1,300% gain from its IPO...
- `c2` 954 million → 1 billion USD · Noul 0.56 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c3` 2 billion → 2 billion USD · Noul 0.22 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c4` $557.3 billion → 557.3 billion USD · Noul 0.81 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c5` $67 billion → 67 billion USD · Noul 0.84 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c6` $15 billion → 15 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c7` $71 billion → 71 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...

Choice: c1 (confidence 0.53). Probabilities: c1 0.59, c5 0.17, c4 0.16, none 0.08, c2 0.00, c3 0.00, c6 0.00, c7 0.00.

### Anduril

Wrote $61B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 962 input tokens, 78 output tokens.

Candidates code found:

- `c1` $5 billion → 5 billion USD · Noul 0.11 · https://techcrunch.com/2026/05/13/anduril-raises-5b-doubles-valuation-to-61b/
  **Anduril has raised a $5 billion Series H round at a $61 billion valuation**, led by returning investors Thrive Capital and Andreessen Horowitz, the ...
- `c2` $61 billion → 61 billion USD · Noul 0.92 · https://techcrunch.com/2026/05/13/anduril-raises-5b-doubles-valuation-to-61b/
  **Anduril has raised a $5 billion Series H round at a $61 billion valuation**, led by returning investors Thrive Capital and Andreessen Horowitz, the ...

Choice: c2 (confidence 0.98). Probabilities: c2 0.99, none 0.01, c1 0.00.

### Moonshot AI

Kept $50B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 2260 input tokens, 181 output tokens.

Candidates code found:

- `c1` 954 million → 1 billion USD · Noul 0.04 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c2` 2 billion → 2 billion USD · Noul 0.03 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c3` $557.3 billion → 557.3 billion USD · Noul 0.07 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c4` $67 billion → 67 billion USD · Noul 0.16 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c5` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c6` $71 billion → 71 billion USD · Noul 0.05 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...

Choice: none (confidence 0.68). Probabilities: none 0.73, c4 0.11, c6 0.11, c3 0.02, c5 0.02, c2 0.01, c1 0.00.

### MiniMax

Flagged $15B. Choice selected c2. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1288 input tokens, 104 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c2` $15 billion → 15 billion USD · Noul 0.50 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c3` $71 billion → 71 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...

Choice: c2 (confidence 0.69). Probabilities: c2 0.77, none 0.23, c1 0.00, c3 0.00.

