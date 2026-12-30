// PM2: pm2 start ecosystem.config.cjs
module.exports = {
  apps: [
    {
      name: "eit-online-trainings",
      cwd: __dirname,
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3010 -H 127.0.0.1",
      // Keep one instance: the request limiter counts in memory.
      instances: 1,
      exec_mode: "fork",
      max_memory_restart: "500M",
      env: { NODE_ENV: "production" },
    },
  ],
};
