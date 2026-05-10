import { FC, memo } from 'react';
import { Section } from '@/shared/ui/layouts';
import { useTheme } from '@/entities/theme';
import { useLocale } from '@/entities/locale';
import { cn } from '@/shared/lib/utils';
import { motion } from 'framer-motion';

const TopAchievementsComponent: FC = () => {
  const { theme } = useTheme();
  const { t } = useLocale();
  const isDark = theme === 'dark';

  const items = [
    {
      badge: t('highlights.items.spy2money.badge'),
      title: t('highlights.items.spy2money.title'),
      description: t('highlights.items.spy2money.description'),
      metric: t('highlights.items.spy2money.metric'),
    },
    {
      badge: t('highlights.items.aida.badge'),
      title: t('highlights.items.aida.title'),
      description: t('highlights.items.aida.description'),
      metric: t('highlights.items.aida.metric'),
    },
    {
      badge: t('highlights.items.grafana.badge'),
      title: t('highlights.items.grafana.title'),
      description: t('highlights.items.grafana.description'),
      metric: t('highlights.items.grafana.metric'),
    },
  ];

  return (
    <Section
      id="highlights"
      className={cn(
        'relative overflow-hidden',
        isDark
          ? 'before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_50%_50%,rgba(34,211,238,0.08),transparent_70%)]'
          : 'before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_50%_50%,rgba(79,70,229,0.08),transparent_70%)]'
      )}
    >
      <div className="text-center mb-12 opacity-0 animate-[fadeInUp_0.4s_ease-out_forwards]">
        <h2 className={cn(
          'text-3xl md:text-4xl font-bold mb-4',
          isDark ? 'text-cyan-400' : 'text-indigo-600'
        )}>
          {t('highlights.title')}
        </h2>
        <p className={cn(
          'text-lg max-w-3xl mx-auto',
          isDark ? 'text-cyan-100/70' : 'text-zinc-600'
        )}>
          {t('highlights.subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {items.map((item, index) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className={cn(
              'relative overflow-hidden rounded-2xl border p-6',
              isDark
                ? 'bg-[#0B1120]/90 border-cyan-500/20 shadow-[0_0_40px_rgba(34,211,238,0.06)]'
                : 'bg-white/90 border-slate-200 shadow-[0_16px_50px_rgba(15,23,42,0.06)]'
            )}
          >
            <div className={cn(
              'absolute inset-x-0 top-0 h-1',
              index === 0
                ? isDark
                  ? 'bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500'
                  : 'bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400'
                : index === 1
                  ? isDark
                    ? 'bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-500'
                    : 'bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-400'
                  : isDark
                    ? 'bg-gradient-to-r from-fuchsia-400 via-purple-400 to-cyan-400'
                    : 'bg-gradient-to-r from-violet-500 via-purple-500 to-cyan-400'
            )} />

            <div className="flex items-center justify-between gap-3 mb-4">
              <span className={cn(
                'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]',
                isDark ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20' : 'bg-indigo-50 text-indigo-600 border border-indigo-200'
              )}>
                {item.badge}
              </span>
              <span className={cn(
                'text-xs font-medium',
                isDark ? 'text-cyan-100/40' : 'text-zinc-400'
              )}>
                {index + 1}
              </span>
            </div>

            <h3 className={cn(
              'text-xl font-bold mb-3',
              isDark ? 'text-cyan-400' : 'text-indigo-600'
            )}>
              {item.title}
            </h3>

            <p className={cn(
              'text-sm leading-6 mb-4',
              isDark ? 'text-cyan-100/70' : 'text-zinc-600'
            )}>
              {item.description}
            </p>

            <div className={cn(
              'rounded-xl px-4 py-3 text-sm font-semibold',
              isDark ? 'bg-cyan-500/5 text-cyan-100/80 border border-cyan-500/10' : 'bg-slate-50 text-zinc-700 border border-slate-200'
            )}>
              {item.metric}
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  );
};

export const TopAchievements = memo(TopAchievementsComponent);
