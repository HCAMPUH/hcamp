module.exports = {
  apps: [
    {
      name: "hcamp-backend",
      cwd: "/var/www/",
      script: "pnpm",
      interpreter: "none",
      args: "start:strapi",
    },
    {
      name: "hcamp-frontend",
      cwd: "/var/www/",
      script: "pnpm",
      interpreter: "none",
      args: "start:ui",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
        NEXT_OUTPUT: "standalone",
      },
    },
  ],
}
