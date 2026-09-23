import { Section } from '@/shared/ui/layouts';
import { useTheme } from '@/entities/theme';
import { useLocale } from '@/entities/locale';
import { cn } from '@/shared/lib/utils';

export const TopAchievements = () => {
  const { theme } = useTheme();
  const { t } = useLocale();
  const isDark = theme === 'dark';
  const proof = [
    { metric: t('growthProof.aida.metric'), title: t('growthProof.aida.title'), description: t('growthProof.aida.description'), href: 'https://youtu.be/hVCfZOopJcY', link: t('growthProof.aida.link') },
    { metric: t('growthProof.ai.metric'), title: t('growthProof.ai.title'), description: t('growthProof.ai.description'), href: '/quantchallenges-ai-search.png', link: t('growthProof.ai.link') },
  ];

  return (
    <Section id="highlights">
      <div className="relative z-10">
        <h2 className="font-heading text-3xl md:text-4xl">{t('growthProof.title')}</h2>
        <p className="mt-4 max-w-3xl opacity-80">{t('growthProof.subtitle')}</p>
        <article className={cn('mt-10 rounded-2xl border overflow-hidden grid lg:grid-cols-2', isDark ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white')}>
          <div className="p-6 md:p-10">
            <p className={cn('font-mono text-xs uppercase tracking-wider', isDark ? 'text-cyan-300' : 'text-indigo-700')}>{t('growthProof.seo.label')}</p>
            <h3 className="text-2xl font-semibold mt-4">Quant Challenges</h3>
            <p className="mt-4 leading-relaxed opacity-80">{t('growthProof.seo.description')}</p>
            <dl className="grid grid-cols-2 gap-6 my-8">
              <div><dt className="text-sm opacity-75">{t('growthProof.seo.clickLabel')}</dt><dd className="text-4xl font-semibold mt-2">318</dd></div>
              <div><dt className="text-sm opacity-75">{t('growthProof.seo.impressionLabel')}</dt><dd className="text-4xl font-semibold mt-2">12.3K</dd></div>
            </dl>
            <p className="text-xs opacity-70">{t('growthProof.seo.period')}</p>
            <p className="mt-4 text-sm leading-relaxed">{t('growthProof.seo.goal')}</p>
            <a href="https://quantchallenges.com/" target="_blank" rel="noopener noreferrer" className="inline-block mt-6 underline underline-offset-4">{t('growthProof.seo.link')} ↗</a>
          </div>
          <figure className={cn('p-5 md:p-8 flex flex-col justify-center', isDark ? 'bg-slate-800' : 'bg-slate-100')}>
            <a href="/quantchallenges-search-insights.png" target="_blank" rel="noopener noreferrer" className="block rounded-lg overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
              <img src="/quantchallenges-search-insights.png" alt={t('growthProof.seo.imageAlt')} loading="lazy" width={1518} height={1490} className="w-full h-auto" />
            </a>
            <figcaption className="text-xs mt-4 opacity-75">{t('growthProof.seo.caption')}</figcaption>
          </figure>
        </article>
        <div className="grid md:grid-cols-2 gap-6 mt-6">
          {proof.map(item => (
            <article key={item.href} className={cn('rounded-2xl border p-6 md:p-8', isDark ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white')}>
              <p className={cn('font-mono text-sm', isDark ? 'text-cyan-300' : 'text-indigo-700')}>{item.metric}</p>
              <h3 className="text-xl font-semibold mt-3">{item.title}</h3>
              <p className="mt-3 leading-relaxed opacity-80">{item.description}</p>
              <a href={item.href} target="_blank" rel="noopener noreferrer" className="inline-block mt-5 underline underline-offset-4">{item.link} ↗</a>
            </article>
          ))}
        </div>
      </div>
    </Section>
  );
};
