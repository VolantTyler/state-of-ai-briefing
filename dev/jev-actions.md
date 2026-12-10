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

Ran 2026-12-10T03:37:58.087Z.

Cited passages: 9.

### Anthropic

Wrote $965B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1562 input tokens, 130 output tokens.

Candidates code found:

- `c1` $1 trillion → 1000 billion USD · Noul 0.16 · https://www.mexc.com/news/1136886
  Cryptopolitan recently reported that OpenAI reached an implied $1 trillion pre-IPO valuation, while Anthropic closed a round at a $965 billion valuati...
- `c2` $965 billion → 965 billion USD · Noul 0.90 · https://www.mexc.com/news/1136886
  Cryptopolitan recently reported that OpenAI reached an implied $1 trillion pre-IPO valuation, while Anthropic closed a round at a $965 billion valuati...
- `c3` $122 billion → 122 billion USD · Noul 0.47 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  # The biggest AI funding rounds of 2026, ranked OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI t...
- `c4` $965 billion → 965 billion USD · Noul 0.86 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  # The biggest AI funding rounds of 2026, ranked OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI t...

Choice: c2 (confidence 0.47). Probabilities: c2 0.58, c4 0.34, none 0.08, c1 0.00, c3 0.00.

### OpenAI

Kept $852B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 2522 input tokens, 207 output tokens.

Candidates code found:

- `c1` $1 trillion → 1000 billion USD · Noul 0.15 · https://www.mexc.com/news/1136886
  Cryptopolitan recently reported that OpenAI reached an implied $1 trillion pre-IPO valuation, while Anthropic closed a round at a $965 billion valuati...
- `c2` $965 billion → 965 billion USD · Noul 0.05 · https://www.mexc.com/news/1136886
  Cryptopolitan recently reported that OpenAI reached an implied $1 trillion pre-IPO valuation, while Anthropic closed a round at a $965 billion valuati...
- `c3` $11B → 11 billion USD · Noul 0.47 · https://sesamedisk.com/ai-capital-reset-openai-125t-round
  **OpenAI reportedly raises $11B in new funding at $1.25T valuation** OpenAI cut its round to $11B at a $1.25T valuation, $150B below target, as Anthr...
- `c4` $1.25T → 1250 billion USD · Noul 0.62 · https://sesamedisk.com/ai-capital-reset-openai-125t-round
  **OpenAI reportedly raises $11B in new funding at $1.25T valuation** OpenAI cut its round to $11B at a $1.25T valuation, $150B below target, as Anthr...
- `c5` $150B → 150 billion USD · Noul 0.06 · https://sesamedisk.com/ai-capital-reset-openai-125t-round
  **OpenAI reportedly raises $11B in new funding at $1.25T valuation** OpenAI cut its round to $11B at a $1.25T valuation, $150B below target, as Anthr...
- `c6` $122 billion → 122 billion USD · Noul 0.04 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  # The biggest AI funding rounds of 2026, ranked OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI t...
- `c7` $965 billion → 965 billion USD · Noul 0.04 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  # The biggest AI funding rounds of 2026, ranked OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI t...

Choice: none (confidence 0.43). Probabilities: none 0.50, c4 0.35, c6 0.12, c1 0.03, c2 0.00, c3 0.00, c5 0.00, c7 0.00.

### xAI

Kept $230B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1002 input tokens, 77 output tokens.

Candidates code found:

- `c1` $122 billion → 122 billion USD · Noul 0.03 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  # The biggest AI funding rounds of 2026, ranked OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI t...
- `c2` $965 billion → 965 billion USD · Noul 0.03 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  # The biggest AI funding rounds of 2026, ranked OpenAI's $122 billion raise tops a year of megadeals that also lifted Anthropic to $965 billion, xAI t...

Choice: none (confidence 0.80). Probabilities: none 0.87, c1 0.12, c2 0.01.

### Databricks

Wrote $190B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 933 input tokens, 78 output tokens.

Candidates code found:

