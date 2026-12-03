import { FC, ReactNode } from 'react';
import { cn } from '@/shared/lib/utils';

export interface BaseLayoutProps {
  className?: string;
  children: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  background?: ReactNode;
  mainClassName?: string;
}

export const BaseLayout: FC<BaseLayoutProps> = ({
  className,
  children,
  header,
  footer,
  background,
  mainClassName,
}) => {
  return (
    <div className={cn('min-h-screen flex flex-col isolate', className)}>
      {background}

      {header && <div className="flex-none">{header}</div>}

      <main className={cn('flex-1 relative z-10', mainClassName)}>
        {children}
      </main>

      {footer && <div className="flex-none relative z-10">{footer}</div>}
    </div>
  );
};
