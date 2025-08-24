import type { NextConfig} from "next"

const nextConfig: NextConfig = {
    reactStrictMode: false,
  /* config options here */
    async rewrites() {
        console.log("rewrites")
        return [
            {
                source: '/api/:path*',
                destination: 'http://localhost:8080/:path*',
            },
        ];
    },
};


export default nextConfig;