- `c1` $5 billion → 5 billion USD · Noul 0.13 · https://www.cnbc.com/2026/08/13/databricks-funding-round-190-billion-valuation.html
  Databricks on Thursday said it **closed a $5 billion funding round at a $190 billion valuation** to invest in enterprise AI capabilities.
- `c2` $190 billion → 190 billion USD · Noul 0.93 · https://www.cnbc.com/2026/08/13/databricks-funding-round-190-billion-valuation.html
  Databricks on Thursday said it **closed a $5 billion funding round at a $190 billion valuation** to invest in enterprise AI capabilities.

Choice: c2 (confidence 1.00). Probabilities: c2 1.00, none 0.00, c1 0.00.

### DeepSeek

Kept $71B. No cited amount named this company, so Jev was not asked.

### Z.ai (Zhipu)

Kept $67B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1032 input tokens, 77 output tokens.

Candidates code found:

- `c1` $111.9 billion → 111.9 billion USD · Noul 0.37 · https://finance.biggo.com/news/e8dd9073-7740-481f-87bd-40d7b2321168
  As of the latest data, **MiniMax's market cap stands at HK$111.9 billion (approximately $14.3 billion), while Zhipu's market cap is close to HK$800 bi...
- `c2` $14.3 billion → 14.3 billion USD · Noul 0.04 · https://finance.biggo.com/news/e8dd9073-7740-481f-87bd-40d7b2321168
  As of the latest data, **MiniMax's market cap stands at HK$111.9 billion (approximately $14.3 billion), while Zhipu's market cap is close to HK$800 bi...

Choice: none (confidence 0.56). Probabilities: none 0.71, c1 0.24, c2 0.05.

### Anduril

Wrote $61B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 962 input tokens, 78 output tokens.

Candidates code found:

- `c1` $5 billion → 5 billion USD · Noul 0.10 · https://techcrunch.com/2026/05/13/anduril-raises-5b-doubles-valuation-to-61b/
  **Anduril has raised a $5 billion Series H round at a $61 billion valuation**, led by returning investors Thrive Capital and Andreessen Horowitz, the ...
- `c2` $61 billion → 61 billion USD · Noul 0.94 · https://techcrunch.com/2026/05/13/anduril-raises-5b-doubles-valuation-to-61b/
  **Anduril has raised a $5 billion Series H round at a $61 billion valuation**, led by returning investors Thrive Capital and Andreessen Horowitz, the ...

Choice: c2 (confidence 0.98). Probabilities: c2 0.99, none 0.01, c1 0.00.

### Moonshot AI

Wrote $50B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 662 input tokens, 52 output tokens.

Candidates code found:

- `c1` $50 billion → 50 billion USD · Noul 0.95 · https://www.coindesk.com/markets/2026/10/06/u-s-china-ai-race-heats-up-as-chinese-rivals-secure-billions-ahead-of-ipos
  Moonshot AI, the company behind the Kimi chatbot, has completed its final private funding round at a $50 billion valuation meanwhile.

Choice: c1 (confidence 0.98). Probabilities: c1 0.99, none 0.01.

### MiniMax

Flagged $14.3B. Choice selected c2. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1027 input tokens, 78 output tokens.

Candidates code found:

- `c1` $111.9 billion → 111.9 billion USD · Noul 0.74 · https://finance.biggo.com/news/e8dd9073-7740-481f-87bd-40d7b2321168
  As of the latest data, **MiniMax's market cap stands at HK$111.9 billion (approximately $14.3 billion), while Zhipu's market cap is close to HK$800 bi...
- `c2` $14.3 billion → 14.3 billion USD · Noul 0.80 · https://finance.biggo.com/news/e8dd9073-7740-481f-87bd-40d7b2321168
  As of the latest data, **MiniMax's market cap stands at HK$111.9 billion (approximately $14.3 billion), while Zhipu's market cap is close to HK$800 bi...

Choice: c2 (confidence 0.50). Probabilities: c2 0.67, none 0.28, c1 0.05.

