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

Ran 2026-12-06T18:46:25.275Z.

Cited passages: 8.

### Anthropic

Wrote $965B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1652 input tokens, 130 output tokens.

Candidates code found:

- `c1` $65 billion → 65 billion USD · Noul 0.22 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  - Anthropic announced a $65 billion Series H financing at a $965 billion valuation, a round led by Altimeter Capital, Dragoneer, Greenoaks and Sequoia...
- `c2` $965 billion → 965 billion USD · Noul 0.90 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  - Anthropic announced a $65 billion Series H financing at a $965 billion valuation, a round led by Altimeter Capital, Dragoneer, Greenoaks and Sequoia...
- `c3` $65B → 65 billion USD · Noul 0.03 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  OpenAI + Anthropic H1 2026 Anthropic — $65B Round xAI — $20B Series E ### Biggest AI Funding Rounds of 2026, by Round Size ($B) | xAI | $20B | **...
- `c4` $20B → 20 billion USD · Noul 0.03 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  OpenAI + Anthropic H1 2026 Anthropic — $65B Round xAI — $20B Series E ### Biggest AI Funding Rounds of 2026, by Round Size ($B) | xAI | $20B | **...

Choice: c2 (confidence 0.84). Probabilities: c2 0.87, none 0.11, c1 0.01, c3 0.01, c4 0.00.

### OpenAI

Wrote $852B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1905 input tokens, 156 output tokens.

Candidates code found:

- `c1` $122 billion → 122 billion USD · Noul 0.16 · https://www.sentisight.ai/xai-vs-openai-vs-anthropic-who-wins/
  **OpenAI closed a $122 billion round at $852 billion** and earns close to $2 billion a month from 900 million weekly users.
- `c2` $852 billion → 852 billion USD · Noul 0.90 · https://www.sentisight.ai/xai-vs-openai-vs-anthropic-who-wins/
  **OpenAI closed a $122 billion round at $852 billion** and earns close to $2 billion a month from 900 million weekly users.
- `c3` $2 billion → 2 billion USD · Noul 0.04 · https://www.sentisight.ai/xai-vs-openai-vs-anthropic-who-wins/
  **OpenAI closed a $122 billion round at $852 billion** and earns close to $2 billion a month from 900 million weekly users.
- `c4` $65B → 65 billion USD · Noul 0.03 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  OpenAI + Anthropic H1 2026 Anthropic — $65B Round xAI — $20B Series E ### Biggest AI Funding Rounds of 2026, by Round Size ($B) | xAI | $20B | **...
- `c5` $20B → 20 billion USD · Noul 0.02 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  OpenAI + Anthropic H1 2026 Anthropic — $65B Round xAI — $20B Series E ### Biggest AI Funding Rounds of 2026, by Round Size ($B) | xAI | $20B | **...

Choice: c2 (confidence 0.77). Probabilities: c2 0.81, none 0.17, c1 0.01, c4 0.01, c3 0.00, c5 0.00.

### xAI

Kept $250B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1040 input tokens, 77 output tokens.

Candidates code found:

- `c1` $65B → 65 billion USD · Noul 0.05 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  OpenAI + Anthropic H1 2026 Anthropic — $65B Round xAI — $20B Series E ### Biggest AI Funding Rounds of 2026, by Round Size ($B) | xAI | $20B | **...
- `c2` $20B → 20 billion USD · Noul 0.04 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  OpenAI + Anthropic H1 2026 Anthropic — $65B Round xAI — $20B Series E ### Biggest AI Funding Rounds of 2026, by Round Size ($B) | xAI | $20B | **...

Choice: none (confidence 0.25). Probabilities: none 0.50, c2 0.48, c1 0.02.

### Databricks

Kept $190B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 674 input tokens, 51 output tokens.

Candidates code found:

- `c1` $232 billion → 232 billion USD · Noul 0.03 · https://www.benzinga.com/markets/private-markets/26/12/63856059/databricks-could-soon-be-worth-more-than-230b-as-ai-investors-line-up-for-another-deal
  Databricks is reportedly holding discussions regarding a new funding round that could **value the data analytics company at $232 billion** before the ...

Choice: none (confidence 0.98). Probabilities: none 0.99, c1 0.01.

