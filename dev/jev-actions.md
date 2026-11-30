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

Ran 2026-11-30T02:23:26.212Z.

Cited passages: 10.

### Anthropic

Flagged $183B. Choice selected c5. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1881 input tokens, 156 output tokens.

Candidates code found:

- `c1` $90B → 90 billion USD · Noul 0.03 · https://valueaddvc.com/blog/the-ai-lab-funding-wars-whos-raised-the-most-and-where-the-money-is-going
  Roughly $90B has flowed into frontier AI labs since 2024 — **OpenAI raised a record $40B in 2025 at a $300B valuation**, Anthropic has pulled in over ...
- `c2` $40B → 40 billion USD · Noul 0.02 · https://valueaddvc.com/blog/the-ai-lab-funding-wars-whos-raised-the-most-and-where-the-money-is-going
  Roughly $90B has flowed into frontier AI labs since 2024 — **OpenAI raised a record $40B in 2025 at a $300B valuation**, Anthropic has pulled in over ...
- `c3` $300B → 300 billion USD · Noul 0.04 · https://valueaddvc.com/blog/the-ai-lab-funding-wars-whos-raised-the-most-and-where-the-money-is-going
  Roughly $90B has flowed into frontier AI labs since 2024 — **OpenAI raised a record $40B in 2025 at a $300B valuation**, Anthropic has pulled in over ...
- `c4` $13 billion → 13 billion USD · Noul 0.07 · https://www.crunchbase.com/?BBPage=5
  Anthropic successfully raised $13 billion in a Series F funding round, which tripled its valuation to $183 billion, underscoring strong investor inter...
- `c5` $183 billion → 183 billion USD · Noul 0.95 · https://www.crunchbase.com/?BBPage=5
  Anthropic successfully raised $13 billion in a Series F funding round, which tripled its valuation to $183 billion, underscoring strong investor inter...

Choice: c5 (confidence 0.99). Probabilities: c5 0.99, none 0.01, c1 0.00, c2 0.00, c3 0.00, c4 0.00.

### OpenAI

Flagged $300B. Choice selected c3. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1340 input tokens, 104 output tokens.

Candidates code found:

- `c1` $90B → 90 billion USD · Noul 0.11 · https://valueaddvc.com/blog/the-ai-lab-funding-wars-whos-raised-the-most-and-where-the-money-is-going
  Roughly $90B has flowed into frontier AI labs since 2024 — **OpenAI raised a record $40B in 2025 at a $300B valuation**, Anthropic has pulled in over ...
- `c2` $40B → 40 billion USD · Noul 0.17 · https://valueaddvc.com/blog/the-ai-lab-funding-wars-whos-raised-the-most-and-where-the-money-is-going
  Roughly $90B has flowed into frontier AI labs since 2024 — **OpenAI raised a record $40B in 2025 at a $300B valuation**, Anthropic has pulled in over ...
- `c3` $300B → 300 billion USD · Noul 0.85 · https://valueaddvc.com/blog/the-ai-lab-funding-wars-whos-raised-the-most-and-where-the-money-is-going
  Roughly $90B has flowed into frontier AI labs since 2024 — **OpenAI raised a record $40B in 2025 at a $300B valuation**, Anthropic has pulled in over ...

Choice: c3 (confidence 0.93). Probabilities: c3 0.95, none 0.04, c2 0.01, c1 0.00.

### xAI

Kept $250B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 662 input tokens, 51 output tokens.

Candidates code found:

- `c1` $25 billion → 25 billion USD · Noul 0.08 · https://opentools.ai/news/ai-giants-openai-anthropic-and-xai-raise-billions-the-heated-2025-funding-frenzy
  Comparatively, xAI displays aggressive growth strategies with its funding rounds totaling $25 billion, underpinned by a robust valuation of approximat...

Choice: none (confidence 0.50). Probabilities: none 0.75, c1 0.25.

### Databricks

Kept $190B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1268 input tokens, 103 output tokens.

Candidates code found:

- `c1` $4B → 4 billion USD · Noul 0.08 · https://news.crunchbase.com/venture/largest-funding-rounds-genai-defense-eoy-2025/
  Databricks, $4B, data and AI: Databricks announced in December that it is **raising over $4 billion in a Series L financing at a $134 billion valuatio...
- `c2` $4 billion → 4 billion USD · Noul 0.06 · https://news.crunchbase.com/venture/largest-funding-rounds-genai-defense-eoy-2025/
  Databricks, $4B, data and AI: Databricks announced in December that it is **raising over $4 billion in a Series L financing at a $134 billion valuatio...
