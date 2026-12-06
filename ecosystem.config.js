module.exports = {
  apps: [
    {
      name: "hcamp-backend",
      cwd: "/var/www/",
      script: "pnpm",
      args: "start:strapi",
    },
    {
      name: "hcamp-frontend",
      cwd: "/var/www/",
      // script: ".next/standalone/apps/ui/server.js",
      script: "pnpm",
      args: "start:ui",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
    },
  ],
}