### Z.ai (Zhipu)

Wrote $67B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1907 input tokens, 156 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.92 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c2` $15 billion → 15 billion USD · Noul 0.05 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $71 billion → 71 billion USD · Noul 0.06 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c4` $71 billion → 71 billion USD · Noul 0.61 · https://valueaddvc.com/blog/deepseek-1-5b-raise-71b-valuation-and-the-2027-ipo-plan-explained
  At a targeted $71 billion, DeepSeek would rank alongside Zhipu AI, which trades in Hong Kong at a market cap of roughly $70-80 billion, and well ahead...
- `c5` 80 billion → 80 billion USD · Noul 0.74 · https://valueaddvc.com/blog/deepseek-1-5b-raise-71b-valuation-and-the-2027-ipo-plan-explained
  At a targeted $71 billion, DeepSeek would rank alongside Zhipu AI, which trades in Hong Kong at a market cap of roughly $70-80 billion, and well ahead...

Choice: c1 (confidence 0.81). Probabilities: c1 0.84, c5 0.12, none 0.02, c4 0.02, c2 0.00, c3 0.00.

### Anduril

Wrote $61B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 982 input tokens, 78 output tokens.

Candidates code found:

- `c1` $61 billion → 61 billion USD · Noul 0.94 · https://www.bloomberg.com/news/articles/2026-05-13/anduril-valued-at-61-billion-in-round-led-by-thrive-andreessen
  Anduril Industries Inc. **doubled its valuation to $61 billion in a fresh $5 billion funding round** led by Thrive Capital and Andreessen Horowitz, a ...
- `c2` $5 billion → 5 billion USD · Noul 0.05 · https://www.bloomberg.com/news/articles/2026-05-13/anduril-valued-at-61-billion-in-round-led-by-thrive-andreessen
  Anduril Industries Inc. **doubled its valuation to $61 billion in a fresh $5 billion funding round** led by Thrive Capital and Andreessen Horowitz, a ...

Choice: c1 (confidence 0.98). Probabilities: c1 0.99, none 0.01, c2 0.00.

### DeepSeek

Flagged $71B. Choice selected c3. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 1903 input tokens, 156 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c2` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $71 billion → 71 billion USD · Noul 0.45 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c4` $71 billion → 71 billion USD · Noul 0.20 · https://valueaddvc.com/blog/deepseek-1-5b-raise-71b-valuation-and-the-2027-ipo-plan-explained
  At a targeted $71 billion, DeepSeek would rank alongside Zhipu AI, which trades in Hong Kong at a market cap of roughly $70-80 billion, and well ahead...
- `c5` 80 billion → 80 billion USD · Noul 0.04 · https://valueaddvc.com/blog/deepseek-1-5b-raise-71b-valuation-and-the-2027-ipo-plan-explained
  At a targeted $71 billion, DeepSeek would rank alongside Zhipu AI, which trades in Hong Kong at a market cap of roughly $70-80 billion, and well ahead...

Choice: c3 (confidence 0.50). Probabilities: c3 0.58, none 0.38, c4 0.04, c1 0.00, c2 0.00, c5 0.00.

### Moonshot AI

Wrote $50B. Choice selected c4, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1901 input tokens, 156 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.05 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c2` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $71 billion → 71 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c4` $50 billion → 50 billion USD · Noul 0.73 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  ## Moonshot AI: Hong Kong in the First Quarter of 2027 Moonshot AI was valued at nearly $50 billion (about 42.7 billion euros) in its latest funding r...
- `c5` 42.7 billion → 42.7 billion USD · Noul 0.50 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  ## Moonshot AI: Hong Kong in the First Quarter of 2027 Moonshot AI was valued at nearly $50 billion (about 42.7 billion euros) in its latest funding r...

Choice: c4 (confidence 0.94). Probabilities: c4 0.95, none 0.03, c5 0.02, c1 0.00, c2 0.00, c3 0.00.

### MiniMax

Flagged $15B. Choice selected c2. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1288 input tokens, 104 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c2` $15 billion → 15 billion USD · Noul 0.64 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $71 billion → 71 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...

Choice: c2 (confidence 0.71). Probabilities: c2 0.78, none 0.21, c1 0.01, c3 0.00.

