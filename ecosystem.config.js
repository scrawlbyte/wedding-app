module.exports = {
    apps: [
      {
        name: 'weeding app',
        script: './server.js', // Path to the server file
        instances: 1, 
        autorestart: true,
        watch: true,
        env: {
          NODE_ENV: 'development',
        },
        env_production: {
          NODE_ENV: 'production', 
        },
      },
    ],
  };
  