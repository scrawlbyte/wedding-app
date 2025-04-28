const express = require('express');
const next = require('next');
const path = require('path');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();
const port = process.env.PORT || 4300;

app.prepare().then(() => {
  const server = express();

  // ✅ Serve uploads folder statically
  server.use('/uploads', express.static(path.join(__dirname, 'uploads')));

  // Handle all other Next.js routes
  server.all('*', (req, res) => {
    return handle(req, res);
  });

  server.listen(port, () => {
    console.log(`> Ready on http://localhost:${port}`);
  });
});
