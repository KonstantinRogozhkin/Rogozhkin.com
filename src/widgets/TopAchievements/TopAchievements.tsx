import { Section } from '@/shared/ui/layouts';
import { useTheme } from '@/entities/theme';
import { useLocale } from '@/entities/locale';
import { cn } from '@/shared/lib/utils';

export const TopAchievements = () => {
  const { theme } = useTheme();
  const { t } = useLocale();
  const isDark = theme === 'dark';

  const benchmarks = [
    {
      rank: '#2',
      title: t('quantProof.benchmarks.quantiacs.title'),
      meta: t('quantProof.benchmarks.quantiacs.meta'),
      detail: t('quantProof.benchmarks.quantiacs.detail'),
      href: 'https://quantiacs.com/statistic/20595101',
      linkLabel: t('quantProof.benchmarks.quantiacs.link'),
    },
    {
      rank: '#8',
      title: t('quantProof.benchmarks.qrt.title'),
      meta: t('quantProof.benchmarks.qrt.meta'),
      detail: t('quantProof.benchmarks.qrt.detail'),
      href: 'https://challengedata.ens.fr/',
      linkLabel: t('quantProof.benchmarks.qrt.link'),
    },
    {
      rank: '#14',
      title: t('quantProof.benchmarks.alphanova.title'),
      meta: t('quantProof.benchmarks.alphanova.meta'),
      detail: t('quantProof.benchmarks.alphanova.detail'),
    },
    {
      rank: 'Gold',
      title: t('quantProof.benchmarks.wq.title'),
      meta: t('quantProof.benchmarks.wq.meta'),
      detail: t('quantProof.benchmarks.wq.detail'),
    },
  ];

  return (
    <Section id="highlights">
      <div className="relative z-10">
        <h2 className="font-heading text-3xl md:text-4xl">{t('quantProof.title')}</h2>
        <p className="mt-4 max-w-3xl opacity-80">{t('quantProof.subtitle')}</p>

        {/* Flagship Hyperliquid Quant DeFi Desk */}
        <article
          className={cn(
            'mt-10 rounded-2xl border overflow-hidden grid lg:grid-cols-[1.25fr_1fr]',
            isDark ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white',
          )}
        >
          <div className="p-6 md:p-10">
            <p className={cn('font-mono text-xs uppercase tracking-wider', isDark ? 'text-cyan-300' : 'text-indigo-700')}>
              {t('quantProof.hl.label')}
            </p>
            <h3 className="text-2xl md:text-3xl font-semibold mt-3">{t('quantProof.hl.title')}</h3>
            <p className="mt-4 leading-relaxed opacity-85">{t('quantProof.hl.description')}</p>

            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-5 my-8">
              <div>
                <dt className="text-xs opacity-75">{t('quantProof.hl.m1Label')}</dt>
                <dd className="text-2xl md:text-3xl font-semibold mt-1 font-mono">5.6 µs</dd>
              </div>
              <div>
                <dt className="text-xs opacity-75">{t('quantProof.hl.m2Label')}</dt>
                <dd className="text-2xl md:text-3xl font-semibold mt-1 font-mono">97.2%</dd>
              </div>
              <div>
                <dt className="text-xs opacity-75">{t('quantProof.hl.m3Label')}</dt>
                <dd className="text-2xl md:text-3xl font-semibold mt-1 font-mono">5-DEX</dd>
              </div>
              <div>
                <dt className="text-xs opacity-75">{t('quantProof.hl.m4Label')}</dt>
                <dd className="text-2xl md:text-3xl font-semibold mt-1 font-mono">540+</dd>
              </div>
            </dl>

            <p className="text-xs leading-relaxed opacity-70">{t('quantProof.hl.scope')}</p>

            <div className="flex flex-wrap gap-5 mt-6">
              <a
                href="https://github.com/KonstantinRogozhkin/hyperliquid-quant-defi"
                target="_blank"
                rel="noopener noreferrer"
                className={cn('font-medium underline underline-offset-4', isDark ? 'text-cyan-300' : 'text-indigo-700')}
              >
                {t('quantProof.hl.repoLink')} ↗
              </a>
              <a
                href="https://hl-quant.95-217-163-111.sslip.io/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium underline underline-offset-4 opacity-90 hover:opacity-100"
              >
                {t('quantProof.hl.deskLink')} ↗
              </a>
            </div>
          </div>

          <div className={cn('p-6 md:p-8 flex flex-col justify-between', isDark ? 'bg-slate-800/70' : 'bg-slate-50')}>
            <div>
              <p className={cn('font-mono text-xs uppercase tracking-wider', isDark ? 'text-cyan-300' : 'text-indigo-700')}>
                {t('quantProof.hl.sleevesTitle')}
              </p>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed">
                <li className="flex gap-2.5">
                  <span className={cn('font-mono shrink-0', isDark ? 'text-cyan-400' : 'text-indigo-600')}>01</span>
                  <span>{t('quantProof.hl.sleeve1')}</span>
                </li>
                <li className="flex gap-2.5">
                  <span className={cn('font-mono shrink-0', isDark ? 'text-cyan-400' : 'text-indigo-600')}>02</span>
                  <span>{t('quantProof.hl.sleeve2')}</span>
                </li>
                <li className="flex gap-2.5">
                  <span className={cn('font-mono shrink-0', isDark ? 'text-cyan-400' : 'text-indigo-600')}>03</span>
                  <span>{t('quantProof.hl.sleeve3')}</span>
                </li>
                <li className="flex gap-2.5">
                  <span className={cn('font-mono shrink-0', isDark ? 'text-cyan-400' : 'text-indigo-600')}>04</span>
                  <span>{t('quantProof.hl.sleeve4')}</span>
                </li>
              </ul>
            </div>
            <p className="mt-6 pt-4 border-t border-current/15 font-mono text-xs opacity-75">
              Python 3.11 · hyperliquid-python-sdk · EIP-712 · HyperEVM Chain 999 · Polars · FastAPI
            </p>
          </div>
        </article>

        {/* Public Out-of-Sample Quant Competition Benchmarks */}
        <section aria-labelledby="benchmarks-title" className="mt-8">
          <h3 id="benchmarks-title" className="text-xl font-semibold">
            {t('quantProof.benchmarksTitle')}
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-5">
            {benchmarks.map((item) => (
              <article
                key={item.title}
                className={cn(
                  'rounded-2xl border p-6 flex flex-col',
                  isDark ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white',
                )}
              >
                <p className={cn('font-mono text-3xl font-bold', isDark ? 'text-cyan-300' : 'text-indigo-600')}>
                  {item.rank}
                </p>
                <h4 className="text-lg font-semibold mt-3">{item.title}</h4>
                <p className="font-mono text-xs opacity-70 mt-1">{item.meta}</p>
                <p className="mt-3 text-sm leading-relaxed opacity-85 flex-1">{item.detail}</p>
                {item.href && item.linkLabel && (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-4 text-sm underline underline-offset-4"
                  >
                    {item.linkLabel} ↗
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* Expandable Microstructure & Execution Discipline Note */}
        <details
          className={cn(
            'mt-6 rounded-2xl border p-6 md:p-8',
            isDark ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white',
          )}
        >
          <summary className="cursor-pointer text-xl font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
            {t('quantCase.title')}
          </summary>
          <dl className="grid md:grid-cols-2 gap-6 mt-6">
            <div>
              <dt className="font-semibold">{t('quantCase.problemLabel')}</dt>
              <dd className="mt-2 leading-relaxed opacity-80">{t('quantCase.problem')}</dd>
            </div>
            <div>
              <dt className="font-semibold">{t('quantCase.actionLabel')}</dt>
              <dd className="mt-2 leading-relaxed opacity-80">{t('quantCase.action')}</dd>
            </div>
            <div>
              <dt className="font-semibold">{t('quantCase.resultLabel')}</dt>
              <dd className="mt-2 leading-relaxed opacity-80">{t('quantCase.result')}</dd>
            </div>
            <div>
              <dt className="font-semibold">{t('quantCase.nextLabel')}</dt>
              <dd className="mt-2 leading-relaxed opacity-80">{t('quantCase.next')}</dd>
            </div>
          </dl>
          <p className="mt-6 text-sm opacity-75">{t('quantCase.scope')}</p>
        </details>
      </div>
    </Section>
  );
};
