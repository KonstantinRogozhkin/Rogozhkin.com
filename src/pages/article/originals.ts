export const originals = {
  '01_funding': {
    before: [
      'Positive perpetual funding tells us that longs pay shorts, but it does not guarantee that the same positioning regime exists across venues.',
      'I compared completed daily BTC perpetual funding observations on Hyperliquid (main DEX, BTC) and Binance (BTC/USDT linear swap) from 1 to 29 December 2026, UTC, using CryptoQuant. All 29 Hyperliquid daily rows contained 24 hourly settlements. Both series had 29 unique, consecutive dates.',
      'Hyperliquid funding was positive on 29/29 days, while Binance funding was positive on 25/29. The venues disagreed on four days (7, 9, 11 and 21 December). In all four cases, their funding signs agreed again the following day. However, the unconditional next-day agreement rate was already 24/28 (85.7%), and even after agreement the next-day rate was 20/24 (83.3%). Four observations are not enough to establish a reversal effect.',
      'The same-day Spearman rank correlation of the two reported funding measures was only 0.198. This is a descriptive association, not a forecast.',
    ],
    after: [
      "The key methodological point: Hyperliquid's daily measure explicitly sums settled hourly rates; the generic Binance endpoint does not establish an equivalent daily settlement sum. I compare signs and ranks, not raw rate spreads, and do not convert the result into annualized carry or strategy P&L.",
      'A cross-exchange funding regime should preserve venue identity, contract type and settlement conventions. A larger independently held-out sample is needed before interpreting disagreement as a predictive signal.',
    ],
  },
  '02_liquidations': {
    before: [
      'The liquidation print is often treated as forward-looking, yet a large liquidation day may simply identify a volatility regime already visible in price. I tested this distinction with a small December BTC sample.',
      "Using CryptoQuant's Hyperliquid BTC price, open interest and liquidation series (1–29 December 2026, UTC), I measured daily percentage change in BTC-denominated open interest, liquidation pressure (100 × total long and short liquidations in USD divided by the observed OI in USD for hour 23 UTC), and long-short liquidation imbalance (long minus short liquidation USD divided by total). Daily price range is 100 × ln(high/low). The baseline uses the current day's range.",
      'For the next calendar day, all four measures were aligned on the same 27 dates. Current range had a Spearman correlation of 0.460 with next-day range. Liquidation pressure was 0.405, liquidation imbalance 0.333 and OI change just 0.043. Median next-day range was 5.66% following rising OI (14 observations) and 4.40% following falling OI (13 observations), but the continuous OI-change association was close to zero.',
    ],
    after: [
      'The result is sensitive to the early-month volatility cluster: excluding feature dates before 6 December reduced the liquidation-pressure correlation to 0.254 (23 observations) and the range baseline to 0.368. At a two-day horizon (26 observations), correlations were 0.279 for liquidation pressure and 0.162 for prior range. Removing the early cluster reduced those to 0.126 and −0.009 (22 observations).',
      'Liquidations and OI are useful diagnostics of leverage and stress. This sample does not show that liquidation pressure improves on the simple volatility baseline the next day. The weaker and horizon-sensitive evidence argues for a larger test, not an asserted predictive edge.',
      'These are retrospective correlations, with no execution or performance estimate. The OI snapshot was observed in hour 23 UTC, not necessarily exactly at the close; daily liquidation aggregation and publication may lag. A prospective study should use recorded point-in-time availability and evaluate incremental forecasting error on unseen dates.',
    ],
  },
  '03_cvd': {
    before: [
      'A popular hypothesis is that stronger spot selling coupled with positive perpetual funding identifies a crowded long regime. I asked a simple question first: does the “divergence” actually distinguish different days?',
      'In CryptoQuant’s BTC spot Taker CVD and Hyperliquid funding data, every one of the 29 completed days from 1 to 29 December 2026 UTC had a negative spot CVD Z-score and positive Hyperliquid funding. The binary divergence flag therefore had no variation. It cannot distinguish higher-risk days in this window, regardless of subsequent price performance.',
      'As an exploratory sensitivity (not a pre-specified trading rule), I compared days when the CVD Z-score improved versus weakened. On a common sample of 27 adjacent next-day observations, the median Binance BTC/USDT spot log open-to-close return (100 × ln(close/open)) was +0.96% after CVD improvement (8 dates) versus −0.52% after deterioration (19 dates). The unconditional median on the same dates was −0.21%; positive returns occurred on 4/8 versus 7/19 dates.',
    ],
    after: [
      "But CryptoQuant's daily CVD indicator is normally recomputed around 01:10 UTC the following day. The next-day open occurs before that publication, so this association is not an executable strategy. Using the second calendar day instead (a conservative publication buffer, not verified historical vintage), the corresponding medians were −0.06% (8 dates), −0.33% (18 dates), and −0.17% overall on 26 observations. Spearman correlation of CVD change with return dropped from 0.265 to −0.068. The separation is much weaker.",
      'Before interpreting a cross-market indicator as alpha, verify that it varies and that its input is available before the evaluated outcome. Here the binary divergence is constant and the exploratory directional association is timing-sensitive. More history, archived publication timestamps, and a frozen out-of-sample test are needed.',
    ],
  },
};
