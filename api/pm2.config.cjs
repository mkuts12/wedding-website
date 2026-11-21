const path = require('path');
const { parsed: prodEnv = {} } = require('dotenv').config({ path: path.join(__dirname, '.env') });

module.exports = {
  apps: [
    {
      name: 'wedding-api',
      cwd: __dirname,
      script: 'node_modules/.bin/tsx',
      args: 'src/server.ts',
      interpreter: 'none',
      env: { NODE_ENV: 'production', ...prodEnv },
    },
  ],
};
