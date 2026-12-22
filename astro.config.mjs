import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

function redirectTrailingSlash(req, res, next) {
  const [pathname, query = ''] = (req.url ?? '').split('?');
  if (!/^\/(en|fa)(\/|$)/.test(pathname) || pathname.endsWith('/')) {
    next();
    return;
  }
  res.statusCode = 301;
  res.setHeader('Location', `${pathname}/${query ? `?${query}` : ''}`);
  res.end();
}

const trailingSlashRedirect = {
  name: 'trailing-slash-redirect',
  configureServer(server) {
    server.middlewares.use(redirectTrailingSlash);
  },
};

export default defineConfig({
  redirects: {
    '/': '/en',
  },
  vite: {
    plugins: [trailingSlashRedirect, tailwindcss()],
  },
});
