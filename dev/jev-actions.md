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

Ran 2026-12-17T15:22:36.902Z.

Cited passages: 7.

### Anthropic

Flagged $107B. Choice selected c1. The figure is the size of a round next to a higher valuation. A second source checks it before it is published.

Model jev-1.14.0. 998 input tokens, 78 output tokens.

Candidates code found:

- `c1` $107 billion → 107 billion USD · Noul 0.20 · https://www.coindesk.com/markets/2026/12/01/openai-struggles-to-close-usd20-billion-round-after-cutting-valuation
  Rival Anthropic ANT$121.08·Market Closed raised $107 billion in its November Nasdaq debut, but missed expectation of a $2 trillion valuation, going pu...
- `c2` $2 trillion → 2000 billion USD · Noul 0.16 · https://www.coindesk.com/markets/2026/12/01/openai-struggles-to-close-usd20-billion-round-after-cutting-valuation
  Rival Anthropic ANT$121.08·Market Closed raised $107 billion in its November Nasdaq debut, but missed expectation of a $2 trillion valuation, going pu...

Choice: c1 (confidence 0.37). Probabilities: c1 0.58, none 0.38, c2 0.04.

### OpenAI

Kept $852B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 656 input tokens, 51 output tokens.

Candidates code found:

- `c1` $20 billion → 20 billion USD · Noul 0.02 · https://www.coindesk.com/markets/2026/12/01/openai-struggles-to-close-usd20-billion-round-after-cutting-valuation
  OpenAI is struggling to close a private funding round of up to $20 billion after cutting both its fundraising target and valuation, the Financial Time...

Choice: none (confidence 0.98). Probabilities: none 0.99, c1 0.01.

### xAI

Kept $230B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 666 input tokens, 51 output tokens.

Candidates code found:

- `c1` $250 billion → 250 billion USD · Noul 0.28 · https://aibusinessweekly.net/p/xai-statistics
  ### The SpaceX Merger: The Numbers SpaceX acquired xAI in an all-stock deal announced February 2, 2026 that valued xAI at $250 billion and SpaceX at $...

Choice: none (confidence 0.26). Probabilities: none 0.63, c1 0.37.

### Databricks

Kept $190B. No cited amount named this company, so Jev was not asked.

### DeepSeek

Wrote $71B. Choice selected c3, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1289 input tokens, 104 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.05 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c2` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c3` $71 billion → 71 billion USD · Noul 0.34 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...

Choice: c3 (confidence 0.63). Probabilities: c3 0.72, none 0.28, c1 0.00, c2 0.00.

### Z.ai (Zhipu)

Wrote $67B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1293 input tokens, 104 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.78 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c2` $15 billion → 15 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c3` $71 billion → 71 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...

Choice: c1 (confidence 0.67). Probabilities: c1 0.75, none 0.25, c2 0.00, c3 0.00.

### Anduril

Flagged $60B. Choice selected c2. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 944 input tokens, 78 output tokens.

Candidates code found:

- `c1` $4 billion → 4 billion USD · Noul 0.05 · https://augment.market/pulse/spacex-is-filing-for-its-ipo-the-window-is-officially-open
  **Anduril is raising approximately $4 billion at a $60 billion valuation**, co-led by a16z and Thrive Capital, with Founders Fund and Lux Capital also...
- `c2` $60 billion → 60 billion USD · Noul 0.24 · https://augment.market/pulse/spacex-is-filing-for-its-ipo-the-window-is-officially-open
  **Anduril is raising approximately $4 billion at a $60 billion valuation**, co-led by a16z and Thrive Capital, with Founders Fund and Lux Capital also...

Choice: c2 (confidence 0.24). Probabilities: none 0.49, c2 0.49, c1 0.02.

### Moonshot AI

Kept $50B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1291 input tokens, 103 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.05 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c2` $15 billion → 15 billion USD · Noul 0.02 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c3` $71 billion → 71 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...

Choice: none (confidence 0.89). Probabilities: none 0.92, c1 0.03, c2 0.03, c3 0.02.

### MiniMax

Flagged $15B. Choice selected c2. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1288 input tokens, 104 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c2` $15 billion → 15 billion USD · Noul 0.52 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c3` $71 billion → 71 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...

Choice: c2 (confidence 0.60). Probabilities: c2 0.70, none 0.28, c1 0.01, c3 0.01.

