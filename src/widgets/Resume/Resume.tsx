import { FC } from 'react';
import { Section } from '@/shared/ui/Section/Section';
import { motion } from 'framer-motion';
import { useTheme } from '@/entities/theme';
import { useLocale } from '@/entities/locale';
import { cn } from '@/shared/lib/utils';

const getTimelineData = (t: (key: string) => string) => [
  {
    period: t('resume.timeline.hlquant.period'),
    company: 'Hyperliquid Quant DeFi',
    position: t('resume.timeline.hlquant.position'),
    description: t('resume.timeline.hlquant.description'),
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 17l6-6 4 4 8-8M14 7h7v7" />
    ),
  },
  {
    period: t('resume.timeline.spy2money.period'),
    company: 'Spy2Money & ResearchLAB',
    position: t('resume.timeline.spy2money.position'),
    description: t('resume.timeline.spy2money.description'),
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    ),
  },
  {
    period: t('resume.timeline.algotrading.period'),
    company: t('resume.timeline.algotrading.company'),
    position: t('resume.timeline.algotrading.position'),
    description: t('resume.timeline.algotrading.description'),
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    ),
  },
  {
    period: t('resume.timeline.neira.period'),
    company: 'NEiRA AI & Quant Challenges',
    position: t('resume.timeline.neira.position'),
    description: t('resume.timeline.neira.description'),
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
    ),
  },
  {
    period: t('resume.timeline.aisales.period'),
    company: 'AISales / AIDA (Exited 2022)',
    position: t('resume.timeline.aisales.position'),
    description: t('resume.timeline.aisales.description'),
    demoVideos: {
      label: t('resume.timeline.aisales.demoVideos.label'),
      links: ['https://youtu.be/hVCfZOopJcY', 'https://youtu.be/PE-GaVYK0GM'],
    },
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    ),
  },
  {
    period: t('resume.timeline.callprofit.period'),
    company: 'CallProfit (Exited 2017) & AviHost (Exited 2012)',
    position: t('resume.timeline.callprofit.position'),
    achievements: [
      t('resume.timeline.callprofit.achievements.website'),
      t('resume.timeline.callprofit.achievements.crm'),
      t('resume.timeline.callprofit.achievements.automation'),
      t('resume.timeline.callprofit.achievements.integration'),
      t('resume.timeline.callprofit.achievements.oktell'),
      t('resume.timeline.callprofit.achievements.reports'),
    ],
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    ),
  },
];

const getEducationData = (t: (key: string) => string) => ({
  period: t('resume.education.period'),
  institution: t('resume.education.institution'),
  degree: t('resume.education.degree'),
  specialization: t('resume.education.specialization'),
  icon: (
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14l9-5-9-5-9 5 9 5z M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z M12 14l-6.16-3.422a12.083 12.083 0 00-.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 016.824-2.998 12.078 12.078 0 00-.665-6.479L12 14z" />
  ),
});

