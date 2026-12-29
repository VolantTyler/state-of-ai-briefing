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

Ran 2026-12-29T03:13:10.836Z.

Cited passages: 10.

### Anthropic

Flagged $965B. Choice selected c2. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 972 input tokens, 78 output tokens.

Candidates code found:

- `c1` $65 billion → 65 billion USD · Noul 0.09 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  **Anthropic announced a $65 billion Series H financing at a $965 billion valuation**, a round led by Altimeter Capital, Dragoneer, Greenoaks and Sequo...
- `c2` $965 billion → 965 billion USD · Noul 0.90 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  **Anthropic announced a $65 billion Series H financing at a $965 billion valuation**, a round led by Altimeter Capital, Dragoneer, Greenoaks and Sequo...

Choice: c2 (confidence 0.89). Probabilities: c2 0.93, none 0.06, c1 0.01.

### OpenAI

Flagged $1250B. Choice selected c3. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 1289 input tokens, 104 output tokens.

Candidates code found:

- `c1` $11B → 11 billion USD · Noul 0.15 · https://aifundingtracker.com/top-50-ai-startups/
  December Update: **OpenAI closed $11B of a new round of up to $20B at a $1.25T valuation** in early November 2026, Bloomberg and TechCrunch reported. ...
- `c2` $20B → 20 billion USD · Noul 0.08 · https://aifundingtracker.com/top-50-ai-startups/
  December Update: **OpenAI closed $11B of a new round of up to $20B at a $1.25T valuation** in early November 2026, Bloomberg and TechCrunch reported. ...
- `c3` $1.25T → 1250 billion USD · Noul 0.78 · https://aifundingtracker.com/top-50-ai-startups/
  December Update: **OpenAI closed $11B of a new round of up to $20B at a $1.25T valuation** in early November 2026, Bloomberg and TechCrunch reported. ...

Choice: c3 (confidence 0.80). Probabilities: c3 0.85, none 0.12, c1 0.03, c2 0.00.

### Z.ai (Zhipu)

Flagged $93B. Choice selected c6. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 2328 input tokens, 182 output tokens.

Candidates code found:

- `c1` $63 billion → 63 billion USD · Noul 0.86 · https://for.you.com/posts/deepseek-funding-round-nears-75b-valuation-amid-cac-data-a308690c
  **Z.ai (Zhipu) carries a market capitalization of about $63 billion** and is up more than sevenfold year to date.
- `c2` 954 million → 1 billion USD · Noul 0.68 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c3` 2 billion → 2 billion USD · Noul 0.24 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c4` $557.3 billion → 557.3 billion USD · Noul 0.80 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c5` $6.8B → 6.8 billion USD · Noul 0.70 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  | Zhipu AI / Knowledge Atlas | IPO (Jan 2026) | Sep 2026 | Change | | Market Cap | \~$6.8B | \~$93B | +1,270% | By September 2026, its market cap ha...
- `c6` $93B → 93 billion USD · Noul 0.70 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  | Zhipu AI / Knowledge Atlas | IPO (Jan 2026) | Sep 2026 | Change | | Market Cap | \~$6.8B | \~$93B | +1,270% | By September 2026, its market cap ha...

Choice: c6 (confidence 0.50). Probabilities: c6 0.57, c1 0.16, none 0.13, c4 0.10, c5 0.04, c2 0.00, c3 0.00.

### xAI

Flagged $230B. Choice selected c2. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 1279 input tokens, 104 output tokens.

Candidates code found:

- `c1` $20 billion → 20 billion USD · Noul 0.33 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  **xAI closed a $20 billion Series E in January at a $230 billion valuation**, upsized from an initial $15 billion target, per [the company's announcem...
- `c2` $230 billion → 230 billion USD · Noul 0.92 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  **xAI closed a $20 billion Series E in January at a $230 billion valuation**, upsized from an initial $15 billion target, per [the company's announcem...
- `c3` $15 billion → 15 billion USD · Noul 0.06 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  **xAI closed a $20 billion Series E in January at a $230 billion valuation**, upsized from an initial $15 billion target, per [the company's announcem...

Choice: c2 (confidence 0.97). Probabilities: c2 0.98, none 0.01, c1 0.01, c3 0.00.

### Databricks

Kept $190B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 989 input tokens, 77 output tokens.

Candidates code found:

- `c1` $232 Billion → 232 billion USD · Noul 0.02 · https://www.bloomberg.com/news/articles/2026-12-02/databricks-in-talks-for-232-billion-value-with-new-funding
  # Databricks in Talks for $232 Billion Value With New Funding Databricks Inc. is in talks for a fresh round of funding at a $232 billion valuation, no...
- `c2` $232 billion → 232 billion USD · Noul 0.02 · https://www.bloomberg.com/news/articles/2026-12-02/databricks-in-talks-for-232-billion-value-with-new-funding
  # Databricks in Talks for $232 Billion Value With New Funding Databricks Inc. is in talks for a fresh round of funding at a $232 billion valuation, no...

Choice: none (confidence 0.97). Probabilities: none 0.98, c1 0.01, c2 0.01.

### DeepSeek

Kept $92B. No cited amount named this company, so Jev was not asked.

### MiniMax

Kept $78B. No cited amount named this company, so Jev was not asked.

### Anduril

Kept $61B. No cited amount named this company, so Jev was not asked.

### Moonshot AI

Kept $50B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1336 input tokens, 103 output tokens.

Candidates code found:

- `c1` 954 million → 1 billion USD · Noul 0.04 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c2` 2 billion → 2 billion USD · Noul 0.03 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c3` $557.3 billion → 557.3 billion USD · Noul 0.07 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...

Choice: none (confidence 0.71). Probabilities: none 0.78, c3 0.19, c2 0.02, c1 0.01.

