import { Fragment } from 'react';
import {
  Article,
  Locale,
  articleImage,
  articlePath,
  articles,
  dateLabel,
  published,
} from '../../entities/article';
import { Blocks, Inline } from './Blocks';
import { research } from './research';

const site = 'https://rogozhkin.com';
const author = 'Konstantin Rogozhkin';
const column = 'mx-auto max-w-[44rem]';
const accent = 'text-indigo-700 dark:text-cyan-300';
const link = accent + ' underline underline-offset-4 hover:decoration-2';

interface Props {
  article: Article;
  lang: Locale;
  stylesheet: string;
}

export function ArticlePage({ article, lang, stylesheet }: Props) {
  const ru = lang === 'ru';
  const other = ru ? 'en' : 'ru';
  const { title, summary, topic } = article[lang];
  const { credits, sources } = research[article.slug];
  const { body, alt, method } = research[article.slug][lang];
  const url = site + articlePath(article, lang);
  const chart = articleImage(article, lang, 'chart');
  const cover = articleImage(article, lang, 'cover');
  const chartLabel = ru ? 'Открыть график в полном размере' : 'View full-size chart';

  const figure = (
    <figure className='py-4'>
      <a
        className='block cursor-zoom-in rounded-xl bg-white p-1 sm:p-4'
        href={chart.src}
        target='_blank'
        rel='noreferrer'
      >
        <img className='w-full' {...chart} alt={alt} />
      </a>
      <figcaption className='mt-3 flex flex-wrap justify-between gap-2 text-sm'>
        <span>
          {ru ? 'Данные' : 'Source'}:{' '}
          {credits.map((name, i) => (
            <Fragment key={name}>
              {i > 0 && ', '}
              {name === 'CryptoQuant' ? (
                <a className={link} href='https://www.cryptoquant.com/'>
                  {name}
                </a>
              ) : (
                name
              )}
            </Fragment>
          ))}{' '}
          · {author}
        </span>
        <a className={link} target='_blank' rel='noreferrer' href={chart.src}>
          {chartLabel} ↗
        </a>
      </figcaption>
    </figure>
  );

  return (
    <html lang={lang}>
      <head>
        <meta charSet='utf-8' />
        <meta name='viewport' content='width=device-width, initial-scale=1' />
        <title>
          {title} — {author}
        </title>
        <meta name='description' content={summary} />
        <meta name='author' content={author} />
        <link rel='canonical' href={url} />
        {(['en', 'ru'] as const).map((l) => (
          <link key={l} rel='alternate' hrefLang={l} href={site + articlePath(article, l)} />
        ))}
        <meta property='og:type' content='article' />
        <meta property='og:title' content={title} />
        <meta property='og:description' content={summary} />
        <meta property='og:url' content={url} />
        <meta property='og:image' content={site + cover.src} />
        <meta property='og:image:alt' content={alt} />
        <meta property='article:published_time' content={published} />
        <meta name='twitter:card' content='summary_large_image' />
        <link rel='icon' href='/main-photo.png' />
        <link rel='stylesheet' href={stylesheet} />
        <link
          rel='stylesheet'
          href='https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap'
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
          const theme = JSON.parse(localStorage.getItem('theme-storage'))?.state?.theme
          document.documentElement.classList.toggle('dark', theme !== 'light')
        } catch {}`,
          }}
        />
      </head>
      <body className='bg-[#F4F6FA] font-sans text-slate-900 antialiased dark:bg-[#090D15] dark:text-slate-100'>
        <main className='mx-auto max-w-5xl px-5 pb-20 sm:px-10'>
          <nav className='flex items-center justify-between border-b border-current/20 py-6 text-sm font-medium'>
            <a className={accent} href='/#articles'>
              ← {ru ? 'Все статьи' : 'All articles'}
            </a>
            <a className={link} lang={other} hrefLang={other} href={articlePath(article, other)}>
              {ru ? 'English original' : 'На русском'}
            </a>
          </nav>
          <article>
            <header className='py-9 sm:py-14'>
              <p className={accent + ' font-mono text-sm'}>BTC / {topic}</p>
              <h1 className='mt-4 text-balance text-3xl font-bold leading-tight sm:text-5xl sm:leading-[1.12]'>
                {title}
              </h1>
              <div className='mt-6 flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-600 dark:text-slate-300'>
                <a rel='author' href='/' className='font-semibold hover:underline'>
                  {author}
                </a>
                <time dateTime={published}>{dateLabel[lang]}</time>
                {ru && <span>Перевод с английского</span>}
              </div>
            </header>
            <div className={column + ' space-y-6 text-[17px] leading-[1.75] sm:text-[19px]'}>
              <Blocks blocks={body} figure={figure} link={link} />
            </div>
            <footer
              className={
                column +
                ' mt-10 space-y-3 border-t border-current/20 pt-6 text-sm text-slate-600 dark:text-slate-300'
              }
            >
              <h2 className='font-semibold'>
                {ru ? 'Источники и ограничения' : 'Sources and limitations'}
              </h2>
              <ul className='flex flex-wrap gap-x-5 gap-y-1'>
                {sources.map(([label, path]) => (
                  <li key={path}>
                    <a className={link} href={new URL(path, 'https://docs.cryptoquant.com/').href}>
                      {label} ↗
                    </a>
                  </li>
                ))}
              </ul>
              <p>
                <Inline text={method} link={link} />
              </p>
              <p>
                {ru
                  ? 'Некоммерческое исследование носит ознакомительный характер и не содержит инвестиционных рекомендаций.'
                  : 'Exploratory, non-commercial research for information only. This article does not provide investment advice.'}
              </p>
            </footer>
          </article>
          <nav className={column + ' mt-12 space-y-4 border-t border-current/20 pt-6'}>
            <h2 className='font-semibold'>
              {ru ? 'Другие исследования BTC' : 'More BTC research'}
            </h2>
            {articles
              .filter((a) => a.slug !== article.slug)
              .map((a) => (
                <a key={a.slug} href={articlePath(a, lang)} className={link + ' block'}>
                  {a[lang].title} →
                </a>
              ))}
          </nav>
        </main>
      </body>
    </html>
  );
}