export const Resume: FC = () => {
  const { theme } = useTheme();
  const { t, currentLanguage } = useLocale();
  const isDark = theme === 'dark';

  const timeline = getTimelineData(t);
  const education = getEducationData(t);
  const resumeHref = currentLanguage === 'ru' ? '/resume-defi-trader-ru.pdf' : '/resume-defi-trader.pdf';

  return (
    <Section id="resume" className="relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div
          className={cn(
            'absolute inset-0 opacity-5',
            isDark ? "bg-[url('/grid.svg')]" : "bg-[url('/grid-light.svg')]",
          )}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="space-y-12 relative z-10"
      >
        <div className="text-center space-y-4">
          <h2
            className={cn(
              'text-3xl md:text-4xl font-bold tracking-wider uppercase',
              isDark ? 'text-cyan-400' : 'text-indigo-600',
            )}
          >
            <span className="opacity-50">&lt;</span> {t('menu.experience')} <span className="opacity-50">/&gt;</span>
          </h2>
          <p className={cn('text-lg max-w-3xl mx-auto', isDark ? 'text-cyan-100/60' : 'text-zinc-600')}>
            {t('resume.subtitle')}
          </p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="pt-4 flex flex-wrap justify-center gap-3"
          >
            <motion.a
              href={resumeHref}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className={cn(
                'inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all duration-300',
                'relative overflow-hidden group',
                isDark
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20 hover:border-cyan-500/40'
                  : 'bg-indigo-50 text-indigo-600 border border-indigo-200 hover:bg-indigo-100 hover:border-indigo-300',
              )}
            >
              <svg
                className="w-5 h-5 transition-transform duration-300 group-hover:-translate-y-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              {t('resume.downloadButton')}
            </motion.a>
          </motion.div>
        </div>

        <div className="relative">
          <div
            className={cn(
              'absolute left-6 top-4 bottom-4 w-0.5',
              isDark
                ? 'bg-gradient-to-b from-cyan-500 via-cyan-500/50 to-purple-500/30'
                : 'bg-gradient-to-b from-indigo-600 via-indigo-400/50 to-indigo-300/30',
            )}
          />

          <div className="space-y-10">
            {timeline.map((item, index) => (
              <motion.div
                key={item.company}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.08 }}
                className="relative pl-16"
              >
                <div
                  className={cn(
                    'absolute left-4 top-4 w-4 h-4 rounded-full -translate-x-2 border-2',
                    isDark ? 'bg-cyan-500/20 border-cyan-500' : 'bg-indigo-100 border-indigo-600',
                  )}
                />

                <motion.div
                  whileHover={{ y: -4 }}
                  className={cn(
                    'group relative',
                    'before:absolute before:-inset-0.5 before:blur-sm before:opacity-50',
                    isDark
                      ? 'before:bg-gradient-to-br before:from-cyan-500/30 before:via-transparent before:to-purple-500/30'
                      : 'before:bg-gradient-to-br before:from-indigo-200/50 before:via-transparent before:to-blue-200/50',
                  )}
                >
                  <div
                    className={cn(
                      'relative p-6 rounded-lg',
                      isDark ? 'bg-[#0B1120]/90 border border-cyan-500/20' : 'bg-white/80 border border-slate-200',
                    )}
                  >
                    <div className="absolute -top-px -left-px w-8 h-8 border-t border-l rounded-tl-lg border-current opacity-30" />
                    <div className="absolute -top-px -right-px w-8 h-8 border-t border-r rounded-tr-lg border-current opacity-30" />
                    <div className="absolute -bottom-px -left-px w-8 h-8 border-b border-l rounded-bl-lg border-current opacity-30" />
                    <div className="absolute -bottom-px -right-px w-8 h-8 border-b border-r rounded-br-lg border-current opacity-30" />

                    <div className="space-y-4">
                      <div className="flex items-start gap-4">
                        <div
                          className={cn(
                            'w-12 h-12 rounded-lg flex items-center justify-center shrink-0 relative overflow-hidden',
                            isDark ? 'bg-cyan-500/10 text-cyan-400' : 'bg-indigo-100 text-indigo-600',
                          )}
                        >
                          <svg
                            className="w-6 h-6 transition-transform duration-300 group-hover:scale-110"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            {item.icon}
                          </svg>
                        </div>

                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-4 flex-wrap">
                            <h3 className={cn('text-xl font-bold', isDark ? 'text-cyan-400' : 'text-indigo-600')}>
                              {item.company}
                            </h3>
                            <span
                              className={cn(
                                'px-3 py-1 rounded text-sm font-medium',
                                isDark
                                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                                  : 'bg-indigo-50 text-indigo-600 border border-indigo-200',
                              )}
                            >
                              {item.period}
                            </span>
                          </div>
                          <div className={cn('mt-1 font-medium', isDark ? 'text-cyan-300' : 'text-indigo-500')}>
                            {item.position}
                          </div>
                          {item.description && (
                            <p className={cn('mt-2 leading-relaxed', isDark ? 'text-cyan-100/70' : 'text-zinc-600')}>
                              {item.description}
                            </p>
                          )}
                          {item.demoVideos && (
                            <div
                              className={cn(
                                'mt-3 flex flex-wrap items-center gap-2',
                                isDark ? 'text-cyan-100/70' : 'text-zinc-600',
                              )}
                            >
                              <span className="text-sm font-medium">{item.demoVideos.label}:</span>
                              {item.demoVideos.links.map((link: string, idx: number) => (
                                <a
                                  key={idx}
                                  href={link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={cn(
                                    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-300',
                                    isDark
                                      ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20'
                                      : 'bg-indigo-50 text-indigo-600 border border-indigo-200 hover:bg-indigo-100',
                                  )}
                                >
                                  Demo {idx + 1} ↗
                                </a>
                              ))}
                            </div>
                          )}
                          {item.achievements && (
                            <ul className={cn('mt-4 space-y-2', isDark ? 'text-cyan-100/70' : 'text-zinc-600')}>
                              {item.achievements.map((achievement, i) => (
                                <li key={i} className="flex items-center gap-2">
                                  <span
                                    className={cn(
                                      'w-1.5 h-1.5 rounded-full shrink-0',
                                      isDark ? 'bg-cyan-400' : 'bg-indigo-600',
                                    )}
                                  />
                                  {achievement}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            ))}

            {/* Education */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="relative pl-16"
            >
              <div
                className={cn(
                  'absolute left-4 top-4 w-4 h-4 rounded-full -translate-x-2 border-2',
                  isDark ? 'bg-cyan-500/20 border-cyan-500' : 'bg-indigo-100 border-indigo-600',
                )}
              />

              <div
                className={cn(
                  'relative p-6 rounded-lg',
                  isDark ? 'bg-[#0B1120]/90 border border-cyan-500/20' : 'bg-white/80 border border-slate-200',
                )}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      'w-12 h-12 rounded-lg flex items-center justify-center shrink-0',
                      isDark ? 'bg-cyan-500/10 text-cyan-400' : 'bg-indigo-100 text-indigo-600',
                    )}
                  >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      {education.icon}
                    </svg>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      <h3 className={cn('text-xl font-bold', isDark ? 'text-cyan-400' : 'text-indigo-600')}>
                        {education.institution}
                      </h3>
                      <span
                        className={cn(
                          'px-3 py-1 rounded text-sm font-medium',
                          isDark
                            ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                            : 'bg-indigo-50 text-indigo-600 border border-indigo-200',
                        )}
                      >
                        {education.period}
                      </span>
                    </div>
                    <div className={cn('mt-1 font-medium', isDark ? 'text-cyan-300' : 'text-indigo-500')}>
                      {education.degree}
                    </div>
                    <p className={cn('mt-2', isDark ? 'text-cyan-100/70' : 'text-zinc-600')}>
                      {education.specialization}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </Section>
  );
};
