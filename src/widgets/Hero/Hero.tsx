import { Section } from '@/shared/ui/Section/Section';
import { useTheme } from '@/entities/theme';
import { useLocale } from '@/entities/locale';
import { AsciiScrambleText } from '@/features/ascii-background';
import { cn } from '@/shared/lib/utils';

export const Hero = () => {
  const { theme } = useTheme();
  const { t, currentLanguage } = useLocale();
  const isDark = theme === 'dark';
  const resumeHref = currentLanguage === 'ru' ? '/resume-ru.pdf' : '/resume.pdf';

  return (
    <Section id="hero" className="relative overflow-hidden" containerClassName="relative z-10">
      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-10 lg:gap-20 items-center">
        <div
          className={cn(
            'relative rounded-3xl',
            isDark
              ? 'before:pointer-events-none before:absolute before:-inset-6 before:-z-10 before:rounded-3xl before:bg-[radial-gradient(ellipse_at_35%_45%,rgba(9,13,21,0.88)_0%,rgba(9,13,21,0.56)_58%,transparent_88%)]'
              : 'before:pointer-events-none before:absolute before:-inset-6 before:-z-10 before:rounded-3xl before:bg-[radial-gradient(ellipse_at_35%_45%,rgba(244,246,250,0.88)_0%,rgba(244,246,250,0.55)_58%,transparent_88%)]',
          )}
        >
          <p className={cn('font-mono text-sm mb-5', isDark ? 'text-cyan-300' : 'text-indigo-700')}>
            {t('hero.name')} / {t('hero.title')}
          </p>
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl leading-tight tracking-tight max-w-3xl">
            <AsciiScrambleText text={t('hero.headline')} />
          </h1>
          <p className={cn('text-lg leading-relaxed max-w-2xl mt-6', isDark ? 'text-slate-300' : 'text-slate-600')}>
            {t('hero.description.experience')}
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <a
              href="#contact"
              className={cn(
                'rounded-lg px-6 py-3 font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4',
                isDark ? 'bg-cyan-300 text-slate-950 hover:bg-cyan-200' : 'bg-indigo-600 text-white hover:bg-indigo-700',
              )}
            >
              {t('hero.buttons.contact')}
            </a>
            <a
              href={resumeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg px-6 py-3 border border-current font-medium hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              {t('hero.buttons.resume')} ↗
            </a>
          </div>
          <a href="#highlights" className={cn('inline-block mt-5 underline underline-offset-4', isDark ? 'text-cyan-300' : 'text-indigo-700')}>
            {t('hero.buttons.evidence')} ↓
          </a>
          <p className="text-sm mt-8 max-w-xl opacity-75">{t('hero.availability')}</p>
        </div>
        <figure className={cn('rounded-2xl overflow-hidden border', isDark ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white')}>
          <img
            src="/main-photo.png"
            alt={t('hero.name')}
            width={1176}
            height={1218}
            fetchPriority="high"
            className="w-full aspect-[5/4] object-cover object-[center_35%]"
          />
          <figcaption className="p-6">
            <p className="font-semibold text-lg">{t('hero.profileTitle')}</p>
            <p className="mt-2 text-sm leading-relaxed opacity-80">{t('hero.description.mission')}</p>
            <p className="mt-4 pt-4 border-t border-current/20 font-mono text-xs">{t('hero.tags')}</p>
          </figcaption>
        </figure>
      </div>
    </Section>
  );
};
