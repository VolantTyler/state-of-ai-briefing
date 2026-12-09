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

Ran 2026-12-09T11:58:33.468Z.

Cited passages: 9.

### Anthropic

Wrote $965B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1624 input tokens, 130 output tokens.

Candidates code found:

- `c1` $965B → 965 billion USD · Noul 0.92 · https://valueaddvc.com/blog/highest-valued-private-ai-companies-2026
  **Anthropic is the highest-valued private AI company in 2026 at $965B, set in a $65B Series H round** that closed May 28, 2026.
- `c2` $65B → 65 billion USD · Noul 0.16 · https://valueaddvc.com/blog/highest-valued-private-ai-companies-2026
  **Anthropic is the highest-valued private AI company in 2026 at $965B, set in a $65B Series H round** that closed May 28, 2026.
- `c3` $122 billion → 122 billion USD · Noul 0.45 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  # The biggest AI funding rounds of 2026, ranked OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI t...
- `c4` $965 billion → 965 billion USD · Noul 0.81 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  # The biggest AI funding rounds of 2026, ranked OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI t...

Choice: c1 (confidence 0.73). Probabilities: c1 0.78, c4 0.17, none 0.04, c2 0.01, c3 0.00.

### OpenAI

Wrote $852B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1605 input tokens, 130 output tokens.

Candidates code found:

- `c1` $122 billion → 122 billion USD · Noul 0.26 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  **OpenAI closed a $122 billion round on March 31 at an $852 billion valuation**, the largest private financing in Silicon Valley history and the top o...
- `c2` $852 billion → 852 billion USD · Noul 0.92 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  **OpenAI closed a $122 billion round on March 31 at an $852 billion valuation**, the largest private financing in Silicon Valley history and the top o...
- `c3` $122 billion → 122 billion USD · Noul 0.05 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  # The biggest AI funding rounds of 2026, ranked OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI t...
- `c4` $965 billion → 965 billion USD · Noul 0.03 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  # The biggest AI funding rounds of 2026, ranked OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI t...

Choice: c2 (confidence 0.98). Probabilities: c2 0.98, none 0.02, c1 0.00, c3 0.00, c4 0.00.

### xAI

Kept $230B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1002 input tokens, 77 output tokens.

Candidates code found:

- `c1` $122 billion → 122 billion USD · Noul 0.03 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  # The biggest AI funding rounds of 2026, ranked OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI t...
- `c2` $965 billion → 965 billion USD · Noul 0.03 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  # The biggest AI funding rounds of 2026, ranked OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI t...

Choice: none (confidence 0.83). Probabilities: none 0.89, c1 0.10, c2 0.01.

### Databricks

Wrote $190B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 933 input tokens, 78 output tokens.

Candidates code found:

- `c1` $5 billion → 5 billion USD · Noul 0.21 · https://www.cnbc.com/2026/08/13/databricks-funding-round-190-billion-valuation.html
  Databricks on Thursday said it **closed a $5 billion funding round at a $190 billion valuation** to invest in enterprise AI capabilities.
- `c2` $190 billion → 190 billion USD · Noul 0.93 · https://www.cnbc.com/2026/08/13/databricks-funding-round-190-billion-valuation.html
  Databricks on Thursday said it **closed a $5 billion funding round at a $190 billion valuation** to invest in enterprise AI capabilities.

Choice: c2 (confidence 1.00). Probabilities: c2 1.00, none 0.00, c1 0.00.

### DeepSeek

Wrote $71B. Choice selected c3, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1289 input tokens, 104 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.05 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c2` $15 billion → 15 billion USD · Noul 0.02 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c3` $71 billion → 71 billion USD · Noul 0.38 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...

Choice: c3 (confidence 0.64). Probabilities: c3 0.73, none 0.27, c1 0.00, c2 0.00.

### Z.ai (Zhipu)

Wrote $67B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 2262 input tokens, 182 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.81 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c2` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c3` $71 billion → 71 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c4` 954 million → 1 billion USD · Noul 0.06 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c5` 2 billion → 2 billion USD · Noul 0.03 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c6` $557.3 billion → 557.3 billion USD · Noul 0.74 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...

Choice: c1 (confidence 0.25). Probabilities: c1 0.36, c6 0.34, none 0.29, c4 0.01, c2 0.00, c3 0.00, c5 0.00.

### Anduril

Wrote $61B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 962 input tokens, 78 output tokens.

Candidates code found:

- `c1` $5 billion → 5 billion USD · Noul 0.10 · https://techcrunch.com/2026/05/13/anduril-raises-5b-doubles-valuation-to-61b/
  **Anduril has raised a $5 billion Series H round at a $61 billion valuation**, led by returning investors Thrive Capital and Andreessen Horowitz, the ...
- `c2` $61 billion → 61 billion USD · Noul 0.93 · https://techcrunch.com/2026/05/13/anduril-raises-5b-doubles-valuation-to-61b/
  **Anduril has raised a $5 billion Series H round at a $61 billion valuation**, led by returning investors Thrive Capital and Andreessen Horowitz, the ...

Choice: c2 (confidence 0.98). Probabilities: c2 0.99, none 0.01, c1 0.00.

### Moonshot AI

Kept $50B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 2260 input tokens, 181 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.06 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c2` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c3` $71 billion → 71 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c4` 954 million → 1 billion USD · Noul 0.02 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c5` 2 billion → 2 billion USD · Noul 0.03 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c6` $557.3 billion → 557.3 billion USD · Noul 0.03 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...

Choice: none (confidence 0.87). Probabilities: none 0.89, c6 0.06, c1 0.02, c2 0.01, c3 0.01, c5 0.01, c4 0.00.

### MiniMax

Wrote $33B. Choice selected c4, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1539 input tokens, 130 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c2` $15 billion → 15 billion USD · Noul 0.63 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c3` $71 billion → 71 billion USD · Noul 0.02 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c4` $33 billion → 33 billion USD · Noul 0.50 · https://www.recodechinaai.com/p/chinese-ai-companies-just-had-their
  MiniMax doubled on its debut day and has since **climbed to over $33 billion**.

Choice: c4 (confidence 0.56). Probabilities: c4 0.65, none 0.21, c2 0.13, c1 0.01, c3 0.00.

