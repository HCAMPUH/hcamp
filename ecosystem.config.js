module.exports = {
  apps: [
    {
      name: "hcamp-backend",
      cwd: "/var/www/apps/strapi",
      script: "pnpm",
      args: "run start",
    },
    {
      name: "hcamp-frontend",
      cwd: "/var/www/apps/ui",
      // script: ".next/standalone/apps/ui/server.js",
      script: "pnpm",
      args: "run start",
      env: {
        NODE_ENV: "production",
        PORT: 80,
      },
    },
  ],
}
