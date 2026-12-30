import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { Plugin } from 'vite';
import { articles, articlePath } from './src/entities/article';
import { ArticlePage } from './src/pages/article/ArticlePage';

const pages = articles.flatMap((article) =>
  (['en', 'ru'] as const).map((lang) => ({
    path: articlePath(article, lang),
    render: (stylesheet: string) =>
      '<!doctype html>' +
      renderToStaticMarkup(createElement(ArticlePage, { article, lang, stylesheet })),
  })),
);

// Keep the research readable and shareable without booting the portfolio SPA.
export function articlePages(): Plugin {
  return {
    name: 'article-pages',
    enforce: 'post',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split('?')[0].replace(/\/?$/, '/');
        const page = pages.find((p) => p.path === path);
        if (!page) return next();
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(page.render('/src/app/styles/index.css'));
      });
    },
    generateBundle(_, bundle) {
      const entry = Object.values(bundle).find((file) => file.type === 'chunk' && file.isEntry);
      const css = entry?.type === 'chunk' && entry.viteMetadata?.importedCss.values().next().value;
      if (!css) this.error('Missing portfolio stylesheet for article pages');
      for (const page of pages) {
        this.emitFile({
          type: 'asset',
          fileName: page.path.slice(1) + 'index.html',
          source: page.render('/' + css),
        });
      }
    },
  };
}
