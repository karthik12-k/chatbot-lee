import express from 'express';
import cors from 'cors';
import { WebSocketServer } from 'ws';
import http from 'http';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { loadSettings, saveSettings } from './config.js';
import { botRunner } from './services/botRunner.js';
import { launchGuidedLogin } from './services/playwrightEngine.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Server API Routes
app.get('/api/settings', (req, res) => {
  try {
    const settings = loadSettings();
    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/settings', (req, res) => {
  try {
    const updated = saveSettings(req.body);
    botRunner.log('Settings updated successfully.', 'system');
    res.json({ success: true, settings: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/history', (req, res) => {
  try {
    res.json({ success: true, history: botRunner.history });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/bot/start', (req, res) => {
  try {
    const options = req.body;
    if (botRunner.status === 'running') {
      return res.status(400).json({ success: false, error: 'Bot is already running.' });
    }
    botRunner.startRun(options);
    res.json({ success: true, message: 'Bot started successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/bot/stop', async (req, res) => {
  try {
    await botRunner.stopRun();
    res.json({ success: true, message: 'Bot stop signal dispatched.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/bot/clear-logs', (req, res) => {
  try {
    botRunner.clearLogs();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/login/guided', async (req, res) => {
  try {
    const { platform = 'leetcode' } = req.body;
    const targetUrl =
      platform === 'gfg'
        ? 'https://auth.geeksforgeeks.org/'
        : 'https://leetcode.com/accounts/login/';

    botRunner.log(`Launching guided login window for ${platform.toUpperCase()}...`, 'system');
    await launchGuidedLogin(targetUrl);
    res.json({
      success: true,
      message: `Headful browser window launched for ${platform}. Log in manually in the browser window and your session will persist.`,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Serve compiled static Vite frontend bundle in production
const distPath = path.join(__dirname, '../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Create HTTP Server & WebSocket Server
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  botRunner.subscribe(ws);

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      if (data.type === 'PING') {
        ws.send(JSON.stringify({ type: 'PONG' }));
      }
    } catch (e) {
      console.error('Invalid WS message:', e);
    }
  });

  ws.on('close', () => {
    botRunner.unsubscribe(ws);
  });
});

server.listen(PORT, () => {
  console.log(`⚡ AutoSolve Backend Server running on port ${PORT}`);
  console.log(`📡 WebSocket Server attached to server instance`);
});
