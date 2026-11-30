import { FC, ReactNode } from 'react';
import { cn } from '@/shared/lib/utils';

export interface BaseLayoutProps {
  className?: string;
  children: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  mainClassName?: string;
}

export const BaseLayout: FC<BaseLayoutProps> = ({
  className,
  children,
  header,
  footer,
  mainClassName,
}) => {
  return (
    <div className={cn('min-h-screen flex flex-col', className)}>
      {header && <div className="flex-none">{header}</div>}

      <main className={cn('flex-1', mainClassName)}>
        {children}
      </main>

      {footer && <div className="flex-none">{footer}</div>}
    </div>
  );
};
