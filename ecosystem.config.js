export default {
  apps: [
    {
      name: 'coaching-api',
      script: './api/src/index.ts',
      interpreter: 'node',
      interpreter_args: '--import tsx/esm',
      cwd: './api',
      env_production: {
        NODE_ENV: 'production',
        PORT: '3001',
      },
      max_memory_restart: '300M',
      instances: 1,
      autorestart: true,
      watch: false,
    },
    {
      name: 'coaching-web',
      script: './build/index.js',
      cwd: './web',
      env_production: {
        NODE_ENV: 'production',
        PORT: '3000',
        ORIGIN: 'https://coaching.sleeperscooters.co.nz',
      },
      max_memory_restart: '300M',
      instances: 1,
      autorestart: true,
      watch: false,
    },
  ],
}
