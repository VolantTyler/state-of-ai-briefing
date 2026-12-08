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

Ran 2026-12-08T20:51:40.882Z.

Cited passages: 9.

### Anthropic

Wrote $965B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 976 input tokens, 78 output tokens.

Candidates code found:

- `c1` $65 billion → 65 billion USD · Noul 0.08 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  - Anthropic announced a $65 billion Series H financing at a $965 billion valuation, a round led by Altimeter Capital, Dragoneer, Greenoaks and Sequoia...
- `c2` $965 billion → 965 billion USD · Noul 0.91 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  - Anthropic announced a $65 billion Series H financing at a $965 billion valuation, a round led by Altimeter Capital, Dragoneer, Greenoaks and Sequoia...

Choice: c2 (confidence 0.88). Probabilities: c2 0.92, none 0.06, c1 0.02.

### OpenAI

Kept $852B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1012 input tokens, 77 output tokens.

Candidates code found:

- `c1` $65 billion → 65 billion USD · Noul 0.04 · https://finance.yahoo.com/markets/article/anthropic-raises-65-billion-in-latest-funding-round-making-it-more-valuable-than-openai-184115591.html
  But on Thursday, the company announced it had **raised $65 billion at a valuation of $965 billion, ahead of OpenAI's (OPAI.PVT) March valuation of $85...
- `c2` $965 billion → 965 billion USD · Noul 0.06 · https://finance.yahoo.com/markets/article/anthropic-raises-65-billion-in-latest-funding-round-making-it-more-valuable-than-openai-184115591.html
  But on Thursday, the company announced it had **raised $65 billion at a valuation of $965 billion, ahead of OpenAI's (OPAI.PVT) March valuation of $85...

Choice: none (confidence 0.85). Probabilities: none 0.90, c1 0.06, c2 0.04.

### xAI

Wrote $230B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1279 input tokens, 104 output tokens.

Candidates code found:

- `c1` $20 billion → 20 billion USD · Noul 0.21 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  **xAI closed a $20 billion Series E in January at a $230 billion valuation**, upsized from an initial $15 billion target, per [the company's announcem...
- `c2` $230 billion → 230 billion USD · Noul 0.92 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  **xAI closed a $20 billion Series E in January at a $230 billion valuation**, upsized from an initial $15 billion target, per [the company's announcem...
- `c3` $15 billion → 15 billion USD · Noul 0.05 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  **xAI closed a $20 billion Series E in January at a $230 billion valuation**, upsized from an initial $15 billion target, per [the company's announcem...

Choice: c2 (confidence 0.97). Probabilities: c2 0.98, none 0.01, c1 0.01, c3 0.00.

### Databricks

Kept $190B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 661 input tokens, 51 output tokens.

Candidates code found:

- `c1` $232 billion → 232 billion USD · Noul 0.04 · https://www.pymnts.com/news/investment-tracker/2026/databricks-new-funding-round-targets-232-billion-valuation/
  Data/artificial intelligence (AI) platform Databricks is reportedly in discussions on a new **funding round at a $232 billion valuation**.

Choice: none (confidence 0.96). Probabilities: none 0.98, c1 0.02.

### DeepSeek

Wrote $71B. Choice selected c3, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1289 input tokens, 104 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c2` $15 billion → 15 billion USD · Noul 0.02 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $71 billion → 71 billion USD · Noul 0.36 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...

Choice: c3 (confidence 0.69). Probabilities: c3 0.77, none 0.23, c1 0.00, c2 0.00.

### Z.ai (Zhipu)

Wrote $67B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1984 input tokens, 156 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.79 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c2` $15 billion → 15 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $71 billion → 71 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c4` $6.8B → 6.8 billion USD · Noul 0.40 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  | Zhipu AI / Knowledge Atlas | IPO (Jan 2026) | Sep 2026 | Change | | Market Cap | \~$6.8B | \~$93B | +1,270% | ### MiniMax: The Talkie Effect By S...
- `c5` $93B → 93 billion USD · Noul 0.39 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  | Zhipu AI / Knowledge Atlas | IPO (Jan 2026) | Sep 2026 | Change | | Market Cap | \~$6.8B | \~$93B | +1,270% | ### MiniMax: The Talkie Effect By S...

Choice: c1 (confidence 0.32). Probabilities: c1 0.43, none 0.28, c5 0.18, c4 0.11, c2 0.00, c3 0.00.

### Anduril

Wrote $61B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 930 input tokens, 78 output tokens.

Candidates code found:

- `c1` $5 billion → 5 billion USD · Noul 0.07 · https://finance.yahoo.com/news/anduril-raises-5-billion-valuation-141157547.html
  Anduril Industries raised $5 billion on Wednesday in a **funding round that doubled its valuation to $61 billion**, less than a year after the company...
- `c2` $61 billion → 61 billion USD · Noul 0.95 · https://finance.yahoo.com/news/anduril-raises-5-billion-valuation-141157547.html
  Anduril Industries raised $5 billion on Wednesday in a **funding round that doubled its valuation to $61 billion**, less than a year after the company...

Choice: c2 (confidence 0.98). Probabilities: c2 0.99, none 0.01, c1 0.00.

### Moonshot AI

Kept $50B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1603 input tokens, 129 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.05 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c2` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $71 billion → 71 billion USD · Noul 0.02 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c4` $50 Billion → 50 billion USD · Noul 0.06 · https://finance.biggo.com/news/eee8707e-bad2-4464-a5fd-ed89557ae3a9
  # Moonshot AI Launches Pre-IPO Sprint: Kimi Targets $50 Billion Valuation as State-Backed Investors Emerge Chinese AI startup Moonshot AI plans to lau...

Choice: none (confidence 0.46). Probabilities: none 0.57, c4 0.41, c1 0.02, c2 0.00, c3 0.00.

### MiniMax

Flagged $15B. Choice selected c2. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1979 input tokens, 156 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.08 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c2` $15 billion → 15 billion USD · Noul 0.67 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $71 billion → 71 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c4` $6.8B → 6.8 billion USD · Noul 0.05 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  | Zhipu AI / Knowledge Atlas | IPO (Jan 2026) | Sep 2026 | Change | | Market Cap | \~$6.8B | \~$93B | +1,270% | ### MiniMax: The Talkie Effect By S...
- `c5` $93B → 93 billion USD · Noul 0.06 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  | Zhipu AI / Knowledge Atlas | IPO (Jan 2026) | Sep 2026 | Change | | Market Cap | \~$6.8B | \~$93B | +1,270% | ### MiniMax: The Talkie Effect By S...

Choice: c2 (confidence 0.41). Probabilities: c2 0.51, none 0.41, c5 0.05, c1 0.01, c3 0.01, c4 0.01.

