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

Ran 2026-12-05T02:40:32.589Z.

Cited passages: 9.

### Anthropic

Flagged $1500B. Choice selected c2. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 948 input tokens, 78 output tokens.

Candidates code found:

- `c1` $107 billion → 107 billion USD · Noul 0.15 · https://cryptobriefing.com/anthropic-ipo-reshapes-ai-race-openai-google/
  Anthropic's record IPO raised about $107 billion at a **roughly $1.5 trillion valuation**, raising the stakes for OpenAI and Google in AI.
- `c2` $1.5 trillion → 1500 billion USD · Noul 0.68 · https://cryptobriefing.com/anthropic-ipo-reshapes-ai-race-openai-google/
  Anthropic's record IPO raised about $107 billion at a **roughly $1.5 trillion valuation**, raising the stakes for OpenAI and Google in AI.

Choice: c2 (confidence 0.49). Probabilities: c2 0.66, none 0.31, c1 0.03.

### OpenAI

Kept $852B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1494 input tokens, 129 output tokens.

Candidates code found:

- `c1` $107 billion → 107 billion USD · Noul 0.02 · https://cryptobriefing.com/anthropic-ipo-reshapes-ai-race-openai-google/
  Anthropic's record IPO raised about $107 billion at a **roughly $1.5 trillion valuation**, raising the stakes for OpenAI and Google in AI.
- `c2` $1.5 trillion → 1500 billion USD · Noul 0.03 · https://cryptobriefing.com/anthropic-ipo-reshapes-ai-race-openai-google/
  Anthropic's record IPO raised about $107 billion at a **roughly $1.5 trillion valuation**, raising the stakes for OpenAI and Google in AI.
- `c3` $20 billion → 20 billion USD · Noul 0.08 · https://www.archynewsy.com/anthropic-ipo-rewrites-ai-valuation-benchmark-openai-struggles/
  - OpenAI cut its fundraising target to $20 billion at a $1.25 trillion valuation after weak demand.
- `c4` $1.25 trillion → 1250 billion USD · Noul 0.22 · https://www.archynewsy.com/anthropic-ipo-rewrites-ai-valuation-benchmark-openai-struggles/
  - OpenAI cut its fundraising target to $20 billion at a $1.25 trillion valuation after weak demand.

Choice: none (confidence 0.50). Probabilities: none 0.60, c4 0.38, c3 0.02, c1 0.00, c2 0.00.

### xAI

Kept $250B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1006 input tokens, 77 output tokens.

Candidates code found:

- `c1` $2 billion → 2 billion USD · Noul 0.04 · https://www.bearbull.io/blog/Deep-Dive/AI-IPO-Race-2026
  ## xAI / SpaceX - The Musk gambit xAI's ~$500 million in 2025 revenue (projected to reach >$2 billion in 2026) cannot sustain a $250 billion valuatio...
- `c2` $250 billion → 250 billion USD · Noul 0.26 · https://www.bearbull.io/blog/Deep-Dive/AI-IPO-Race-2026
  ## xAI / SpaceX - The Musk gambit xAI's ~$500 million in 2025 revenue (projected to reach >$2 billion in 2026) cannot sustain a $250 billion valuatio...

Choice: none (confidence 0.55). Probabilities: none 0.70, c2 0.24, c1 0.06.

### Databricks

Kept $190B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 989 input tokens, 77 output tokens.

Candidates code found:

- `c1` $232 Billion → 232 billion USD · Noul 0.02 · https://www.bloomberg.com/news/articles/2026-12-02/databricks-in-talks-for-232-billion-value-with-new-funding
  # Databricks in Talks for $232 Billion Value With New Funding Databricks Inc. is in talks for a fresh round of funding at a $232 billion valuation, no...
- `c2` $232 billion → 232 billion USD · Noul 0.02 · https://www.bloomberg.com/news/articles/2026-12-02/databricks-in-talks-for-232-billion-value-with-new-funding
  # Databricks in Talks for $232 Billion Value With New Funding Databricks Inc. is in talks for a fresh round of funding at a $232 billion valuation, no...

Choice: none (confidence 1.00). Probabilities: none 1.00, c1 0.00, c2 0.00.

### DeepSeek

