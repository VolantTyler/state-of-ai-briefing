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

Ran 2026-12-13T13:52:46.648Z.

Cited passages: 9.

### Anthropic

Flagged $965B. Choice selected c2. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 1542 input tokens, 130 output tokens.

Candidates code found:

- `c1` $65 billion → 65 billion USD · Noul 0.10 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  **Anthropic announced a $65 billion Series H financing at a $965 billion valuation**, a round led by Altimeter Capital, Dragoneer, Greenoaks and Sequo...
- `c2` $965 billion → 965 billion USD · Noul 0.86 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  **Anthropic announced a $65 billion Series H financing at a $965 billion valuation**, a round led by Altimeter Capital, Dragoneer, Greenoaks and Sequo...
- `c3` $852 billion → 852 billion USD · Noul 0.03 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  Anthropic's biggest competitor OpenAI was valued at $852 billion in late March after closing a record-breaking $122 billion funding round.
- `c4` $122 billion → 122 billion USD · Noul 0.03 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  Anthropic's biggest competitor OpenAI was valued at $852 billion in late March after closing a record-breaking $122 billion funding round.

Choice: c2 (confidence 0.79). Probabilities: c2 0.83, none 0.15, c1 0.02, c3 0.00, c4 0.00.

### OpenAI

Wrote $852B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 935 input tokens, 78 output tokens.

Candidates code found:

- `c1` $852 billion → 852 billion USD · Noul 0.91 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  Anthropic's biggest competitor OpenAI was valued at $852 billion in late March after closing a record-breaking $122 billion funding round.
- `c2` $122 billion → 122 billion USD · Noul 0.04 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  Anthropic's biggest competitor OpenAI was valued at $852 billion in late March after closing a record-breaking $122 billion funding round.

Choice: c1 (confidence 0.91). Probabilities: c1 0.94, none 0.04, c2 0.02.

### xAI

Wrote $230B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1279 input tokens, 104 output tokens.

Candidates code found:

