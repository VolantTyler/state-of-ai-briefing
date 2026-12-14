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

Ran 2026-12-14T01:59:56.949Z.

Cited passages: 9.

### Anthropic

Flagged $65B. Choice selected c1. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1009 input tokens, 78 output tokens.

Candidates code found:

- `c1` $65B → 65 billion USD · Noul 0.07 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  ## The Biggest AI Funding Rounds of 2026, Ranked Anthropic — $65B Round ### Biggest AI Funding Rounds of 2026, by Round Size ($B) | xAI | $20B | |...
- `c2` $20B → 20 billion USD · Noul 0.04 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  ## The Biggest AI Funding Rounds of 2026, Ranked Anthropic — $65B Round ### Biggest AI Funding Rounds of 2026, by Round Size ($B) | xAI | $20B | |...

Choice: c1 (confidence 0.33). Probabilities: c1 0.55, none 0.43, c2 0.02.

### OpenAI

Kept $852B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 949 input tokens, 77 output tokens.

Candidates code found:

- `c1` $20 billion → 20 billion USD · Noul 0.02 · https://techfundingnews.com/openai-struggles-to-close-20b-round-at-1-25t-valuation-after-anthropic-ipo/
  **OpenAI is struggling to close a round of up to $20 billion at a $1.25 trillion valuation**, the Financial Times reported.
- `c2` $1.25 trillion → 1250 billion USD · Noul 0.03 · https://techfundingnews.com/openai-struggles-to-close-20b-round-at-1-25t-valuation-after-anthropic-ipo/
  **OpenAI is struggling to close a round of up to $20 billion at a $1.25 trillion valuation**, the Financial Times reported.

Choice: none (confidence 0.83). Probabilities: none 0.89, c2 0.09, c1 0.02.

### xAI

Flagged $20B. Choice selected c2. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1008 input tokens, 78 output tokens.

Candidates code found:

- `c1` $65B → 65 billion USD · Noul 0.03 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  ## The Biggest AI Funding Rounds of 2026, Ranked Anthropic — $65B Round ### Biggest AI Funding Rounds of 2026, by Round Size ($B) | xAI | $20B | |...
- `c2` $20B → 20 billion USD · Noul 0.08 · https://valueaddvc.com/blog/biggest-ai-funding-rounds-of-2026-so-far-ranked
  ## The Biggest AI Funding Rounds of 2026, Ranked Anthropic — $65B Round ### Biggest AI Funding Rounds of 2026, by Round Size ($B) | xAI | $20B | |...

Choice: c2 (confidence 0.53). Probabilities: c2 0.69, none 0.30, c1 0.01.

### Databricks

Kept $190B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 653 input tokens, 51 output tokens.

Candidates code found:

- `c1` $232 billion → 232 billion USD · Noul 0.03 · https://news.sulat.com/2026/12/03/databricks-funding-round/
  Bloomberg reports Databricks is in **talks for a new round at a US$232 billion valuation**, not counting the money raised, citing people familiar with...

Choice: none (confidence 0.94). Probabilities: none 0.97, c1 0.03.

### DeepSeek

Wrote $71B. Choice selected c3, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1289 input tokens, 104 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.05 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c2` $15 billion → 15 billion USD · Noul 0.02 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c3` $71 billion → 71 billion USD · Noul 0.42 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...

Choice: c3 (confidence 0.67). Probabilities: c3 0.75, none 0.25, c1 0.00, c2 0.00.

### Z.ai (Zhipu)

Flagged $46.6B. Choice selected c9. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 3480 input tokens, 288 output tokens.

Candidates code found:

- `c1` $554.6 billion → 554.6 billion USD · Noul 0.88 · https://finance.biggo.com/news/eee8707e-bad2-4464-a5fd-ed89557ae3a9
  As of press time, **Zhipu AI's market cap stands at HK$554.6 billion (approximately $70.7 billion), while MiniMax's Hong Kong-listed market cap is HK$...
