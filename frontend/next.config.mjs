import withPWAInit from '@ducanh2912/next-pwa';

const withPWA = withPWAInit({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
  register: true,
  skipWaiting: true,
  customWorkerSrc: 'src/sw',
  customWorkerDest: 'worker',
  workboxOptions: {
    runtimeCaching: [
      {
        urlPattern: /^\/_next\/static\/.*/i,
        handler: 'CacheFirst',
        options: {
          cacheName: 'static-assets-v1',
          expiration: { maxEntries: 200, maxAgeSeconds: 365 * 24 * 60 * 60 },
        },
      },
      {
        urlPattern: /^\/fonts\/.*/i,
        handler: 'CacheFirst',
        options: {
          cacheName: 'static-assets-v1',
          expiration: { maxEntries: 20, maxAgeSeconds: 365 * 24 * 60 * 60 },
        },
      },
      {
        urlPattern: /^\/icons\/.*/i,
        handler: 'CacheFirst',
        options: {
          cacheName: 'static-assets-v1',
          expiration: { maxEntries: 20, maxAgeSeconds: 365 * 24 * 60 * 60 },
        },
      },
      {
        urlPattern: /^\/(editor|login|register|insights|unlock)?$/i,
        handler: 'NetworkFirst',
        options: {
          cacheName: 'pages-v1',
          networkTimeoutSeconds: 3,
          expiration: { maxEntries: 20, maxAgeSeconds: 7 * 24 * 60 * 60 },
        },
      },
      {
        urlPattern: /^\/api\/resumes.*/i,
        handler: 'NetworkFirst',
        options: {
          cacheName: 'api-data-v1',
          networkTimeoutSeconds: 2,
          expiration: { maxEntries: 50, maxAgeSeconds: 24 * 60 * 60 },
        },
      },
      {
        urlPattern: /^\/api\/auth.*/i,
        handler: 'NetworkOnly',
      },
      {
        urlPattern: /^\/ws.*/i,
        handler: 'NetworkOnly',
      },
    ],
  },
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['pdfjs-dist'],
  webpack: (config, { isServer }) => {
    config.resolve.alias.canvas = false;

    if (!isServer) {
      config.resolve.alias['@napi-rs/canvas'] = false;
    }

    return config;
  },
};

export default withPWA(nextConfig);