- `c1` $20 billion → 20 billion USD · Noul 0.22 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  **xAI closed a $20 billion Series E in January at a $230 billion valuation**, upsized from an initial $15 billion target, per [the company's announcem...
- `c2` $230 billion → 230 billion USD · Noul 0.93 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  **xAI closed a $20 billion Series E in January at a $230 billion valuation**, upsized from an initial $15 billion target, per [the company's announcem...
- `c3` $15 billion → 15 billion USD · Noul 0.06 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  **xAI closed a $20 billion Series E in January at a $230 billion valuation**, upsized from an initial $15 billion target, per [the company's announcem...

Choice: c2 (confidence 0.99). Probabilities: c2 0.99, none 0.01, c1 0.00, c3 0.00.

### Databricks

Kept $190B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1247 input tokens, 103 output tokens.

Candidates code found:

- `c1` $2 billion → 2 billion USD · Noul 0.02 · https://qz.com/databricks-funding-talks-232-billion-valuation-tpg-120326
  Databricks is in talks to raise between $2 billion and $3 billion in a new funding round that would value the data and AI software **company at $232 b...
- `c2` $3 billion → 3 billion USD · Noul 0.02 · https://qz.com/databricks-funding-talks-232-billion-valuation-tpg-120326
  Databricks is in talks to raise between $2 billion and $3 billion in a new funding round that would value the data and AI software **company at $232 b...
- `c3` $232 b → 232 billion USD · Noul 0.05 · https://qz.com/databricks-funding-talks-232-billion-valuation-tpg-120326
  Databricks is in talks to raise between $2 billion and $3 billion in a new funding round that would value the data and AI software **company at $232 b...

Choice: none (confidence 0.80). Probabilities: none 0.85, c3 0.15, c1 0.00, c2 0.00.

### DeepSeek

Kept $71B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 2261 input tokens, 181 output tokens.

Candidates code found:

- `c1` $203.5 billion → 203.5 billion USD · Noul 0.07 · https://panews.io/articles/01a269fc-cb1c-7517-a339-d83ac52c3efd
  ## 1 DeepSeek ≈ 10 Zhipu As of the time of writing, Zhipu's market cap is about HK$203.5 billion, equivalent to roughly $26 billion, exactly about one...
- `c2` $26 billion → 26 billion USD · Noul 0.05 · https://panews.io/articles/01a269fc-cb1c-7517-a339-d83ac52c3efd
  ## 1 DeepSeek ≈ 10 Zhipu As of the time of writing, Zhipu's market cap is about HK$203.5 billion, equivalent to roughly $26 billion, exactly about one...
- `c3` $250 billion → 250 billion USD · Noul 0.04 · https://panews.io/articles/01a269fc-cb1c-7517-a339-d83ac52c3efd
  DeepSeek reportedly plans to file for an IPO in February next year, targeting a $250 billion valuation — nearly 3x the $90 billion valuation from Octo...
- `c4` $90 billion → 90 billion USD · Noul 0.42 · https://panews.io/articles/01a269fc-cb1c-7517-a339-d83ac52c3efd
  DeepSeek reportedly plans to file for an IPO in February next year, targeting a $250 billion valuation — nearly 3x the $90 billion valuation from Octo...
- `c5` $80 billion → 80 billion USD · Noul 0.04 · https://panews.io/articles/01a269fc-cb1c-7517-a339-d83ac52c3efd
  ## 1 DeepSeek ≈ 25 MiniMax As of the time of writing, MiniMax's market cap is about HK$80 billion, equivalent to roughly $10.2 billion; its market cap...
- `c6` $10.2 billion → 10.2 billion USD · Noul 0.04 · https://panews.io/articles/01a269fc-cb1c-7517-a339-d83ac52c3efd
  ## 1 DeepSeek ≈ 25 MiniMax As of the time of writing, MiniMax's market cap is about HK$80 billion, equivalent to roughly $10.2 billion; its market cap...

Choice: none (confidence 0.40). Probabilities: none 0.49, c4 0.47, c1 0.02, c2 0.01, c3 0.01, c5 0.00, c6 0.00.

### Z.ai (Zhipu)

Flagged $26B. Choice selected c2. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1024 input tokens, 78 output tokens.

Candidates code found:

- `c1` $203.5 billion → 203.5 billion USD · Noul 0.60 · https://panews.io/articles/01a269fc-cb1c-7517-a339-d83ac52c3efd
  ## 1 DeepSeek ≈ 10 Zhipu As of the time of writing, Zhipu's market cap is about HK$203.5 billion, equivalent to roughly $26 billion, exactly about one...
- `c2` $26 billion → 26 billion USD · Noul 0.89 · https://panews.io/articles/01a269fc-cb1c-7517-a339-d83ac52c3efd
  ## 1 DeepSeek ≈ 10 Zhipu As of the time of writing, Zhipu's market cap is about HK$203.5 billion, equivalent to roughly $26 billion, exactly about one...

Choice: c2 (confidence 0.80). Probabilities: c2 0.87, none 0.08, c1 0.05.

### Anduril

Wrote $61B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 982 input tokens, 78 output tokens.

Candidates code found:

- `c1` $61 billion → 61 billion USD · Noul 0.94 · https://www.bloomberg.com/news/articles/2026-05-13/anduril-valued-at-61-billion-in-round-led-by-thrive-andreessen
  Anduril Industries Inc. **doubled its valuation to $61 billion in a fresh $5 billion funding round** led by Thrive Capital and Andreessen Horowitz, a ...
- `c2` $5 billion → 5 billion USD · Noul 0.05 · https://www.bloomberg.com/news/articles/2026-05-13/anduril-valued-at-61-billion-in-round-led-by-thrive-andreessen
  Anduril Industries Inc. **doubled its valuation to $61 billion in a fresh $5 billion funding round** led by Thrive Capital and Andreessen Horowitz, a ...

Choice: c1 (confidence 0.97). Probabilities: c1 0.98, none 0.01, c2 0.01.

### Moonshot AI

Wrote $50B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 977 input tokens, 78 output tokens.

Candidates code found:

- `c1` $50 billion → 50 billion USD · Noul 0.60 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  ## Moonshot AI: Hong Kong in the First Quarter of 2027 Moonshot AI was valued at nearly $50 billion (about 42.7 billion euros) in its latest funding r...
- `c2` 42.7 billion → 42.7 billion USD · Noul 0.48 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  ## Moonshot AI: Hong Kong in the First Quarter of 2027 Moonshot AI was valued at nearly $50 billion (about 42.7 billion euros) in its latest funding r...

Choice: c1 (confidence 0.67). Probabilities: c1 0.78, none 0.18, c2 0.04.

### MiniMax

Flagged $10.2B. Choice selected c2. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1004 input tokens, 78 output tokens.

Candidates code found:

- `c1` $80 billion → 80 billion USD · Noul 0.43 · https://panews.io/articles/01a269fc-cb1c-7517-a339-d83ac52c3efd
  ## 1 DeepSeek ≈ 25 MiniMax As of the time of writing, MiniMax's market cap is about HK$80 billion, equivalent to roughly $10.2 billion; its market cap...
- `c2` $10.2 billion → 10.2 billion USD · Noul 0.82 · https://panews.io/articles/01a269fc-cb1c-7517-a339-d83ac52c3efd
  ## 1 DeepSeek ≈ 25 MiniMax As of the time of writing, MiniMax's market cap is about HK$80 billion, equivalent to roughly $10.2 billion; its market cap...

Choice: c2 (confidence 0.58). Probabilities: c2 0.72, none 0.26, c1 0.02.

