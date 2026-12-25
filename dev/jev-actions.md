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

Ran 2026-12-25T11:47:31.766Z.

Cited passages: 11.

### Anthropic

Kept $2021B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 961 input tokens, 77 output tokens.

Candidates code found:

- `c1` $1.2 trillion → 1200 billion USD · Noul 0.04 · https://finance.yahoo.com/technology/ai/articles/spacex-openai-anthropic-woth-more-154034280.html
  SpaceX has a live public-market valuation, while OpenAI's $1.2 trillion figure is a proposed private financing valuation, and Anthropic's $2 trillion ...
- `c2` $2 trillion → 2000 billion USD · Noul 0.09 · https://finance.yahoo.com/technology/ai/articles/spacex-openai-anthropic-woth-more-154034280.html
  SpaceX has a live public-market valuation, while OpenAI's $1.2 trillion figure is a proposed private financing valuation, and Anthropic's $2 trillion ...

Choice: none (confidence 0.58). Probabilities: none 0.72, c2 0.26, c1 0.02.

### OpenAI

Kept $852B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1239 input tokens, 103 output tokens.

Candidates code found:

- `c1` $1.2 trillion → 1200 billion USD · Noul 0.05 · https://finance.yahoo.com/technology/ai/articles/spacex-openai-anthropic-woth-more-154034280.html
  SpaceX has a live public-market valuation, while OpenAI's $1.2 trillion figure is a proposed private financing valuation, and Anthropic's $2 trillion ...
- `c2` $2 trillion → 2000 billion USD · Noul 0.03 · https://finance.yahoo.com/technology/ai/articles/spacex-openai-anthropic-woth-more-154034280.html
  SpaceX has a live public-market valuation, while OpenAI's $1.2 trillion figure is a proposed private financing valuation, and Anthropic's $2 trillion ...
- `c3` $852 billion → 852 billion USD · Noul 0.22 · https://www.beingshivam.com/rand10283-1997/
  - **OpenAI:** about $852 billion valuation; confidential filing June 8; a Q4 2026 listing on the table.

Choice: none (confidence 0.65). Probabilities: none 0.74, c3 0.19, c1 0.07, c2 0.00.

### Z.ai (Zhipu)

Flagged $93B. Choice selected c4. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1681 input tokens, 130 output tokens.

Candidates code found:

- `c1` $7 Billion → 7 billion USD · Noul 0.51 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  ## Path One: The Public Markets (Zhipu AI and MiniMax) ### Zhipu AI: From $7 Billion to $93 Billion By September 2026, the stock had risen approximat...
- `c2` $93 Billion → 93 billion USD · Noul 0.90 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  ## Path One: The Public Markets (Zhipu AI and MiniMax) ### Zhipu AI: From $7 Billion to $93 Billion By September 2026, the stock had risen approximat...
- `c3` $6.8B → 6.8 billion USD · Noul 0.82 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  | Zhipu AI / Knowledge Atlas | IPO (Jan 2026) | Sep 2026 | Change | | Market Cap | \~$6.8B | \~$93B | +1,270% | By September 2026, its market cap ha...
- `c4` $93B → 93 billion USD · Noul 0.89 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  | Zhipu AI / Knowledge Atlas | IPO (Jan 2026) | Sep 2026 | Change | | Market Cap | \~$6.8B | \~$93B | +1,270% | By September 2026, its market cap ha...

Choice: c4 (confidence 0.57). Probabilities: c4 0.66, c2 0.27, none 0.05, c1 0.01, c3 0.01.

### xAI

Kept $230B. No cited amount named this company, so Jev was not asked.

### Databricks

Flagged $236B. Choice selected c2. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 985 input tokens, 78 output tokens.

Candidates code found:

- `c1` $4 billion → 4 billion USD · Noul 0.18 · https://news.quantosei.com/2026/12/20/databricks-funding-round-lifts-valuation-to-236-billion/
  The Databricks funding round, announced December 16, 2026, raised $4 billion at a **$236 billion valuation**, the San Francisco-based data and AI comp...
- `c2` $236 billion → 236 billion USD · Noul 0.92 · https://news.quantosei.com/2026/12/20/databricks-funding-round-lifts-valuation-to-236-billion/
  The Databricks funding round, announced December 16, 2026, raised $4 billion at a **$236 billion valuation**, the San Francisco-based data and AI comp...

Choice: c2 (confidence 0.86). Probabilities: c2 0.91, none 0.08, c1 0.01.

### MiniMax

Kept $78B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 977 input tokens, 77 output tokens.

Candidates code found:

- `c1` $7 Billion → 7 billion USD · Noul 0.06 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  ## Path One: The Public Markets (Zhipu AI and MiniMax) ### Zhipu AI: From $7 Billion to $93 Billion By September 2026, the stock had risen approximat...
- `c2` $93 Billion → 93 billion USD · Noul 0.06 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  ## Path One: The Public Markets (Zhipu AI and MiniMax) ### Zhipu AI: From $7 Billion to $93 Billion By September 2026, the stock had risen approximat...

Choice: none (confidence 0.74). Probabilities: none 0.83, c1 0.09, c2 0.08.

### Anduril

Kept $61B. No cited amount named this company, so Jev was not asked.

### DeepSeek

Kept $52B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 641 input tokens, 51 output tokens.

Candidates code found:

- `c1` $250 billion → 250 billion USD · Noul 0.09 · https://longbridge.com/en/topics/45761163
  Recent market reports indicate that DeepSeek is seeking an IPO on the STAR Market with a valuation of $250 billion, planning to file for listing befor...

Choice: none (confidence 0.94). Probabilities: none 0.97, c1 0.03.

### Moonshot AI

Kept $35B. No cited amount named this company, so Jev was not asked.

