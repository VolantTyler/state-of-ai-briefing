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

Ran 2026-12-05T22:50:58.027Z.

Cited passages: 9.

### Anthropic

Flagged $965B. Choice selected c2. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 976 input tokens, 78 output tokens.

Candidates code found:

- `c1` $65 billion → 65 billion USD · Noul 0.08 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  - Anthropic announced a $65 billion Series H financing at a $965 billion valuation, a round led by Altimeter Capital, Dragoneer, Greenoaks and Sequoia...
- `c2` $965 billion → 965 billion USD · Noul 0.90 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  - Anthropic announced a $65 billion Series H financing at a $965 billion valuation, a round led by Altimeter Capital, Dragoneer, Greenoaks and Sequoia...

Choice: c2 (confidence 0.85). Probabilities: c2 0.90, none 0.08, c1 0.02.

### OpenAI

Wrote $852B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 951 input tokens, 78 output tokens.

Candidates code found:

- `c1` $122 billion → 122 billion USD · Noul 0.08 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  OpenAI's ~$122 billion corporate financing round is the biggest AI funding event of 2026, **pushing its valuation to $852 billion**.
- `c2` $852 billion → 852 billion USD · Noul 0.88 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  OpenAI's ~$122 billion corporate financing round is the biggest AI funding event of 2026, **pushing its valuation to $852 billion**.

Choice: c2 (confidence 0.86). Probabilities: c2 0.91, none 0.08, c1 0.01.

### xAI

Flagged $20B. Choice selected c2. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 997 input tokens, 78 output tokens.

Candidates code found:

- `c1` $250 billion → 250 billion USD · Noul 0.18 · https://www.sentisight.ai/xai-vs-openai-vs-anthropic-who-wins/
  | xAI | $250 billion (Feb 2026, into SpaceX) | $20 billion (Series E) | \~$500 million (standalone AI) | Grok 4 series |
- `c2` $20 billion → 20 billion USD · Noul 0.09 · https://www.sentisight.ai/xai-vs-openai-vs-anthropic-who-wins/
  | xAI | $250 billion (Feb 2026, into SpaceX) | $20 billion (Series E) | \~$500 million (standalone AI) | Grok 4 series |

Choice: c2 (confidence 0.26). Probabilities: c2 0.51, none 0.30, c1 0.19.

### Databricks

Kept $190B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 651 input tokens, 51 output tokens.

Candidates code found:

- `c1` $232 billion → 232 billion USD · Noul 0.03 · https://news.sulat.com/2026/12/03/databricks-funding-round/
  Databricks is in talks for a new round at a US$232 billion valuation, not counting the money raised, Bloomberg reports, citing people familiar with th...

Choice: none (confidence 0.96). Probabilities: none 0.98, c1 0.02.

### DeepSeek

Wrote $71B. Choice selected c3, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1289 input tokens, 104 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c2` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $71 billion → 71 billion USD · Noul 0.43 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...

Choice: c3 (confidence 0.76). Probabilities: c3 0.82, none 0.18, c1 0.00, c2 0.00.

### Z.ai (Zhipu)

Wrote $67B. Choice selected c3, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1857 input tokens, 156 output tokens.

Candidates code found:

- `c1` $46.6 billion → 46.6 billion USD · Noul 0.73 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  Zhipu, which operates under the name Z.ai, and MiniMax have gone public and were most recently valued at $46.6 billion and $13 billion.
- `c2` $13 billion → 13 billion USD · Noul 0.08 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  Zhipu, which operates under the name Z.ai, and MiniMax have gone public and were most recently valued at $46.6 billion and $13 billion.
- `c3` $67 billion → 67 billion USD · Noul 0.81 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c4` $15 billion → 15 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c5` $71 billion → 71 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...

Choice: c3 (confidence 0.66). Probabilities: c3 0.72, c1 0.16, none 0.12, c2 0.00, c4 0.00, c5 0.00.

### Anduril

Wrote $61B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 982 input tokens, 78 output tokens.

Candidates code found:

- `c1` $61 billion → 61 billion USD · Noul 0.94 · https://www.bloomberg.com/news/articles/2026-05-13/anduril-valued-at-61-billion-in-round-led-by-thrive-andreessen
  Anduril Industries Inc. **doubled its valuation to $61 billion in a fresh $5 billion funding round** led by Thrive Capital and Andreessen Horowitz, a ...
- `c2` $5 billion → 5 billion USD · Noul 0.05 · https://www.bloomberg.com/news/articles/2026-05-13/anduril-valued-at-61-billion-in-round-led-by-thrive-andreessen
  Anduril Industries Inc. **doubled its valuation to $61 billion in a fresh $5 billion funding round** led by Thrive Capital and Andreessen Horowitz, a ...

Choice: c1 (confidence 0.98). Probabilities: c1 0.99, none 0.01, c2 0.00.

### Moonshot AI

Wrote $50B. Choice selected c4, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1564 input tokens, 130 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c2` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $71 billion → 71 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c4` USD 50 billion → 50 billion USD · Noul 0.95 · https://longbridge.com/en/topics/44478840
  Among peers, Moonshot AI (Kimi) also completed its pre-IPO final round in October, raising its valuation to USD 50 billion.

Choice: c4 (confidence 1.00). Probabilities: c4 1.00, none 0.00, c1 0.00, c2 0.00, c3 0.00.

### MiniMax

Flagged $15B. Choice selected c4. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1852 input tokens, 156 output tokens.

Candidates code found:

- `c1` $46.6 billion → 46.6 billion USD · Noul 0.07 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  Zhipu, which operates under the name Z.ai, and MiniMax have gone public and were most recently valued at $46.6 billion and $13 billion.
- `c2` $13 billion → 13 billion USD · Noul 0.78 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  Zhipu, which operates under the name Z.ai, and MiniMax have gone public and were most recently valued at $46.6 billion and $13 billion.
- `c3` $67 billion → 67 billion USD · Noul 0.26 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c4` $15 billion → 15 billion USD · Noul 0.79 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c5` $71 billion → 71 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...

Choice: c4 (confidence 0.64). Probabilities: c4 0.70, c2 0.19, none 0.10, c1 0.01, c3 0.00, c5 0.00.

