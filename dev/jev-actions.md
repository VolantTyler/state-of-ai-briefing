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

Ran 2026-12-06T17:27:43.064Z.

Cited passages: 10.

### Anthropic

Kept $965B. No cited amount named this company, so Jev was not asked.

### OpenAI

Wrote $852B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 934 input tokens, 78 output tokens.

Candidates code found:

- `c1` $852 billion → 852 billion USD · Noul 0.80 · https://finance.yahoo.com/markets/stocks/articles/jaw-dropping-1-trillion-valuation-221545914.html
  OpenAI was valued at $852 billion during its most recent funding round in March.
- `c2` $1,250 billion → 1250 billion USD · Noul 0.18 · https://blofin.com/academy/education/antx/anthropic-vs-openai
  Bloomberg's report gives the $1,250 billion figure without saying which basis it uses (source: OpenAI, March 31, 2026, Bloomberg via Yahoo Finance).

Choice: c1 (confidence 0.73). Probabilities: c1 0.82, none 0.10, c2 0.08.

### xAI

Wrote $250B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 656 input tokens, 52 output tokens.

Candidates code found:

- `c1` $250 billion → 250 billion USD · Noul 0.33 · https://www.sentisight.ai/xai-vs-openai-vs-anthropic-who-wins/
  … **xAI, valued at $250 billion when SpaceX acquired it**, generates only about $500 million in standalone AI revenue but moves faster than any rival....

Choice: c1 (confidence 0.02). Probabilities: c1 0.51, none 0.49.

### Databricks

Kept $190B. Choice selected none, so code did not copy an amount.

Model jev-1.14.0. 674 input tokens, 51 output tokens.

Candidates code found:

- `c1` $232 billion → 232 billion USD · Noul 0.03 · https://www.benzinga.com/markets/private-markets/26/12/63856059/databricks-could-soon-be-worth-more-than-230b-as-ai-investors-line-up-for-another-deal
  Databricks is reportedly holding discussions regarding a new funding round that could **value the data analytics company at $232 billion** before the ...

Choice: none (confidence 0.98). Probabilities: none 0.99, c1 0.01.

### DeepSeek

Flagged $51.5B. Choice selected c2. The figure moved. A second source checks it before it is published.

Model jev-1.14.0. 1854 input tokens, 156 output tokens.

Candidates code found:

- `c1` $7.3B → 7.3 billion USD · Noul 0.06 · https://crossingriver.substack.com/p/who-has-the-hardest-fist-in-chinas
  The same day, DeepSeek’s first outside round reportedly hit US$7.3B, valuing the company at US$51.5B.
- `c2` $51.5B → 51.5 billion USD · Noul 0.85 · https://crossingriver.substack.com/p/who-has-the-hardest-fist-in-chinas
  The same day, DeepSeek’s first outside round reportedly hit US$7.3B, valuing the company at US$51.5B.
- `c3` $67 billion → 67 billion USD · Noul 0.06 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c4` $15 billion → 15 billion USD · Noul 0.02 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c5` $71 billion → 71 billion USD · Noul 0.56 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...

Choice: c2 (confidence 0.38). Probabilities: c2 0.48, c5 0.45, none 0.05, c1 0.01, c3 0.01, c4 0.00.

### Z.ai (Zhipu)

Wrote $67B. Choice selected c2, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1582 input tokens, 130 output tokens.

Candidates code found:

- `c1` $63 billion → 63 billion USD · Noul 0.89 · https://www.asiatechreview.com/p/moonshots-massive-ipo-means-chinese
  **Zhipu (which runs Z.ai) is trading at a market cap of just over $63 billion** with its share price up more than 7X this year to date.
- `c2` $67 billion → 67 billion USD · Noul 0.87 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $15 billion → 15 billion USD · Noul 0.05 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c4` $71 billion → 71 billion USD · Noul 0.07 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...

Choice: c2 (confidence 0.41). Probabilities: c2 0.53, c1 0.30, none 0.16, c4 0.01, c3 0.00.

### Anduril

Wrote $61B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 982 input tokens, 78 output tokens.

Candidates code found:

- `c1` $61 billion → 61 billion USD · Noul 0.93 · https://www.bloomberg.com/news/articles/2026-05-13/anduril-valued-at-61-billion-in-round-led-by-thrive-andreessen
  Anduril Industries Inc. **doubled its valuation to $61 billion in a fresh $5 billion funding round** led by Thrive Capital and Andreessen Horowitz, a ...
- `c2` $5 billion → 5 billion USD · Noul 0.05 · https://www.bloomberg.com/news/articles/2026-05-13/anduril-valued-at-61-billion-in-round-led-by-thrive-andreessen
  Anduril Industries Inc. **doubled its valuation to $61 billion in a fresh $5 billion funding round** led by Thrive Capital and Andreessen Horowitz, a ...

Choice: c1 (confidence 0.98). Probabilities: c1 0.99, none 0.01, c2 0.00.

### Moonshot AI

Wrote $50B. Choice selected c1, so code copied the amount the regex had parsed.

Model jev-1.14.0. 1901 input tokens, 156 output tokens.

Candidates code found:

- `c1` $50 billion → 50 billion USD · Noul 0.70 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  ## Moonshot AI: Hong Kong in the First Quarter of 2027 Moonshot AI was valued at nearly $50 billion (about 42.7 billion euros) in its latest funding r...
- `c2` 42.7 billion → 42.7 billion USD · Noul 0.48 · https://www.trendingtopics.eu/deepseek-moonshot-ai-ipo/
  ## Moonshot AI: Hong Kong in the First Quarter of 2027 Moonshot AI was valued at nearly $50 billion (about 42.7 billion euros) in its latest funding r...
- `c3` $67 billion → 67 billion USD · Noul 0.08 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c4` $15 billion → 15 billion USD · Noul 0.03 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c5` $71 billion → 71 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...

Choice: c1 (confidence 0.93). Probabilities: c1 0.94, none 0.05, c2 0.01, c3 0.00, c4 0.00, c5 0.00.

### MiniMax

Flagged $15B. Choice selected c2. The figure fell to half or less of the stored mark. The previous mark stays; a second source does not publish this drop.

Model jev-1.14.0. 1288 input tokens, 104 output tokens.

Candidates code found:

- `c1` $67 billion → 67 billion USD · Noul 0.04 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c2` $15 billion → 15 billion USD · Noul 0.59 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...
- `c3` $71 billion → 71 billion USD · Noul 0.02 · https://weijinresearch.substack.com/p/deepseek-zhipu-and-kimi-competing
  At present, **Zhipu's market cap is about $67 billion, MiniMax about $15 billion; DeepSeek's valuation is $71 billion, and Moonshot AI's about $50 bil...

Choice: c2 (confidence 0.71). Probabilities: c2 0.78, none 0.20, c1 0.01, c3 0.01.