- `c2` $70.7 billion → 70.7 billion USD · Noul 0.92 · https://finance.biggo.com/news/eee8707e-bad2-4464-a5fd-ed89557ae3a9
  As of press time, **Zhipu AI's market cap stands at HK$554.6 billion (approximately $70.7 billion), while MiniMax's Hong Kong-listed market cap is HK$...
- `c3` $67 billion → 67 billion USD · Noul 0.90 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c4` $15 billion → 15 billion USD · Noul 0.06 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c5` $71 billion → 71 billion USD · Noul 0.13 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c6` 954 million → 1 billion USD · Noul 0.30 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c7` 2 billion → 2 billion USD · Noul 0.04 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c8` $557.3 billion → 557.3 billion USD · Noul 0.91 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c9` $46.6 billion → 46.6 billion USD · Noul 0.89 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  Zhipu, which operates under the name Z.ai, and **MiniMax have gone public and were most recently valued at $46.6 billion and $13 billion**.
- `c10` $13 billion → 13 billion USD · Noul 0.05 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  Zhipu, which operates under the name Z.ai, and **MiniMax have gone public and were most recently valued at $46.6 billion and $13 billion**.

Choice: c9 (confidence 0.40). Probabilities: c9 0.45, c8 0.30, c2 0.19, c1 0.04, none 0.01, c3 0.01, c4 0.00, c5 0.00, c6 0.00, c7 0.00, c10 0.00.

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

Kept $50B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 2260 input tokens, 181 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.05 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c2` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c3` $71 billion → 71 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c4` 954 million → 1 billion USD · Noul 0.03 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c5` 2 billion → 2 billion USD · Noul 0.03 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...
- `c6` $557.3 billion → 557.3 billion USD · Noul 0.03 · https://eu.36kr.com/en/p/3971481903306372
  Zhipu: RMB 954 million revenue, RMB 2 billion loss (first half of 2026), corresponding to a **market cap of about HK$557.3 billion**; · **Moonshot AI:...

Choice: none (confidence 0.86). Probabilities: none 0.88, c6 0.06, c1 0.02, c5 0.02, c2 0.01, c3 0.01, c4 0.00.

### MiniMax

Flagged $13B. Choice selected c7. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 2503 input tokens, 208 output tokens.

Candidates code found:

- `c1` $554.6 billion → 554.6 billion USD · Noul 0.13 · https://finance.biggo.com/news/eee8707e-bad2-4464-a5fd-ed89557ae3a9
  As of press time, **Zhipu AI's market cap stands at HK$554.6 billion (approximately $70.7 billion), while MiniMax's Hong Kong-listed market cap is HK$...
- `c2` $70.7 billion → 70.7 billion USD · Noul 0.09 · https://finance.biggo.com/news/eee8707e-bad2-4464-a5fd-ed89557ae3a9
  As of press time, **Zhipu AI's market cap stands at HK$554.6 billion (approximately $70.7 billion), while MiniMax's Hong Kong-listed market cap is HK$...
- `c3` $67 billion → 67 billion USD · Noul 0.68 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c4` $15 billion → 15 billion USD · Noul 0.87 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c5` $71 billion → 71 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market** cap is about $67 billion, MiniMax about $15 billion; **DeepSeek's valuation** is $71 billion, and Moonshot AI's about $...
- `c6` $46.6 billion → 46.6 billion USD · Noul 0.69 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  Zhipu, which operates under the name Z.ai, and **MiniMax have gone public and were most recently valued at $46.6 billion and $13 billion**.
- `c7` $13 billion → 13 billion USD · Noul 0.87 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  Zhipu, which operates under the name Z.ai, and **MiniMax have gone public and were most recently valued at $46.6 billion and $13 billion**.

Choice: c7 (confidence 0.77). Probabilities: c7 0.80, c4 0.09, c2 0.05, c1 0.03, c6 0.02, none 0.01, c3 0.00, c5 0.00.

