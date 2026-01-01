/**
 * NOIA Assistant - Proxy API Sécurisé
 * 
 * Ce fichier est un exemple de serveur proxy pour protéger votre clé API OpenAI.
 * À déployer sur votre serveur (Node.js requis).
 * 
 * Installation :
 * npm install express dotenv node-fetch
 * 
 * Configuration :
 * Créer un fichier .env avec :
 * OPENAI_API_KEY=sk-proj-xxxxx...
 * PORT=3000
 * 
 * Démarrage :
 * node proxy-server.js
 */

require('dotenv').config();
const express = require('express');
const app = express();

// Middleware
app.use(express.json({ limit: '10mb' }));

// CORS (à adapter selon votre domaine)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'https://noia.erelys.fr'); // ⚠️ Remplacer par votre domaine
  res.header('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  
  next();
});

// Configuration
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const PORT = process.env.PORT || 3000;
const MAX_TOKENS_DEFAULT = 1500;
const ALLOWED_MODELS = ['gpt-4o-mini', 'gpt-4o', 'gpt-4-turbo', 'gpt-4', 'gpt-3.5-turbo'];

// Vérification de la clé API
if (!OPENAI_API_KEY) {
  console.error('❌ ERREUR: OPENAI_API_KEY non définie dans .env');
  process.exit(1);
}

// Rate limiting simple (en production, utiliser Redis)
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const RATE_LIMIT_MAX = 20; // 20 requêtes par minute par IP

function checkRateLimit(ip) {
  const now = Date.now();
  const userRequests = rateLimitMap.get(ip) || [];
  
  // Nettoyer les requêtes anciennes
  const recentRequests = userRequests.filter(time => now - time < RATE_LIMIT_WINDOW);
  
  if (recentRequests.length >= RATE_LIMIT_MAX) {
    return false;
  }
  
  recentRequests.push(now);
  rateLimitMap.set(ip, recentRequests);
  
  return true;
}

// Nettoyer la map périodiquement
setInterval(() => {
  const now = Date.now();
  for (const [ip, requests] of rateLimitMap.entries()) {
    const recentRequests = requests.filter(time => now - time < RATE_LIMIT_WINDOW);
    if (recentRequests.length === 0) {
      rateLimitMap.delete(ip);
    } else {
      rateLimitMap.set(ip, recentRequests);
    }
  }
}, 60000);

// Endpoint principal
app.post('/api/chat', async (req, res) => {
  const clientIP = req.ip || req.connection.remoteAddress;
  
  try {
    // Vérifier le rate limiting
    if (!checkRateLimit(clientIP)) {
      return res.status(429).json({
        error: 'Trop de requêtes. Veuillez patienter avant de réessayer.'
      });
    }
    
    // Validation des données
    const { messages, model, temperature, max_tokens } = req.body;
    
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: 'Le champ "messages" est requis et doit être un tableau non vide.'
      });
    }
    
    // Vérifier le modèle
    const selectedModel = model || 'gpt-4o-mini';
    if (!ALLOWED_MODELS.includes(selectedModel)) {
      return res.status(400).json({
        error: `Modèle non autorisé. Modèles disponibles: ${ALLOWED_MODELS.join(', ')}`
      });
    }
    
    // Limiter la longueur totale des messages
    const totalLength = messages.reduce((acc, msg) => acc + (msg.content?.length || 0), 0);
    if (totalLength > 10000) {
      return res.status(400).json({
        error: 'Conversation trop longue. Veuillez créer une nouvelle conversation.'
      });
    }
    
    // Appel à OpenAI
    console.log(`📤 Requête API: ${selectedModel} - ${messages.length} messages - IP: ${clientIP}`);
    
    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: selectedModel,
        messages: messages,
        temperature: temperature !== undefined ? temperature : 0.7,
        max_tokens: max_tokens || MAX_TOKENS_DEFAULT,
        top_p: 1,
        frequency_penalty: 0,
        presence_penalty: 0
      })
    });
    
    if (!openaiResponse.ok) {
      const errorData = await openaiResponse.json();
      console.error('❌ Erreur OpenAI:', errorData);
      
      // Gérer les erreurs courantes
      if (openaiResponse.status === 429) {
        return res.status(429).json({
          error: 'Quota API dépassé. Veuillez réessayer plus tard.'
        });
      }
      
      if (openaiResponse.status === 401) {
        return res.status(500).json({
          error: 'Erreur de configuration serveur (clé API invalide).'
        });
      }
      
      return res.status(openaiResponse.status).json({
        error: errorData.error?.message || 'Erreur lors de la communication avec OpenAI.'
      });
    }
    
    const data = await openaiResponse.json();
    const assistantMessage = data.choices[0].message.content;
    
    // Logs (optionnel - désactiver en production pour la confidentialité)
    console.log(`✅ Réponse générée: ${assistantMessage.length} caractères`);
    
    // Retourner la réponse
    res.json({
      response: assistantMessage,
      model: selectedModel,
      usage: data.usage // Informations sur l'utilisation des tokens
    });
    
  } catch (error) {
    console.error('❌ Erreur serveur:', error);
    
    res.status(500).json({
      error: 'Erreur interne du serveur. Veuillez réessayer.'
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Stats (optionnel - à protéger en production)
app.get('/api/stats', (req, res) => {
  const activeIPs = rateLimitMap.size;
  const totalRequests = Array.from(rateLimitMap.values()).reduce((acc, arr) => acc + arr.length, 0);
  
  res.json({
    activeIPs,
    totalRequests,
    uptime: process.uptime()
  });
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║   🚀 NOIA Assistant - Proxy API Démarré         ║');
  console.log('╠══════════════════════════════════════════════════╣');
  console.log(`║   Port:          ${PORT.toString().padEnd(33)} ║`);
  console.log(`║   Modèle défaut: gpt-4o-mini                      ║`);
  console.log(`║   Rate limit:    ${RATE_LIMIT_MAX} req/min par IP              ║`);
  console.log('╠══════════════════════════════════════════════════╣');
  console.log('║   Endpoints disponibles:                         ║');
  console.log('║   POST /api/chat   - Chat avec l\'IA              ║');
  console.log('║   GET  /api/health - Health check                ║');
  console.log('║   GET  /api/stats  - Statistiques                ║');
  console.log('╚══════════════════════════════════════════════════╝');
  console.log('');
  console.log('✅ Serveur prêt à recevoir des requêtes');
  console.log('');
});

// Gestion des erreurs non capturées
process.on('uncaughtException', (error) => {
  console.error('❌ Erreur non capturée:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Promise rejetée:', reason);
});

// Arrêt propre
process.on('SIGTERM', () => {
  console.log('🛑 Signal SIGTERM reçu, arrêt du serveur...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 Signal SIGINT reçu, arrêt du serveur...');
  process.exit(0);
});
