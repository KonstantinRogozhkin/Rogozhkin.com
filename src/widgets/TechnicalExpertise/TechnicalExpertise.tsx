import { FC, memo } from 'react';
import { Section } from '@/shared/ui/layouts';
import { useTheme } from '@/entities/theme';
import { useLocale } from '@/entities/locale';
import { cn } from '@/shared/lib/utils';
import { motion } from 'framer-motion';

interface ExpertiseItem {
  name: string;
  level?: string;
  years?: string;
  category?: string;
  progress?: number;
  description: string;
}

interface ExpertiseRow {
  name: string;
  progress: number;
  description: string;
}

const TechnicalExpertiseComponent: FC = () => {
  const { theme } = useTheme();
  const { t } = useLocale();
  const isDark = theme === 'dark';

  const languages = t('expertise.categories.languages.items', { returnObjects: true }) as ExpertiseItem[];
  const frameworks = t('expertise.categories.frameworks.items', { returnObjects: true }) as ExpertiseItem[];
  const practices = t('expertise.categories.practices.items', { returnObjects: true }) as ExpertiseItem[];

  const tableRows: ExpertiseRow[] = [
    {
      name: t('expertise.priority.parsing.name'),
      progress: 95,
      description: t('expertise.priority.parsing.description'),
    },
    {
      name: t('expertise.priority.browser_emulation.name'),
      progress: 95,
      description: t('expertise.priority.browser_emulation.description'),
    },
    {
      name: t('expertise.priority.mobile_emulation.name'),
      progress: 95,
      description: t('expertise.priority.mobile_emulation.description'),
    },
    {
      name: t('expertise.priority.code_quality.name'),
      progress: 95,
      description: t('expertise.priority.code_quality.description'),
    },
    {
      name: t('expertise.priority.testing.name'),
      progress: 95,
      description: t('expertise.priority.testing.description'),
    },
    ...practices.map(item => ({
      name: item.name,
      progress: item.progress ?? 95,
      description: item.description,
    })),
    ...languages.map(item => ({
      name: item.name,
      progress: item.progress ?? 92,
      description: item.description,
    })),
    ...frameworks.map(item => ({
      name: item.name,
      progress: item.progress ?? 90,
      description: item.description,
    })),
  ];

  return (
    <Section
      id="expertise"
      className={cn(
        "relative overflow-hidden",
        isDark 
          ? "before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_50%_50%,rgba(34,211,238,0.1),transparent_70%)]"
          : "before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_50%_50%,rgba(79,70,229,0.1),transparent_70%)]"
      )}
    >
      <div className="text-center mb-12 opacity-0 animate-[fadeInUp_0.4s_ease-out_forwards]">
        <h2 className={cn(
          "text-3xl md:text-4xl font-bold mb-4",
          isDark ? "text-cyan-400" : "text-indigo-600"
        )}>
          <span className="opacity-50">&lt;</span> {t('expertise.title')} <span className="opacity-50">/&gt;</span>
        </h2>
        <p className={cn(
          "text-lg max-w-3xl mx-auto",
          isDark ? "text-cyan-100/70" : "text-zinc-600"
        )}>
          {t('expertise.subtitle')}
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className={cn(
          "rounded-2xl border overflow-hidden",
          isDark
            ? "bg-[#0B1120]/90 border-cyan-500/20 shadow-[0_0_40px_rgba(34,211,238,0.06)]"
        : "bg-white/90 border-slate-200 shadow-[0_16px_50px_rgba(15,23,42,0.06)]"
        )}
      >
        <div className={cn(
          "px-6 py-4 border-b",
          isDark ? "border-cyan-500/10 bg-cyan-500/5" : "border-slate-200 bg-slate-50/70"
        )}>
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h3 className={cn(
                "text-lg font-bold",
                isDark ? "text-cyan-400" : "text-indigo-600"
              )}>
                {t('expertise.title')}
              </h3>
              <p className={cn(
                "text-sm mt-1",
                isDark ? "text-cyan-100/60" : "text-zinc-600"
              )}>
                {t('expertise.subtitle')}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                t('expertise.categories.languages.title'),
                t('expertise.categories.frameworks.title'),
                t('expertise.categories.practices.title'),
              ].map(label => (
                <span
                  key={label}
                  className={cn(
                    "px-3 py-1.5 text-xs font-medium rounded-full border",
                    isDark
                      ? "bg-cyan-500/10 text-cyan-300 border-cyan-500/20"
                      : "bg-indigo-50 text-indigo-600 border-indigo-200"
                  )}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-separate border-spacing-0">
            <thead>
              <tr className={cn(
                "text-left text-xs uppercase tracking-[0.18em]",
                isDark ? "text-cyan-100/50" : "text-zinc-500"
              )}>
                <th className="px-6 py-4 font-semibold w-[26%]">{t('expertise.columns.skill')}</th>
                <th className="px-6 py-4 font-semibold w-[24%]">{t('expertise.columns.progress')}</th>
                <th className="px-6 py-4 font-semibold">{t('expertise.columns.description')}</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row, rowIndex) => (
                <tr
                  key={`${rowIndex}-${row.name}`}
                  className={cn(
                    "align-top",
                    rowIndex !== tableRows.length - 1 && (isDark ? "border-b border-cyan-500/10" : "border-b border-slate-200"),
                    isDark ? "hover:bg-cyan-500/5" : "hover:bg-slate-50/70"
                  )}
                >
                  <td className="px-6 py-4">
                    <div className={cn(
                      "font-semibold leading-6",
                      isDark ? "text-cyan-300" : "text-indigo-700"
                    )}>
                      {row.name}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <span className={cn(
                          "text-sm font-semibold",
                          isDark ? "text-cyan-100/80" : "text-zinc-700"
                        )}>
                          {row.progress}%
                        </span>
                        <span className={cn(
                          "text-xs uppercase tracking-[0.16em]",
                          isDark ? "text-cyan-100/40" : "text-zinc-400"
                        )}>
                          level
                        </span>
                      </div>
                      <div className={cn(
                        "h-2 w-full rounded-full overflow-hidden",
                        isDark ? "bg-cyan-500/10" : "bg-slate-200"
                      )}>
                        <div
                          className={cn(
                            "h-full rounded-full",
                            isDark ? "bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500" : "bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400"
                          )}
                          style={{ width: `${row.progress}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className={cn(
                      "text-sm leading-6",
                      isDark ? "text-cyan-100/70" : "text-zinc-600"
                    )}>
                      {row.description}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </Section>
  );
};

export const TechnicalExpertise = memo(TechnicalExpertiseComponent);
