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

Ran 2026-12-27T17:00:05.640Z.

Cited passages: 10.

### Anthropic

Flagged $965B. Choice selected c2. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1542 input tokens, 130 output tokens.

Candidates code found:

- `c1` $65 billion → 65 billion USD · Noul 0.08 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  **Anthropic announced a $65 billion Series H financing at a $965 billion valuation**, a round led by Altimeter Capital, Dragoneer, Greenoaks and Sequo...
- `c2` $965 billion → 965 billion USD · Noul 0.86 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  **Anthropic announced a $65 billion Series H financing at a $965 billion valuation**, a round led by Altimeter Capital, Dragoneer, Greenoaks and Sequo...
- `c3` $852 billion → 852 billion USD · Noul 0.04 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  Anthropic's biggest competitor OpenAI was valued at $852 billion in late March after closing a record-breaking $122 billion funding round.
- `c4` $122 billion → 122 billion USD · Noul 0.03 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  Anthropic's biggest competitor OpenAI was valued at $852 billion in late March after closing a record-breaking $122 billion funding round.

Choice: c2 (confidence 0.70). Probabilities: c2 0.76, none 0.23, c1 0.01, c3 0.00, c4 0.00.

### OpenAI

Flagged $852B. Choice selected c1. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 935 input tokens, 78 output tokens.

Candidates code found:

- `c1` $852 billion → 852 billion USD · Noul 0.91 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  Anthropic's biggest competitor OpenAI was valued at $852 billion in late March after closing a record-breaking $122 billion funding round.
- `c2` $122 billion → 122 billion USD · Noul 0.05 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  Anthropic's biggest competitor OpenAI was valued at $852 billion in late March after closing a record-breaking $122 billion funding round.

Choice: c1 (confidence 0.92). Probabilities: c1 0.95, c2 0.03, none 0.02.

### Z.ai (Zhipu)

Flagged $63B. Choice selected c1. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1347 input tokens, 104 output tokens.

Candidates code found:

- `c1` $63 billion → 63 billion USD · Noul 0.81 · https://for.you.com/posts/deepseek-funding-round-nears-75b-valuation-amid-cac-data-a308690c
  Z.ai (Zhipu) carries a market capitalization of about $63 billion and is up more than sevenfold year to date.
- `c2` $6.8B → 6.8 billion USD · Noul 0.48 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  | Zhipu AI / Knowledge Atlas | IPO (Jan 2026) | Sep 2026 | Change | | Market Cap | \~$6.8B | \~$93B | +1,270% | ### MiniMax: The Talkie Effect By S...
- `c3` $93B → 93 billion USD · Noul 0.67 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  | Zhipu AI / Knowledge Atlas | IPO (Jan 2026) | Sep 2026 | Change | | Market Cap | \~$6.8B | \~$93B | +1,270% | ### MiniMax: The Talkie Effect By S...

Choice: c1 (confidence 0.19). Probabilities: c1 0.39, c3 0.33, none 0.21, c2 0.07.

### Databricks

Kept $236B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 637 input tokens, 51 output tokens.

Candidates code found:

- `c1` $4 billion → 4 billion USD · Noul 0.04 · https://www.akka.app/post/databricks-valuation
  # Databricks valuation and strategic funding explained **On 16 December 2026, Databricks announced it was raising $4 billion in strategic funding at a...

Choice: none (confidence 0.82). Probabilities: none 0.91, c1 0.09.

### xAI

Wrote $230B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1279 input tokens, 104 output tokens.

Candidates code found:

- `c1` $20 billion → 20 billion USD · Noul 0.27 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  **xAI closed a $20 billion Series E in January at a $230 billion valuation**, upsized from an initial $15 billion target, per [the company's announcem...
- `c2` $230 billion → 230 billion USD · Noul 0.93 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  **xAI closed a $20 billion Series E in January at a $230 billion valuation**, upsized from an initial $15 billion target, per [the company's announcem...
- `c3` $15 billion → 15 billion USD · Noul 0.06 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  **xAI closed a $20 billion Series E in January at a $230 billion valuation**, upsized from an initial $15 billion target, per [the company's announcem...

Choice: c2 (confidence 0.97). Probabilities: c2 0.98, none 0.01, c1 0.01, c3 0.00.

### DeepSeek

Kept $92B. No cited amount named this company, so Jev was not asked.

### MiniMax

Kept $78B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1055 input tokens, 77 output tokens.

Candidates code found:

- `c1` $6.8B → 6.8 billion USD · Noul 0.16 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  | Zhipu AI / Knowledge Atlas | IPO (Jan 2026) | Sep 2026 | Change | | Market Cap | \~$6.8B | \~$93B | +1,270% | ### MiniMax: The Talkie Effect By S...
- `c2` $93B → 93 billion USD · Noul 0.08 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  | Zhipu AI / Knowledge Atlas | IPO (Jan 2026) | Sep 2026 | Change | | Market Cap | \~$6.8B | \~$93B | +1,270% | ### MiniMax: The Talkie Effect By S...

Choice: none (confidence 0.56). Probabilities: none 0.71, c1 0.17, c2 0.12.

### Anduril

Kept $61B. No cited amount named this company, so Jev was not asked.

### Moonshot AI

Kept $50B. No cited amount named this company, so Jev was not asked.

