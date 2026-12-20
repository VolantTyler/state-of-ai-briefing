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

Ran 2026-12-20T14:49:30.119Z.

Cited passages: 11.

### Anthropic

Flagged $81B. Choice selected c1. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 665 input tokens, 52 output tokens.

Candidates code found:

- `c1` $81 billion → 81 billion USD · Noul 0.10 · https://www.archynewsy.com/anthropic-ipo-rewrites-ai-valuation-benchmark-openai-struggles/
  Anthropic PBC priced its initial public offering at $83 a share on Nov. 18 and began trading on the Nasdaq the next day, raising roughly $81 billion a...

Choice: c1 (confidence 0.52). Probabilities: c1 0.76, none 0.24.

### OpenAI

Kept $852B. No cited amount named this company, so Jev was not asked.

### Z.ai (Zhipu)

Flagged $93B. Choice selected c4. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1681 input tokens, 130 output tokens.

Candidates code found:

- `c1` $7 Billion → 7 billion USD · Noul 0.53 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  ## Path One: The Public Markets (Zhipu AI and MiniMax) ### Zhipu AI: From $7 Billion to $93 Billion By September 2026, the stock had risen approximat...
- `c2` $93 Billion → 93 billion USD · Noul 0.90 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  ## Path One: The Public Markets (Zhipu AI and MiniMax) ### Zhipu AI: From $7 Billion to $93 Billion By September 2026, the stock had risen approximat...
- `c3` $6.8B → 6.8 billion USD · Noul 0.85 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  | Zhipu AI / Knowledge Atlas | IPO (Jan 2026) | Sep 2026 | Change | | Market Cap | \~$6.8B | \~$93B | +1,270% | By September 2026, its market cap ha...
- `c4` $93B → 93 billion USD · Noul 0.89 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  | Zhipu AI / Knowledge Atlas | IPO (Jan 2026) | Sep 2026 | Change | | Market Cap | \~$6.8B | \~$93B | +1,270% | By September 2026, its market cap ha...

Choice: c4 (confidence 0.54). Probabilities: c4 0.63, c2 0.30, none 0.05, c1 0.01, c3 0.01.

### Databricks

Wrote $236B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 692 input tokens, 52 output tokens.

Candidates code found:

- `c1` $236 billion → 236 billion USD · Noul 0.89 · https://www.newsbreak.com/reuters-555486/5073663434568-databricks-valuation-soars-to-236-billion-as-investors-chase-ai-growth
  Dec 16 (Reuters) - **Databricks said on Wednesday its valuation had risen 24% to $236 billion** in its latest funding round, highlighting strong inves...

Choice: c1 (confidence 0.90). Probabilities: c1 0.95, none 0.05.

### xAI

Kept $230B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 671 input tokens, 51 output tokens.

Candidates code found:

- `c1` $250B → 250 billion USD · Noul 0.42 · https://valueaddvc.com/ai-valuations
  valueaddvc.com/ai-valuations#xai | | | | | | | xAI Valuation explainer → | $250B (reported) | Acquired by SpaceX in a deal that valued xAI at $...

Choice: none (confidence 0.08). Probabilities: none 0.54, c1 0.46.

### MiniMax

Kept $78B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 977 input tokens, 77 output tokens.

Candidates code found:

- `c1` $7 Billion → 7 billion USD · Noul 0.06 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  ## Path One: The Public Markets (Zhipu AI and MiniMax) ### Zhipu AI: From $7 Billion to $93 Billion By September 2026, the stock had risen approximat...
- `c2` $93 Billion → 93 billion USD · Noul 0.06 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  ## Path One: The Public Markets (Zhipu AI and MiniMax) ### Zhipu AI: From $7 Billion to $93 Billion By September 2026, the stock had risen approximat...

Choice: none (confidence 0.74). Probabilities: none 0.83, c2 0.09, c1 0.08.

### DeepSeek

Kept $71B. No cited amount named this company, so Jev was not asked.

### Anduril

Wrote $61B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 962 input tokens, 78 output tokens.

Candidates code found:

- `c1` $5 billion → 5 billion USD · Noul 0.07 · https://techcrunch.com/2026/05/13/anduril-raises-5b-doubles-valuation-to-61b/
  Anduril has raised a $5 billion Series H round at a $61 billion valuation, led by returning investors Thrive Capital and Andreessen Horowitz, the comp...
- `c2` $61 billion → 61 billion USD · Noul 0.94 · https://techcrunch.com/2026/05/13/anduril-raises-5b-doubles-valuation-to-61b/
  Anduril has raised a $5 billion Series H round at a $61 billion valuation, led by returning investors Thrive Capital and Andreessen Horowitz, the comp...

Choice: c2 (confidence 0.98). Probabilities: c2 0.99, none 0.01, c1 0.00.

### Moonshot AI

Wrote $50B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 977 input tokens, 78 output tokens.

Candidates code found:

- `c1` $50 billion → 50 billion USD · Noul 0.57 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  ## Moonshot AI: Hong Kong in the First Quarter of 2027 Moonshot AI was valued at nearly $50 billion (about 42.7 billion euros) in its latest funding r...
- `c2` 42.7 billion → 42.7 billion USD · Noul 0.46 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  ## Moonshot AI: Hong Kong in the First Quarter of 2027 Moonshot AI was valued at nearly $50 billion (about 42.7 billion euros) in its latest funding r...

Choice: c1 (confidence 0.68). Probabilities: c1 0.79, none 0.17, c2 0.04.

