module.exports = {
  apps: [
    {
      name: "hcamp-backend",
      cwd: "/home/ubuntu/hcamp",
      script: "pnpm",
      interpreter: "none",
      args: "start:strapi",
    },
    {
      name: "hcamp-frontend",
      cwd: "/home/ubuntu/hcamp",
      script: "pnpm",
      interpreter: "none",
      args: "start:ui",
      env: {
        NODE_ENV: "production",
        APP_ENV: "production",
        PORT: 3000,
      },
    },
  ],
}
