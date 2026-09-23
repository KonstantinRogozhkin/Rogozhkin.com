import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <div className="relative z-10 min-h-screen flex items-center justify-center bg-default">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-primary">404</h1>
        <h2 className="text-2xl font-semibold text-default-foreground">
          {t('notFound.title')}
        </h2>
        <p className="text-default-foreground/60">
          {t('notFound.description')}
        </p>
        <Link
          to="/"
          className="inline-block px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-colors"
        >
          {t('notFound.home')}
        </Link>
      </div>
    </div>
  );
} 