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

Ran 2026-12-27T20:59:51.048Z.

Cited passages: 8.

### Anthropic

Kept $2076B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1735 input tokens, 129 output tokens.

Candidates code found:

- `c1` $1.25T → 1250 billion USD · Noul 0.04 · https://valueaddvc.com/ai-valuations
  # AI Company Valuations (December 2026): OpenAI $1.25T, Anthropic ~$1.11T, Databricks $190B | xAI | $250B | Acquisition by SpaceX | Feb 2, 2026 | Rep...
- `c2` $1.11T → 1110 billion USD · Noul 0.26 · https://valueaddvc.com/ai-valuations
  # AI Company Valuations (December 2026): OpenAI $1.25T, Anthropic ~$1.11T, Databricks $190B | xAI | $250B | Acquisition by SpaceX | Feb 2, 2026 | Rep...
- `c3` $190B → 190 billion USD · Noul 0.02 · https://valueaddvc.com/ai-valuations
  # AI Company Valuations (December 2026): OpenAI $1.25T, Anthropic ~$1.11T, Databricks $190B | xAI | $250B | Acquisition by SpaceX | Feb 2, 2026 | Rep...
- `c4` $250B → 250 billion USD · Noul 0.03 · https://valueaddvc.com/ai-valuations
  # AI Company Valuations (December 2026): OpenAI $1.25T, Anthropic ~$1.11T, Databricks $190B | xAI | $250B | Acquisition by SpaceX | Feb 2, 2026 | Rep...

Choice: none (confidence 0.42). Probabilities: none 0.54, c2 0.46, c1 0.00, c3 0.00, c4 0.00.

### OpenAI

Kept $852B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1995 input tokens, 155 output tokens.

Candidates code found:

- `c1` $1.25 trillion → 1250 billion USD · Noul 0.48 · https://21231177892.substack.com/p/these-companies-could-be-2027s-big
  OpenAI takes the top spot with its $1.25 trillion valuation.
- `c2` $1.25T → 1250 billion USD · Noul 0.52 · https://valueaddvc.com/ai-valuations
  # AI Company Valuations (December 2026): OpenAI $1.25T, Anthropic ~$1.11T, Databricks $190B | xAI | $250B | Acquisition by SpaceX | Feb 2, 2026 | Rep...
- `c3` $1.11T → 1110 billion USD · Noul 0.04 · https://valueaddvc.com/ai-valuations
  # AI Company Valuations (December 2026): OpenAI $1.25T, Anthropic ~$1.11T, Databricks $190B | xAI | $250B | Acquisition by SpaceX | Feb 2, 2026 | Rep...
- `c4` $190B → 190 billion USD · Noul 0.04 · https://valueaddvc.com/ai-valuations
  # AI Company Valuations (December 2026): OpenAI $1.25T, Anthropic ~$1.11T, Databricks $190B | xAI | $250B | Acquisition by SpaceX | Feb 2, 2026 | Rep...
- `c5` $250B → 250 billion USD · Noul 0.04 · https://valueaddvc.com/ai-valuations
  # AI Company Valuations (December 2026): OpenAI $1.25T, Anthropic ~$1.11T, Databricks $190B | xAI | $250B | Acquisition by SpaceX | Feb 2, 2026 | Rep...

Choice: none (confidence 0.30). Probabilities: none 0.42, c1 0.34, c2 0.24, c3 0.00, c4 0.00, c5 0.00.

### Z.ai (Zhipu)

Wrote $557.3B. Choice selected c6, so code copied the amount the regex had parsed.

Model jev-1.14.0. 2271 input tokens, 182 output tokens.

Candidates code found:

