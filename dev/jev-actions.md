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

Ran 2026-12-27T00:00:51.364Z.

Cited passages: 9.

### Anthropic

Flagged $2000B. Choice selected c1. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 1041 input tokens, 78 output tokens.

Candidates code found:

- `c1` $2 trillion → 2000 billion USD · Noul 0.86 · https://www.newsbreak.com/tradingkey-331884976/5092706085643-anthropic-market-cap-tops-2-trillion-after-ipo-what-lessons-for-openai
  TradingKey - As Anthropic (ANT)'s market capitalization topped $2 trillion post-IPO, OpenAI, which plans to go public in 2027, has gained a direct val...
- `c2` $1.11T → 1110 billion USD · Noul 0.29 · https://valueaddvc.com/ai-valuations
  | Anthropic Valuation explainer → | \~$1.11T at the IPO price (our calculation: 13,366,642,276 shares x $83) | Nasdaq IPO (ANT) priced at $83.00 a sh...

Choice: c1 (confidence 0.33). Probabilities: c1 0.55, c2 0.27, none 0.18.

### OpenAI

Flagged $1250B. Choice selected c2. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 960 input tokens, 78 output tokens.

Candidates code found:

- `c1` $2 trillion → 2000 billion USD · Noul 0.03 · https://www.newsbreak.com/tradingkey-331884976/5092706085643-anthropic-market-cap-tops-2-trillion-after-ipo-what-lessons-for-openai
  TradingKey - As Anthropic (ANT)'s market capitalization topped $2 trillion post-IPO, OpenAI, which plans to go public in 2027, has gained a direct val...
- `c2` $1.25 trillion → 1250 billion USD · Noul 0.71 · https://pitchbook.com/news/articles/anthropics-historic-ipo-is-the-ai-industrys-validation-moment
  OpenAI was reportedly valued at $1.25 trillion in a recent round.

Choice: c2 (confidence 0.80). Probabilities: c2 0.87, none 0.12, c1 0.01.

### Z.ai (Zhipu)

Wrote $557.3B. Choice selected c6, so code copied the amount the regex had parsed.

Model jev-1.14.0. 2271 input tokens, 182 output tokens.

Candidates code found:

- `c1` $50B → 50 billion USD · Noul 0.07 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c2` $11B → 11 billion USD · Noul 0.64 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c3` $5B → 5 billion USD · Noul 0.05 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c4` 954 million → 1 billion USD · Noul 0.07 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c5` 2 billion → 2 billion USD · Noul 0.04 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c6` $557.3 billion → 557.3 billion USD · Noul 0.83 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...

Choice: c6 (confidence 0.79). Probabilities: c6 0.82, c2 0.15, none 0.02, c1 0.01, c3 0.00, c4 0.00, c5 0.00.

### Databricks

Wrote $236B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 959 input tokens, 78 output tokens.

Candidates code found:

- `c1` $4 billion → 4 billion USD · Noul 0.16 · https://finance.yahoo.com/technology/ai/articles/databricks-valuation-hits-236-billion-181407433.html
  Databricks said on Wednesday it raised $4 billion in a funding round **valuing the company at $236 billion**, as the data and AI software company's an...
- `c2` $236 billion → 236 billion USD · Noul 0.91 · https://finance.yahoo.com/technology/ai/articles/databricks-valuation-hits-236-billion-181407433.html
  Databricks said on Wednesday it raised $4 billion in a funding round **valuing the company at $236 billion**, as the data and AI software company's an...

Choice: c2 (confidence 0.98). Probabilities: c2 0.99, none 0.01, c1 0.00.

### xAI

Kept $230B. No cited amount named this company, so Jev was not asked.

### MiniMax

Flagged $5B. Choice selected c3. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1297 input tokens, 104 output tokens.

Candidates code found:

- `c1` $50B → 50 billion USD · Noul 0.05 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c2` $11B → 11 billion USD · Noul 0.05 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c3` $5B → 5 billion USD · Noul 0.83 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...

Choice: c3 (confidence 0.95). Probabilities: c3 0.96, none 0.04, c1 0.00, c2 0.00.

### Anduril

Kept $61B. No cited amount named this company, so Jev was not asked.

### DeepSeek

Flagged $92B. Choice selected c5. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 1838 input tokens, 156 output tokens.

Candidates code found:

- `c1` $50B → 50 billion USD · Noul 0.11 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c2` $11B → 11 billion USD · Noul 0.04 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c3` $5B → 5 billion USD · Noul 0.03 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c4` $50 billion → 50 billion USD · Noul 0.06 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Moonshot and DeepSeek have since raised private money at about $50 billion and $92 billion respectively ahead of planned listings.
- `c5` $92 billion → 92 billion USD · Noul 0.07 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Moonshot and DeepSeek have since raised private money at about $50 billion and $92 billion respectively ahead of planned listings.

Choice: c5 (confidence 0.60). Probabilities: c5 0.67, none 0.24, c1 0.07, c4 0.02, c2 0.00, c3 0.00.

### Moonshot AI

Flagged $50B. Choice selected c4. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 2809 input tokens, 234 output tokens.

Candidates code found:

- `c1` $50B → 50 billion USD · Noul 0.27 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c2` $11B → 11 billion USD · Noul 0.07 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c3` $5B → 5 billion USD · Noul 0.05 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c4` $50 billion → 50 billion USD · Noul 0.13 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Moonshot and DeepSeek have since raised private money at about $50 billion and $92 billion respectively ahead of planned listings.
- `c5` $92 billion → 92 billion USD · Noul 0.03 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Moonshot and DeepSeek have since raised private money at about $50 billion and $92 billion respectively ahead of planned listings.
- `c6` 954 million → 1 billion USD · Noul 0.03 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c7` 2 billion → 2 billion USD · Noul 0.03 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c8` $557.3 billion → 557.3 billion USD · Noul 0.04 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...

Choice: c4 (confidence 0.47). Probabilities: c4 0.53, none 0.25, c1 0.21, c5 0.01, c2 0.00, c3 0.00, c6 0.00, c7 0.00, c8 0.00.