- `c3` $134 billion → 134 billion USD · Noul 0.35 · https://news.crunchbase.com/venture/largest-funding-rounds-genai-defense-eoy-2025/
  Databricks, $4B, data and AI: Databricks announced in December that it is **raising over $4 billion in a Series L financing at a $134 billion valuatio...

Choice: none (confidence 0.33). Probabilities: none 0.50, c3 0.49, c1 0.01, c2 0.00.

### DeepSeek

Kept $74B. No cited amount named this company, so Jev was not asked.

### Z.ai (Zhipu)

Flagged $55.9B. Choice selected c6. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 2118 input tokens, 182 output tokens.

Candidates code found:

- `c1` 700 billion → 700 billion USD · Noul 0.38 · https://finance.biggo.com/news/CvcIfZ4BmHHDnbgyNdIl
  According to financial data compiled by 36Kr, Zhipu holds the highest valuation, exceeding CNY 700 billion (approximately $103.5 billion).
- `c2` $103.5 billion → 103.5 billion USD · Noul 0.42 · https://finance.biggo.com/news/CvcIfZ4BmHHDnbgyNdIl
  According to financial data compiled by 36Kr, Zhipu holds the highest valuation, exceeding CNY 700 billion (approximately $103.5 billion).
- `c3` 700 billion → 700 billion USD · Noul 0.37 · https://finance.biggo.com/news/CvcIfZ4BmHHDnbgyNdIl
  Zhipu commands the highest valuation exceeding CNY 700 billion (approximately $103.5 billion) but faces widening losses.
- `c4` $103.5 billion → 103.5 billion USD · Noul 0.38 · https://finance.biggo.com/news/CvcIfZ4BmHHDnbgyNdIl
  Zhipu commands the highest valuation exceeding CNY 700 billion (approximately $103.5 billion) but faces widening losses.
- `c5` $434.7 billion → 434.7 billion USD · Noul 0.69 · https://iafrica.com/chinas-moonshot-ai-raises-2-billion-at-20-billion-valuation-as-open-weight-models-drive-investor-interest/
  Zhipu AI, which trades in Hong Kong as Knowledge Atlas Technology, ended Thursday with a market cap of HK$434.7 billion, or roughly $55.9 billion, whi...
- `c6` $55.9 billion → 55.9 billion USD · Noul 0.78 · https://iafrica.com/chinas-moonshot-ai-raises-2-billion-at-20-billion-valuation-as-open-weight-models-drive-investor-interest/
  Zhipu AI, which trades in Hong Kong as Knowledge Atlas Technology, ended Thursday with a market cap of HK$434.7 billion, or roughly $55.9 billion, whi...

Choice: c6 (confidence 0.79). Probabilities: c6 0.82, none 0.06, c5 0.06, c2 0.03, c1 0.01, c3 0.01, c4 0.01.

### Anduril

Wrote $61B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 962 input tokens, 78 output tokens.

Candidates code found:

- `c1` $5 billion → 5 billion USD · Noul 0.08 · https://techcrunch.com/2026/05/13/anduril-raises-5b-doubles-valuation-to-61b/
  Anduril has raised a $5 billion Series H round at a $61 billion valuation, led by returning investors Thrive Capital and Andreessen Horowitz, the comp...
- `c2` $61 billion → 61 billion USD · Noul 0.92 · https://techcrunch.com/2026/05/13/anduril-raises-5b-doubles-valuation-to-61b/
  Anduril has raised a $5 billion Series H round at a $61 billion valuation, led by returning investors Thrive Capital and Andreessen Horowitz, the comp...

Choice: c2 (confidence 0.98). Probabilities: c2 0.99, none 0.01, c1 0.00.

### Moonshot AI

Flagged $20B. Choice selected c2. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1002 input tokens, 78 output tokens.

Candidates code found:

- `c1` $2B → 2 billion USD · Noul 0.22 · https://techcrunch.com/2026/05/07/chinas-moonshot-ai-raises-2b-at-20b-valuation-as-demand-for-open-source-ai-skyrockets/
  # China’s Moonshot AI raises $2B at $20B valuation as demand for open source AI skyrockets Moonshot AI, the Beijing-based AI lab developing the popula...
- `c2` $20B → 20 billion USD · Noul 0.82 · https://techcrunch.com/2026/05/07/chinas-moonshot-ai-raises-2b-at-20b-valuation-as-demand-for-open-source-ai-skyrockets/
  # China’s Moonshot AI raises $2B at $20B valuation as demand for open source AI skyrockets Moonshot AI, the Beijing-based AI lab developing the popula...

Choice: c2 (confidence 0.94). Probabilities: c2 0.96, none 0.03, c1 0.01.

### MiniMax

Kept $33B. No cited amount named this company, so Jev was not asked.

