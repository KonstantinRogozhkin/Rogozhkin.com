export const articles = [
  {
    slug: 'btc-funding-hyperliquid-binance',
    image: '/articles/01_funding.png',
    width: 1691,
    height: 837,
    en: {
      topic: 'Funding',
      title: 'Positive Funding Is Not a Universal BTC Signal: Hyperliquid vs Binance',
      summary:
        'BTC funding signs differed on four of 29 days. How unusual was it for the two venues to agree again the next day?',
    },
    ru: {
      topic: 'Фандинг',
      title:
        'Фандинг BTC на Hyperliquid и Binance. Почему положительная ставка не даёт универсального сигнала',
      summary:
        'Знаки ставок разошлись в четырёх случаях из 29. Насколько необычно, что уже на следующий день они снова совпали?',
    },
  },
  {
    slug: 'hyperliquid-liquidations-btc-range',
    image: '/articles/02_liquidations.png',
    width: 1620,
    height: 866,
    en: {
      topic: 'Liquidations',
      title: 'Do Hyperliquid Liquidations Forecast Tomorrow’s BTC Range?',
      summary:
        'A comparison of liquidation pressure, open interest and today’s price range across two forecast horizons.',
    },
    ru: {
      topic: 'Ликвидации',
      title: 'Помогают ли ликвидации на Hyperliquid предсказать завтрашний диапазон цены BTC?',
      summary:
        'Что сильнее связано с диапазоном цены через один и два дня — ликвидации, изменение открытого интереса или сегодняшний диапазон?',
    },
  },
  {
    slug: 'btc-spot-cvd-positive-funding',
    image: '/articles/03_cvd.png',
    width: 1540,
    height: 827,
    en: {
      topic: 'Spot CVD',
      title: 'Negative Spot CVD Z-score and Positive Funding: When a Divergence Has No Variation',
      summary:
        'The same divergence appeared on all 29 days. Accounting for publication time changes the picture for daily moves in the CVD Z-score.',
    },
    ru: {
      topic: 'Спотовый CVD',
      title:
        'Отрицательная Z-оценка спотового CVD и положительный фандинг. Что даёт расхождение, которое не меняется?',
      summary:
        'Расхождение сохранялось все 29 дней. Проверяю, как время публикации меняет вывод о связи динамики Z-оценки с доходностью BTC.',
    },
  },
] as const;

export type Article = (typeof articles)[number];
export type Locale = 'en' | 'ru';
export const articlePath = (article: Article, lang: Locale) =>
  `${lang === 'ru' ? '/ru' : ''}/articles/${article.slug}/`;
export const published = '2026-12-30';
export const dateLabel = { en: '30 December 2026', ru: '30 декабря 2026' };
