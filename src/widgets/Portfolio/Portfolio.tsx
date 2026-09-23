import { FC, useState, memo } from 'react';
import { Section } from '@/shared/ui/layouts';
import { VideoModal } from '@/shared/ui/VideoModal';
import { useTheme } from '@/entities/theme';
import { useLocale } from '@/entities/locale';
import { cn } from '@/shared/lib/utils';
import { motion } from 'framer-motion';

interface Video {
  title: string;
  url: string;
}

interface Project {
  title: string;
  description: string;
  tags: string[];
  link: string;
  logoUrl?: string;
  metrics?: string[];
  videos?: Video[];
  featured?: boolean;
  role?: string;
  highlights?: string[];
}

const PortfolioComponent: FC = () => {
  const { theme } = useTheme();
  const { t } = useLocale();
  const isDark = theme === 'dark';
  const [selectedVideo, setSelectedVideo] = useState<{ url: string; title: string } | null>(null);

  const projects: Project[] = [
    {
      title: t('portfolio.projects.quant.title'),
      description: t('portfolio.projects.quant.description'),
      tags: ['SEO', 'Content', 'Search Console', 'Quant finance'],
      link: 'https://quantchallenges.com/'
    },
    {
      title: t('portfolio.projects.lab.title'),
      description: t('portfolio.projects.lab.description'),
      tags: ['Research', 'Automation', 'Python', 'Quantiacs'],
      link: 'https://quantiacs.com/statistic/20595101'
    },
    {
      title: t('portfolio.projects.spy2money.title'),
      description: t('portfolio.projects.spy2money.description'),
      tags: ['Trading Analytics', 'Redis', 'ClickHouse', 'Grafana', 'ETL', 'Data Engineering'],
      link: 'https://spy2money.com/platform',
      logoUrl: 'https://v4.spy2money.com/public/build/img/logo-s2m-2.png',
      featured: true,
      role: t('portfolio.projects.spy2money.role'),
      metrics: [
        t('projectDetails.sources'),
        t('projectDetails.rows'),
        t('projectDetails.storage'),
        t('projectDetails.analytics')
      ],
      highlights: [
        t('portfolio.projects.spy2money.highlights.architecture'),
        t('portfolio.projects.spy2money.highlights.pipeline'),
        t('portfolio.projects.spy2money.highlights.grafana')
      ]
    },
    {
      title: t('portfolio.projects.aida.title'),
      description: t('portfolio.projects.aida.description'),
      tags: ['AI', 'NLP', 'Python', 'FastAPI', 'PostgreSQL', 'Dialogflow'],
      link: 'https://t.me/aida_finance_bot',
      metrics: [
        t('projectDetails.users'),
        t('projectDetails.teamSize')
      ],
      videos: [
        {
          title: t('projectDetails.demo1'),
          url: 'https://youtu.be/hVCfZOopJcY'
        },
        {
          title: t('projectDetails.demo2'),
          url: 'https://youtu.be/PE-GaVYK0GM'
        }
      ]
    },

  ];

  return (
    <Section
      id="portfolio"
      className={cn(
        "relative overflow-hidden",
        isDark 
          ? "before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_50%_50%,rgba(34,211,238,0.1),transparent_70%)]"
          : "before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_50%_50%,rgba(79,70,229,0.1),transparent_70%)]"
      )}
    >
      <div className="text-center mb-12 opacity-0 animate-[fadeInUp_0.4s_ease-out_forwards]">
        <h2 className={cn(
          "text-3xl font-bold mb-4",
          isDark ? "text-cyan-400" : "text-indigo-600"
        )}>
          {t('portfolio.title')}
        </h2>
        <p className={cn(
          "text-lg max-w-2xl mx-auto",
          isDark ? "text-cyan-100/70" : "text-zinc-600"
        )}>
          {t('portfolio.description')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
        {projects.map((project, index) => (
          <motion.div
            key={project.title}
            style={{ animationDelay: `${index * 100}ms` }}
            className={cn(
              "group relative rounded-2xl transition-all duration-300",
              "opacity-0 animate-[fadeInUp_0.4s_ease-out_forwards]",
              project.featured ? "lg:col-span-2 xl:col-span-2" : "",
              isDark 
                ? "bg-[#0B1120]/90 border border-cyan-500/20 hover:border-cyan-500/40 shadow-[0_0_40px_rgba(34,211,238,0.08)]" 
                : "bg-white/90 border border-slate-200 hover:border-indigo-300 shadow-[0_16px_50px_rgba(15,23,42,0.08)]"
            )}
          >
            {project.featured && (
              <div className={cn(
                "absolute inset-x-0 top-0 h-1 rounded-t-2xl",
                isDark ? "bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500" : "bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400"
              )} />
            )}
            <div className="p-6">
              <div className="flex flex-col gap-4 mb-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    {project.logoUrl && (
                      <div className={cn(
                        "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl p-2 overflow-hidden",
                        isDark ? "bg-white/5 border border-cyan-500/20" : "bg-white border border-slate-200"
                      )}>
                        <img
                          src={project.logoUrl}
                          alt={`${project.title} logo`}
                          className="h-full w-full object-contain"
                          loading="lazy"
                        />
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className={cn(
                        "text-xl font-bold",
                        isDark ? "text-cyan-400" : "text-indigo-600"
                      )}>
                        {project.title}
                      </h3>
                      {project.role && (
                        <p className={cn(
                          "mt-1 text-sm font-medium",
                          isDark ? "text-cyan-100/70" : "text-zinc-500"
                        )}>
                          {project.role}
                        </p>
                      )}
                    </div>
                  </div>

                  {project.featured && (
                    <span className={cn(
                      "inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]",
                      isDark ? "bg-cyan-500/10 text-cyan-300 border border-cyan-500/20" : "bg-indigo-50 text-indigo-600 border border-indigo-200"
                    )}>
                      {t('portfolio.projects.spy2money.featuredBadge')}
                    </span>
                  )}
                </div>

                {project.featured && (
                  <div className={cn(
                    "rounded-xl px-4 py-3 text-sm",
                    isDark ? "bg-cyan-500/5 text-cyan-100/70 border border-cyan-500/10" : "bg-slate-50 text-zinc-600 border border-slate-200"
                  )}>
                    {project.description}
                  </div>
                )}
              </div>

              {!project.featured && (
                <p className={cn(
                  "mb-4",
                  isDark ? "text-cyan-100/70" : "text-zinc-600"
                )}>
                  {project.description}
                </p>
              )}

              {project.metrics && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  {project.metrics.map((metric, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "p-3 rounded-lg text-center",
                        isDark
                          ? "bg-cyan-500/5 border border-cyan-500/10"
                          : "bg-indigo-50/50 border border-indigo-100"
                      )}
                    >
                      <div className={cn(
                        "text-sm font-semibold",
                        isDark ? "text-cyan-400" : "text-indigo-600"
                      )}>
                        {metric.split(' ')[0]}
                      </div>
                      <div className={cn(
                        "text-xs mt-1",
                        isDark ? "text-cyan-100/60" : "text-zinc-500"
                      )}>
                        {metric.split(' ').slice(1).join(' ')}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {project.highlights && (
                <div className="mb-4 space-y-2">
                  {project.highlights.map((highlight, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "flex items-start gap-2 rounded-lg px-3 py-2 text-sm",
                        isDark ? "bg-cyan-500/5 text-cyan-100/75" : "bg-slate-50 text-zinc-600"
                      )}
                    >
                      <span className={cn(
                        "mt-1 h-1.5 w-1.5 rounded-full shrink-0",
                        isDark ? "bg-cyan-400" : "bg-indigo-500"
                      )} />
                      <span>{highlight}</span>
                    </div>
                  ))}
                </div>
              )}

              {project.videos && project.videos.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.videos.map((video, videoIdx) => (
                    <button
                      key={videoIdx}
                      onClick={() => setSelectedVideo(video)}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-all duration-300",
                        "relative overflow-hidden group/btn",
                        isDark 
                          ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20 hover:border-cyan-500/40" 
                          : "bg-indigo-50 text-indigo-600 border border-indigo-200 hover:bg-indigo-100 hover:border-indigo-300"
                      )}
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                      </svg>
                      {video.title}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-2 mb-4">
                {project.tags.map(tag => (
                  <span
                    key={tag}
                    className={cn(
                      "px-2 py-1 text-sm rounded",
                      isDark 
                        ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20" 
                        : "bg-indigo-50 text-indigo-600 border border-indigo-200"
                    )}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {project.link !== '#' && <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "inline-flex items-center text-sm font-medium transition-colors",
                    isDark 
                      ? "text-cyan-400 hover:text-cyan-300" 
                      : "text-indigo-600 hover:text-indigo-500"
                  )}
                >
                  {t('portfolio.readMore')} →
                </a>}

                {project.featured && (
                  <span className={cn(
                    "text-xs",
                    isDark ? "text-cyan-100/50" : "text-zinc-500"
                  )}>
                    {t('projectDetails.live')}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Video Modal */}
      {selectedVideo && (
        <VideoModal
          isOpen={!!selectedVideo}
          onClose={() => setSelectedVideo(null)}
          videoUrl={selectedVideo.url}
          title={selectedVideo.title}
        />
      )}
    </Section>
  );
};

export const Portfolio = memo(PortfolioComponent); 