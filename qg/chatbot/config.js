/**
 * NOIA Assistant - Configuration
 * Configuration pour l'intégration OpenAI API
 */

const NOIA_CONFIG = {
  // ⚠️ IMPORTANT: NE JAMAIS mettre votre clé API ici en production !
  // Cette clé doit être gérée côté serveur via un proxy sécurisé
  
  api: {
    // URL de votre proxy API (à configurer)
    // Le proxy doit gérer l'authentification OpenAI de manière sécurisée
    proxyUrl: '/api/chat',  // À remplacer par votre endpoint de proxy
    
    // ⚠️ POUR DÉVELOPPEMENT UNIQUEMENT - À SUPPRIMER EN PRODUCTION
    // Option: appel direct à OpenAI (NON SÉCURISÉ - clé exposée)
    directMode: false,  // Mettre à true uniquement pour les tests locaux
    openaiKey: '',  // ⚠️ NE JAMAIS commiter cette clé sur Git !
    
    // Configuration du modèle
    model: 'gpt-4o-mini',  // Modèle recommandé: bon rapport qualité/prix
    // Alternatives: 'gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo'
    
    // Paramètres de génération
    temperature: 0.7,  // 0-1 : créativité (0.7 = équilibré)
    maxTokens: 1500,   // Longueur maximale des réponses
    topP: 1,
    frequencyPenalty: 0,
    presencePenalty: 0
  },
  
  // Interface utilisateur
  ui: {
    theme: 'auto',  // 'light', 'dark', 'auto'
    maxMessages: 100,  // Nombre max de messages en historique
    showTimestamps: true,
    enableMarkdown: true,  // Support du formatage Markdown
    enableCodeHighlight: true,  // Coloration syntaxique du code
    typingAnimation: true,  // Animation "en train d'écrire..."
    soundNotifications: false  // Notifications sonores
  },
  
  // Suggestions rapides
  quickSuggestions: [
    {
      icon: '📄',
      text: 'Rédiger un arrêté',
      prompt: 'Je souhaite rédiger un arrêté municipal. Peux-tu me guider ?'
    },
    {
      icon: '👥',
      text: 'Question RH',
      prompt: 'J\'ai une question sur la gestion des ressources humaines en FPT.'
    },
    {
      icon: '💰',
      text: 'Budget M57',
      prompt: 'J\'ai besoin d\'aide sur le budget M57 de ma commune.'
    },
    {
      icon: '🏘️',
      text: 'Urbanisme',
      prompt: 'Question sur l\'instruction d\'une demande d\'urbanisme.'
    },
    {
      icon: '⚖️',
      text: 'Juridique',
      prompt: 'J\'ai besoin d\'un conseil juridique sur un acte administratif.'
    },
    {
      icon: '💻',
      text: 'RGPD',
      prompt: 'Question sur la conformité RGPD de ma commune.'
    }
  ],
  
  // Messages prédéfinis
  messages: {
    welcome: `Bonjour ! 👋 Je suis **NOIA Assistant**, votre assistant administratif intelligent.

Je peux vous aider sur :
- 👥 **Ressources Humaines** (FPT, contrats, formation)
- 💰 **Finances** (M57, budget, comptabilité)
- ⚖️ **Juridique** (délibérations, arrêtés, marchés publics)
- 🏘️ **Urbanisme** (permis, PLU, autorisations)
- 💻 **Numérique** (RGPD, dématérialisation)

💡 **Astuce** : Soyez précis dans vos questions pour des réponses adaptées !

Comment puis-je vous assister aujourd'hui ?`,
    
    error: 'Désolé, une erreur est survenue. Veuillez réessayer.',
    networkError: 'Impossible de se connecter au serveur. Vérifiez votre connexion.',
    apiKeyMissing: '⚠️ Clé API manquante. Veuillez configurer votre clé OpenAI dans config.js',
    typing: 'NOIA Assistant est en train d\'écrire...',
    rateLimitError: 'Trop de requêtes. Veuillez patienter quelques instants.',
    contextTooLong: 'La conversation est trop longue. Créez une nouvelle conversation.'
  },
  
  // Modération et sécurité
  security: {
    maxMessageLength: 2000,  // Longueur maximale d'un message utilisateur
    rateLimit: {
      enabled: true,
      maxRequests: 20,  // Nombre max de requêtes
      timeWindow: 60000  // Fenêtre de temps en ms (1 minute)
    },
    contentFilter: true,  // Filtrer le contenu inapproprié
    logConversations: false  // Enregistrer les conversations (RGPD)
  },
  
  // Stockage local
  storage: {
    enabled: true,
    key: 'noia_chat_history',
    maxSize: 5 * 1024 * 1024,  // 5 MB max
    autoSave: true,
    retentionDays: 30  // Conserver 30 jours d'historique
  },
  
  // Fonctionnalités avancées
  features: {
    exportConversation: true,  // Exporter en TXT, JSON, PDF
    searchHistory: true,  // Rechercher dans l'historique
    bookmarkMessages: true,  // Marquer des messages importants
    shareConversation: false,  // Partager une conversation (désactivé par défaut)
    voiceInput: false,  // Saisie vocale (à implémenter)
    multiLanguage: false  // Support multilingue (FR uniquement pour l'instant)
  },
  
  // Analytics (optionnel)
  analytics: {
    enabled: false,
    trackUsage: false,
    trackErrors: true  // Suivre uniquement les erreurs
  }
};

// Export pour utilisation dans d'autres fichiers
if (typeof module !== 'undefined' && module.exports) {
  module.exports = NOIA_CONFIG;
}
