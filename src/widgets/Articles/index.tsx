import { useLocale } from '@/entities/locale';
import { articlePath, articles, dateLabel, published } from '@/entities/article';
import { Section } from '@/shared/ui/layouts';

export function Articles() {
  const { t, currentLanguage: lang } = useLocale();

  return (
    <Section id='articles' className='pt-24'>
      <h2 className='font-heading text-3xl md:text-4xl'>{t('menu.articles')}</h2>
      <p className='mt-4 max-w-3xl opacity-80'>{t('articleIntro')}</p>
      <div className='mt-10 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-900'>
        {articles.map((article) => (
          <a
            key={article.slug}
            href={articlePath(article, lang)}
            className='group grid items-center gap-5 p-5 focus-visible:outline-offset-4 sm:grid-cols-[30%_1fr] sm:gap-8 sm:p-8'
          >
            <img
              src={article.image}
              alt=''
              width={article.width}
              height={article.height}
              loading='lazy'
              className='w-full rounded-xl bg-white p-2'
            />
            <div>
              <div className='flex flex-wrap gap-x-4 font-mono text-xs text-indigo-700 dark:text-cyan-300'>
                <span>BTC / {article[lang].topic}</span>
                <time dateTime={published}>{dateLabel[lang]}</time>
              </div>
              <h3 className='mt-2 text-xl font-semibold group-hover:text-indigo-700 sm:text-2xl dark:group-hover:text-cyan-300'>
                {article[lang].title} →
              </h3>
              <p className='mt-3 leading-relaxed opacity-80'>{article[lang].summary}</p>
            </div>
          </a>
        ))}
      </div>
    </Section>
  );
}
