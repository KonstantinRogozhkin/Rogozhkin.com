import { Section } from '@/shared/ui/layouts';
import { useTheme } from '@/entities/theme';
import { useLocale } from '@/entities/locale';
import { cn } from '@/shared/lib/utils';

export const Portfolio = () => {
  const { theme } = useTheme();
  const { t } = useLocale();
  const projects = [
    {
      title: t('portfolio.projects.lab.title'),
      description: t('portfolio.projects.lab.description'),
      role: t('caseStudies.lab.role'),
      impact: t('caseStudies.lab.impact'),
      detail: t('caseStudies.lab.detail'),
      href: 'https://spy2money.com',
    },
    {
      title: t('portfolio.projects.quant.title'),
      description: t('portfolio.projects.quant.description'),
      role: t('caseStudies.quant.role'),
      impact: t('caseStudies.quant.impact'),
      detail: t('caseStudies.quant.detail'),
      href: 'https://quantchallenges.com/',
    },
    {
      title: t('portfolio.projects.hlquant.title'),
      description: t('portfolio.projects.hlquant.description'),
      role: t('caseStudies.hlquant.role'),
      impact: t('caseStudies.hlquant.impact'),
      detail: t('caseStudies.hlquant.detail'),
      href: 'https://github.com/KonstantinRogozhkin/hyperliquid-quant-defi',
      primaryLabel: t('portfolio.sourceCode'),
      secondaryHref: 'https://hl.rogozhkin.com/',
      secondaryLabel: t('portfolio.liveDesk'),
    },
    {
      title: t('portfolio.projects.aida.title'),
      description: t('portfolio.projects.aida.description'),
      role: t('caseStudies.aida.role'),
      impact: t('caseStudies.aida.impact'),
      detail: t('caseStudies.aida.detail'),
      href: 'https://youtu.be/hVCfZOopJcY',
    },
  ];

  return (
    <Section id="portfolio">
      <h2 className="font-heading text-3xl md:text-4xl">{t('portfolio.title')}</h2>
      <p className="mt-4 max-w-3xl opacity-80">{t('portfolio.description')}</p>
      <div className="grid md:grid-cols-2 gap-6 mt-10">
        {projects.map((project) => (
          <article
            key={project.href}
            className={cn(
              'rounded-2xl border p-6 flex flex-col',
              theme === 'dark' ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white',
            )}
          >
            <p className={cn('text-sm font-medium', theme === 'dark' ? 'text-cyan-300' : 'text-indigo-700')}>
              {project.role}
            </p>
            <h3 className="text-2xl font-semibold mt-3">{project.title}</h3>
            <p className="mt-4 leading-relaxed opacity-80">{project.description}</p>
            <p className="mt-5 font-medium leading-relaxed">{project.impact}</p>
            <details className="mt-6 border-t border-current/20 pt-4">
              <summary className="cursor-pointer font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
                {t('caseStudies.details')}
              </summary>
              <p className="mt-3 text-sm leading-relaxed opacity-80">{project.detail}</p>
            </details>
            <div className="mt-auto pt-6 flex flex-wrap gap-5">
              <a href={project.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                {project.primaryLabel || t('portfolio.readMore')} ↗
              </a>
              {project.secondaryHref && project.secondaryLabel && (
                <a
                  href={project.secondaryHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    'underline underline-offset-4 font-medium',
                    theme === 'dark' ? 'text-cyan-300' : 'text-indigo-700',
                  )}
                >
                  {project.secondaryLabel} ↗
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
};
