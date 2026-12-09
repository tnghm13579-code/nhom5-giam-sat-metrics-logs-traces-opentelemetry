require('./tracing');
const express = require('express');
const axios = require('axios');
const app = express();

app.get('/api/don-hang', async (req, res) => {
  try {
    if (process.env.SIMULATE_ERROR === 'true' && Math.random() < 0.05) {
      console.error(JSON.stringify({ level: 'error', service: process.env.SERVICE_NAME, msg: 'Loi xu ly don hang' }));
      return res.status(500).json({ error: 'Loi he thong' });
    }
    if (process.env.NEXT_SERVICE_URL) {
      const response = await axios.get(process.env.NEXT_SERVICE_URL);
      return res.json({ service: process.env.SERVICE_NAME, next: response.data });
    }
    res.json({ service: process.env.SERVICE_NAME, status: 'OK' });
  } catch (err) {
    res.status(500).json({ service: process.env.SERVICE_NAME, error: err.message });
  }
});

app.listen(3000, () => console.log(process.env.SERVICE_NAME + ' listening on port 3000'));
