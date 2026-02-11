import express from 'express';
import cors from 'cors';
import { createClient } from 'hafas-client';
import { profile as dbProfile } from 'hafas-client/p/db/index.js';

const app = express();
const PORT = process.env.PORT || 3000;

const hafas = createClient(dbProfile, 'oeffi-navi-deutschland-app');

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.get('/api/locations', async (req, res) => {
  try {
    const query = req.query.q;
    if (!query) {
      return res.status(400).json({ error: 'Query parameter "q" ist erforderlich' });
    }

    const locations = await hafas.locations(query, {
      results: 10,
      addresses: false,
      poi: false
    });

    res.json(locations);
  } catch (error) {
    console.error('Fehler bei der Standortsuche:', error);
    res.status(500).json({ error: 'Fehler bei der Standortsuche', details: error.message });
  }
});

app.get('/api/journeys', async (req, res) => {
  try {
    const { from, to, departure, results } = req.query;

    if (!from || !to) {
      return res.status(400).json({ error: 'Parameter "from" und "to" sind erforderlich' });
    }

    const options = {
      results: parseInt(results) || 5,
      stopovers: true,
      remarks: true
    };

    if (departure) {
      options.departure = new Date(departure);
    }

    const journeys = await hafas.journeys(from, to, options);

    res.json(journeys);
  } catch (error) {
    console.error('Fehler bei der Verbindungssuche:', error);
    res.status(500).json({ error: 'Fehler bei der Verbindungssuche', details: error.message });
  }
});

app.get('/api/departures', async (req, res) => {
  try {
    const { station, duration } = req.query;

    if (!station) {
      return res.status(400).json({ error: 'Parameter "station" ist erforderlich' });
    }

    const departures = await hafas.departures(station, {
      duration: parseInt(duration) || 30,
      remarks: true
    });

    res.json(departures);
  } catch (error) {
    console.error('Fehler beim Abrufen der Abfahrten:', error);
    res.status(500).json({ error: 'Fehler beim Abrufen der Abfahrten', details: error.message });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'online', 
    service: 'Öffi-Navi Deutschland',
    coverage: 'Deutschlandweit - Alle Städte'
  });
});

app.listen(PORT, () => {
  console.log(`Server läuft auf Port ${PORT}`);
});
