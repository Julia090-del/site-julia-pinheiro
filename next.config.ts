import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // O endereço antigo continua valendo: links e aplicativos já instalados caem no novo.
  async redirects() {
    return [{ source: "/biblioteca/:path*", destination: "/area/:path*", permanent: false }];
  },
  experimental: {
    // O padrão é 1 MB, pouco para foto. 4 MB fica abaixo do teto de 4,5 MB da Vercel.
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
