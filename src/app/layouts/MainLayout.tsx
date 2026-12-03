import { FC, ReactNode, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { cn, getThemeStyles } from '@/shared/lib/utils';
import { useTheme } from '@/entities/theme';
import { useLocale } from '@/entities/locale';
import { AsciiBackground } from '@/features/ascii-background';
import { Footer } from '@/widgets/Footer';
import { DesktopHeader } from '@/widgets/Header/ui/DesktopHeader';
import { BaseLayout } from '@/shared/ui/layouts';

interface MainLayoutProps {
  children?: ReactNode;
}

export const MainLayout: FC<MainLayoutProps> = ({ children }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const { theme } = useTheme();
  const { t, currentLanguage } = useLocale();
  const isDark = theme === 'dark';
  const themeStyles = getThemeStyles(isDark);

  useEffect(() => {
    const handleScroll = () => {
      const nextIsScrolled = window.scrollY > 20;
      setIsScrolled((prev) => (prev === nextIsScrolled ? prev : nextIsScrolled));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.documentElement.lang = currentLanguage;
    document.title = t('meta.title');
    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute('content', t('meta.description'));
    }
  }, [currentLanguage, t]);

  return (
    <BaseLayout
      className={cn(themeStyles.layout, isDark && 'bg-[#090D15]')}
      header={<DesktopHeader isScrolled={isScrolled} />}
      footer={<Footer />}
      background={<AsciiBackground />}
    >
      {/* Main content */}
      {children || <Outlet />}
    </BaseLayout>
  );
};