- `c1` $50B → 50 billion USD · Noul 0.09 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c2` $11B → 11 billion USD · Noul 0.66 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c3` $5B → 5 billion USD · Noul 0.05 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c4` 954 million → 1 billion USD · Noul 0.06 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c5` 2 billion → 2 billion USD · Noul 0.04 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c6` $557.3 billion → 557.3 billion USD · Noul 0.83 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...

Choice: c6 (confidence 0.73). Probabilities: c6 0.77, c2 0.17, none 0.04, c1 0.01, c4 0.01, c3 0.00, c5 0.00.

### Databricks

Flagged $190B. Choice selected c3. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 2007 input tokens, 156 output tokens.

Candidates code found:

- `c1` $1.25T → 1250 billion USD · Noul 0.04 · https://valueaddvc.com/ai-valuations
  # AI Company Valuations (December 2026): OpenAI $1.25T, Anthropic ~$1.11T, Databricks $190B | xAI | $250B | Acquisition by SpaceX | Feb 2, 2026 | Rep...
- `c2` $1.11T → 1110 billion USD · Noul 0.04 · https://valueaddvc.com/ai-valuations
  # AI Company Valuations (December 2026): OpenAI $1.25T, Anthropic ~$1.11T, Databricks $190B | xAI | $250B | Acquisition by SpaceX | Feb 2, 2026 | Rep...
- `c3` $190B → 190 billion USD · Noul 0.48 · https://valueaddvc.com/ai-valuations
  # AI Company Valuations (December 2026): OpenAI $1.25T, Anthropic ~$1.11T, Databricks $190B | xAI | $250B | Acquisition by SpaceX | Feb 2, 2026 | Rep...
- `c4` $250B → 250 billion USD · Noul 0.03 · https://valueaddvc.com/ai-valuations
  # AI Company Valuations (December 2026): OpenAI $1.25T, Anthropic ~$1.11T, Databricks $190B | xAI | $250B | Acquisition by SpaceX | Feb 2, 2026 | Rep...
- `c5` $4 billion → 4 billion USD · Noul 0.04 · https://www.akka.app/post/databricks-valuation
  # Databricks valuation and strategic funding explained **On 16 December 2026, Databricks announced it was raising $4 billion in strategic funding at a...

Choice: c3 (confidence 0.44). Probabilities: c3 0.53, none 0.27, c5 0.20, c1 0.00, c2 0.00, c4 0.00.

### xAI

Flagged $250B. Choice selected c4. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 1734 input tokens, 130 output tokens.

Candidates code found:

- `c1` $1.25T → 1250 billion USD · Noul 0.04 · https://valueaddvc.com/ai-valuations
  # AI Company Valuations (December 2026): OpenAI $1.25T, Anthropic ~$1.11T, Databricks $190B | xAI | $250B | Acquisition by SpaceX | Feb 2, 2026 | Rep...
- `c2` $1.11T → 1110 billion USD · Noul 0.04 · https://valueaddvc.com/ai-valuations
  # AI Company Valuations (December 2026): OpenAI $1.25T, Anthropic ~$1.11T, Databricks $190B | xAI | $250B | Acquisition by SpaceX | Feb 2, 2026 | Rep...
- `c3` $190B → 190 billion USD · Noul 0.03 · https://valueaddvc.com/ai-valuations
  # AI Company Valuations (December 2026): OpenAI $1.25T, Anthropic ~$1.11T, Databricks $190B | xAI | $250B | Acquisition by SpaceX | Feb 2, 2026 | Rep...
- `c4` $250B → 250 billion USD · Noul 0.50 · https://valueaddvc.com/ai-valuations
  # AI Company Valuations (December 2026): OpenAI $1.25T, Anthropic ~$1.11T, Databricks $190B | xAI | $250B | Acquisition by SpaceX | Feb 2, 2026 | Rep...

Choice: c4 (confidence 0.71). Probabilities: c4 0.77, none 0.22, c1 0.01, c2 0.00, c3 0.00.

### DeepSeek

Flagged $15B. Choice selected c6. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 2193 input tokens, 182 output tokens.

Candidates code found:

- `c1` $50B → 50 billion USD · Noul 0.17 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c2` $11B → 11 billion USD · Noul 0.05 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c3` $5B → 5 billion USD · Noul 0.04 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c4` $50 billion → 50 billion USD · Noul 0.09 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  DeepSeek, which took no outside money until 2026, raised at more than $50 billion in June and completed a second round of about RMB 100 billion ($15 b...
- `c5` 100 billion → 100 billion USD · Noul 0.07 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  DeepSeek, which took no outside money until 2026, raised at more than $50 billion in June and completed a second round of about RMB 100 billion ($15 b...
- `c6` $15 b → 15 billion USD · Noul 0.08 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  DeepSeek, which took no outside money until 2026, raised at more than $50 billion in June and completed a second round of about RMB 100 billion ($15 b...

Choice: c6 (confidence 0.63). Probabilities: c6 0.68, none 0.13, c4 0.08, c5 0.06, c1 0.05, c2 0.00, c3 0.00.

### MiniMax

Flagged $5B. Choice selected c3. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1297 input tokens, 104 output tokens.

Candidates code found:

- `c1` $50B → 50 billion USD · Noul 0.05 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c2` $11B → 11 billion USD · Noul 0.05 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c3` $5B → 5 billion USD · Noul 0.82 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...

Choice: c3 (confidence 0.89). Probabilities: c3 0.92, none 0.08, c1 0.00, c2 0.00.

### Anduril

Kept $61B. No cited amount named this company, so Jev was not asked.

### Moonshot AI

Wrote $50B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 2269 input tokens, 182 output tokens.

Candidates code found:

- `c1` $50B → 50 billion USD · Noul 0.33 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c2` $11B → 11 billion USD · Noul 0.06 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c3` $5B → 5 billion USD · Noul 0.06 · https://acquinox.capital/insights/intelligence/chinese-ai-labs-price-war-pricing-power
  Bar chart: **Moonshot about $50B and DeepSeek over $50B in reported private rounds; Zhipu about $11B and MiniMax about $5B listed market value** on 17...
- `c4` 954 million → 1 billion USD · Noul 0.03 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c5` 2 billion → 2 billion USD · Noul 0.03 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c6` $557.3 billion → 557.3 billion USD · Noul 0.05 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...

Choice: c1 (confidence 0.71). Probabilities: c1 0.75, none 0.24, c6 0.01, c2 0.00, c3 0.00, c4 0.00, c5 0.00.

