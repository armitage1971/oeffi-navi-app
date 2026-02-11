import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Verwende öffentliche Transport API (funktioniert überall)
const API_BASE = 'https://v6.db.transport.rest';

async function fetchAPI(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('API Fehler:', error);
    throw error;
  }
}

app.get('/api/locations', async (req, res) => {
  try {
    const query = req.query.q;
    if (!query) {
      return res.status(400).json({ error: 'Query parameter "q" erforderlich' });
    }

    const data = await fetchAPI(`${API_BASE}/locations?query=${encodeURIComponent(query)}&results=10`);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/journeys', async (req, res) => {
  try {
    const { from, to, results } = req.query;
    if (!from || !to) {
      return res.status(400).json({ error: 'from und to erforderlich' });
    }

    const data = await fetchAPI(`${API_BASE}/journeys?from=${from}&to=${to}&results=${results || 5}`);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'online',
    service: 'Öffi-Navi Deutschland',
    api: 'v6.db.transport.rest'
  });
});

app.listen(PORT, () => {
  console.log(`Server läuft auf Port ${PORT}`);
});
