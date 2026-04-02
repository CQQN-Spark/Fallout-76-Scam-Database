const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(express.json());
app.use(express.static('public'));

function readData() {
  const data = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(data);
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

app.get('/api/scammers', (req, res) => {
  const data = readData();
  res.json(data);
});

app.get('/api/scammers/:id', (req, res) => {
  const data = readData();
  const scammer = data.find(s => s.id === req.params.id);
  if (!scammer) return res.status(404).json({ error: 'Not found' });
  res.json(scammer);
});

app.post('/api/scammers', (req, res) => {
  const data = readData();
  const newScammer = {
    id: Date.now().toString(),
    discordId: req.body.discordId,
    discordUsername: req.body.discordUsername,
    xuid: req.body.xuid,
    xboxUsername: req.body.xboxUsername,
    addedAt: new Date().toISOString()
  };
  data.push(newScammer);
  writeData(data);
  res.status(201).json(newScammer);
});

app.delete('/api/scammers/:id', (req, res) => {
  let data = readData();
  data = data.filter(s => s.id !== req.params.id);
  writeData(data);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`ScammerDB running at http://localhost:${PORT}`);
});
