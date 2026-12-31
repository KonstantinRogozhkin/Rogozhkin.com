export const articles = [
  {
    slug: 'btc-funding-hyperliquid-binance',
    chart: ['/articles/funding-calendar', 1200, 1500],
    cover: ['/articles/funding-cover', 1200, 630],
    en: {
      topic: 'Funding',
      title: 'When BTC Funding Signs Diverge on Hyperliquid and Binance',
      summary:
        'Why longs can pay shorts at a negative premium, and how often the funding signs of two venues stay opposite for a second day.',
    },
    ru: {
      topic: 'Фандинг',
      title: 'Когда знаки фандинга BTC расходятся на Hyperliquid и Binance',
      summary:
        'Почему лонги платят шортам при отрицательной премии и как часто знаки ставок на двух биржах остаются разными на второй день.',
    },
  },
  {
    slug: 'hyperliquid-liquidations-btc-range',
    chart: ['/articles/liquidations-intervals', 1200, 900],
    cover: ['/articles/liquidations-intervals', 1200, 900],
    en: {
      topic: 'Liquidations',
      title: 'Do Hyperliquid Liquidations Forecast Tomorrow’s BTC Range?',
      summary:
        'Liquidation pressure and today’s price range look about equally related to tomorrow’s range. One month of data cannot separate them.',
    },
    ru: {
      topic: 'Ликвидации',
      title: 'Помогают ли ликвидации на Hyperliquid предсказать завтрашний диапазон цены BTC?',
      summary:
        'Давление ликвидаций и сегодняшний диапазон связаны с завтрашним примерно одинаково. Месяца данных мало, чтобы отличить одно от другого.',
    },
  },
  {
    slug: 'btc-spot-cvd-positive-funding',
    chart: ['/articles/cvd-random-split', 1200, 900],
    cover: ['/articles/cvd-random-split', 1200, 900],
    en: {
      topic: 'Spot CVD',
      title: 'Negative Spot CVD Z-score and Positive Funding: When a Divergence Has No Variation',
      summary:
        'The same divergence appeared on all 29 days. Splitting the days by CVD Z-score moves instead gives a result no different from a random split.',
    },
    ru: {
      topic: 'Спотовый CVD',
      title:
        'Отрицательная Z-оценка спотового CVD и положительный фандинг. Что даёт расхождение, которое не меняется?',
      summary:
        'Расхождение сохранялось все 29 дней. Если делить дни по динамике Z-оценки CVD, результат не отличить от случайного деления.',
    },
  },
] as const;

export type Article = (typeof articles)[number];
export type Locale = 'en' | 'ru';
export const articlePath = (article: Article, lang: Locale) =>
  `${lang === 'ru' ? '/ru' : ''}/articles/${article.slug}/`;
export const articleImage = (article: Article, lang: Locale, kind: 'chart' | 'cover') => {
  const [path, width, height] = article[kind];
  return { src: `${path}${lang === 'ru' ? '-ru' : ''}.png`, width, height };
};
export const published = '2026-12-30';
export const dateLabel = { en: '30 December 2026', ru: '30 декабря 2026' };