Wrote $71B. Choice selected c3, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1903 input tokens, 156 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c2` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $71 billion → 71 billion USD · Noul 0.47 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c4` $71 billion → 71 billion USD · Noul 0.17 · https://valueaddvc.com/blog/deepseek-1-5b-raise-71b-valuation-and-the-2027-ipo-plan-explained
  At a targeted $71 billion, DeepSeek would rank alongside Zhipu AI, which trades in Hong Kong at a market cap of roughly $70-80 billion, and well ahead...
- `c5` 80 billion → 80 billion USD · Noul 0.03 · https://valueaddvc.com/blog/deepseek-1-5b-raise-71b-valuation-and-the-2027-ipo-plan-explained
  At a targeted $71 billion, DeepSeek would rank alongside Zhipu AI, which trades in Hong Kong at a market cap of roughly $70-80 billion, and well ahead...

Choice: c3 (confidence 0.47). Probabilities: c3 0.56, none 0.40, c4 0.04, c1 0.00, c2 0.00, c5 0.00.

### Z.ai (Zhipu)

Flagged $67B. Choice selected c1. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 1907 input tokens, 156 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.91 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c2` $15 billion → 15 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $71 billion → 71 billion USD · Noul 0.05 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c4` $71 billion → 71 billion USD · Noul 0.63 · https://valueaddvc.com/blog/deepseek-1-5b-raise-71b-valuation-and-the-2027-ipo-plan-explained
  At a targeted $71 billion, DeepSeek would rank alongside Zhipu AI, which trades in Hong Kong at a market cap of roughly $70-80 billion, and well ahead...
- `c5` 80 billion → 80 billion USD · Noul 0.73 · https://valueaddvc.com/blog/deepseek-1-5b-raise-71b-valuation-and-the-2027-ipo-plan-explained
  At a targeted $71 billion, DeepSeek would rank alongside Zhipu AI, which trades in Hong Kong at a market cap of roughly $70-80 billion, and well ahead...

Choice: c1 (confidence 0.78). Probabilities: c1 0.82, c5 0.13, c4 0.03, none 0.02, c2 0.00, c3 0.00.

### Anduril

Wrote $61B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 982 input tokens, 78 output tokens.

Candidates code found:

- `c1` $61 billion → 61 billion USD · Noul 0.95 · https://www.bloomberg.com/news/articles/2026-05-13/anduril-valued-at-61-billion-in-round-led-by-thrive-andreessen
  Anduril Industries Inc. **doubled its valuation to $61 billion in a fresh $5 billion funding round** led by Thrive Capital and Andreessen Horowitz, a ...
- `c2` $5 billion → 5 billion USD · Noul 0.06 · https://www.bloomberg.com/news/articles/2026-05-13/anduril-valued-at-61-billion-in-round-led-by-thrive-andreessen
  Anduril Industries Inc. **doubled its valuation to $61 billion in a fresh $5 billion funding round** led by Thrive Capital and Andreessen Horowitz, a ...

Choice: c1 (confidence 0.97). Probabilities: c1 0.98, none 0.01, c2 0.01.

### Moonshot AI

Wrote $50B. Choice selected c4, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1901 input tokens, 156 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.06 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c2` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $71 billion → 71 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c4` $50 billion → 50 billion USD · Noul 0.75 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  ## Moonshot AI: Hong Kong in the First Quarter of 2027 Moonshot AI was valued at nearly $50 billion (about 42.7 billion euros) in its latest funding r...
- `c5` 42.7 billion → 42.7 billion USD · Noul 0.51 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  ## Moonshot AI: Hong Kong in the First Quarter of 2027 Moonshot AI was valued at nearly $50 billion (about 42.7 billion euros) in its latest funding r...

Choice: c4 (confidence 0.95). Probabilities: c4 0.96, none 0.02, c5 0.02, c1 0.00, c2 0.00, c3 0.00.

### MiniMax

Flagged $15B. Choice selected c2. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1288 input tokens, 104 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c2` $15 billion → 15 billion USD · Noul 0.65 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $71 billion → 71 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...

Choice: c2 (confidence 0.75). Probabilities: c2 0.81, none 0.18, c3 0.01, c1 0.00.

