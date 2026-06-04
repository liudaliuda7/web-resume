/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    config.resolve.alias.canvas = false;

    if (!isServer) {
      config.resolve.alias['@napi-rs/canvas'] = false;
    }

    return config;
  },
};

export default nextConfig;
