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

Ran 2026-12-16T23:15:23.201Z.

Cited passages: 7.

### Anthropic

Flagged $965B. Choice selected c3. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 1542 input tokens, 130 output tokens.

Candidates code found:

- `c1` $65 billion → 65 billion USD · Noul 0.10 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  **Anthropic announced a $65 billion Series H financing at a $965 billion valuation**, a round led by Altimeter Capital, Dragoneer, Greenoaks and Sequo...
- `c2` $965 billion → 965 billion USD · Noul 0.96 · https://www.cnbc.com/2026/05/28/anthropic-open-ai-startup-value.html
  **Anthropic announced a $65 billion Series H financing at a $965 billion valuation**, a round led by Altimeter Capital, Dragoneer, Greenoaks and Sequo...
- `c3` $965 billion → 965 billion USD · Noul 0.97 · https://www.datacenterdynamics.com/en/news/anthropic-raises-65bn-overtakes-openai-to-965bn-valuation/
  The round values Anthropic at $965 billion post-money, above OpenAI's $852bn valuation in March.
- `c4` $852bn → 852 billion USD · Noul 0.04 · https://www.datacenterdynamics.com/en/news/anthropic-raises-65bn-overtakes-openai-to-965bn-valuation/
  The round values Anthropic at $965 billion post-money, above OpenAI's $852bn valuation in March.

Choice: c3 (confidence 0.37). Probabilities: c3 0.50, c2 0.48, none 0.02, c1 0.00, c4 0.00.

### OpenAI

Wrote $852B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 935 input tokens, 78 output tokens.

Candidates code found:

- `c1` $965 billion → 965 billion USD · Noul 0.05 · https://www.datacenterdynamics.com/en/news/anthropic-raises-65bn-overtakes-openai-to-965bn-valuation/
  The round values Anthropic at $965 billion post-money, above OpenAI's $852bn valuation in March.
- `c2` $852bn → 852 billion USD · Noul 0.80 · https://www.datacenterdynamics.com/en/news/anthropic-raises-65bn-overtakes-openai-to-965bn-valuation/
  The round values Anthropic at $965 billion post-money, above OpenAI's $852bn valuation in March.

Choice: c2 (confidence 0.91). Probabilities: c2 0.94, none 0.06, c1 0.00.

### xAI

Wrote $230B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1279 input tokens, 104 output tokens.

Candidates code found:

- `c1` $20 billion → 20 billion USD · Noul 0.23 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  **xAI closed a $20 billion Series E in January at a $230 billion valuation**, upsized from an initial $15 billion target, per [the company's announcem...
- `c2` $230 billion → 230 billion USD · Noul 0.91 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  **xAI closed a $20 billion Series E in January at a $230 billion valuation**, upsized from an initial $15 billion target, per [the company's announcem...
- `c3` $15 billion → 15 billion USD · Noul 0.06 · https://www.siliconreport.com/biggest-ai-funding-rounds-2026-ranked-9d1bc3e0
  **xAI closed a $20 billion Series E in January at a $230 billion valuation**, upsized from an initial $15 billion target, per [the company's announcem...

Choice: c2 (confidence 0.97). Probabilities: c2 0.98, none 0.01, c1 0.01, c3 0.00.

### Databricks

Kept $190B. No cited amount named this company, so Jev was not asked.

### Anduril

Wrote $61B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 962 input tokens, 78 output tokens.

Candidates code found:

- `c1` $5 billion → 5 billion USD · Noul 0.07 · https://techcrunch.com/2026/05/13/anduril-raises-5b-doubles-valuation-to-61b/
  **Anduril has raised a $5 billion Series H round at a $61 billion valuation**, led by returning investors Thrive Capital and Andreessen Horowitz, the ...
- `c2` $61 billion → 61 billion USD · Noul 0.92 · https://techcrunch.com/2026/05/13/anduril-raises-5b-doubles-valuation-to-61b/
  **Anduril has raised a $5 billion Series H round at a $61 billion valuation**, led by returning investors Thrive Capital and Andreessen Horowitz, the ...

Choice: c2 (confidence 0.98). Probabilities: c2 0.99, none 0.01, c1 0.00.

### DeepSeek

Flagged $71B. Choice selected c3. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 1289 input tokens, 104 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.05 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c2` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c3` $71 billion → 71 billion USD · Noul 0.41 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...

Choice: c3 (confidence 0.63). Probabilities: c3 0.72, none 0.27, c1 0.01, c2 0.00.

### Moonshot AI

Kept $50B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 1291 input tokens, 103 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c2` $15 billion → 15 billion USD · Noul 0.02 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c3` $71 billion → 71 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...

Choice: none (confidence 0.92). Probabilities: none 0.94, c1 0.02, c2 0.02, c3 0.02.

### Z.ai (Zhipu)

Flagged $67B. Choice selected c3. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 1825 input tokens, 156 output tokens.

Candidates code found:

- `c1` $93 billion → 93 billion USD · Noul 0.36 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  **Zhipu AI at $93 billion and MiniMax at $33 billion** are pricing in years of exponential growth.
- `c2` $33 billion → 33 billion USD · Noul 0.05 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  **Zhipu AI at $93 billion and MiniMax at $33 billion** are pricing in years of exponential growth.
- `c3` $67 billion → 67 billion USD · Noul 0.76 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c4` $15 billion → 15 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c5` $71 billion → 71 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...

Choice: c3 (confidence 0.54). Probabilities: c3 0.62, none 0.27, c1 0.10, c5 0.01, c2 0.00, c4 0.00.

### MiniMax

Flagged $15B. Choice selected c4. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1820 input tokens, 156 output tokens.

Candidates code found:

- `c1` $93 billion → 93 billion USD · Noul 0.05 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  **Zhipu AI at $93 billion and MiniMax at $33 billion** are pricing in years of exponential growth.
- `c2` $33 billion → 33 billion USD · Noul 0.54 · https://www.ainchina.com/blog/china-ai-unicorns-great-divergence-2026/
  **Zhipu AI at $93 billion and MiniMax at $33 billion** are pricing in years of exponential growth.
- `c3` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c4` $15 billion → 15 billion USD · Noul 0.72 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c5` $71 billion → 71 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...

Choice: c4 (confidence 0.29). Probabilities: c4 0.41, c2 0.38, none 0.17, c1 0.02, c3 0.01, c5 0.01.

