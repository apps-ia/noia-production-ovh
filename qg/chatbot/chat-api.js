/**
 * NOIA Assistant - API Handler
 * Gestion des appels API OpenAI et logique conversationnelle
 */

class NOIAChatAPI {
  constructor(config) {
    this.config = config;
    this.conversationHistory = [];
    this.knowledgeBase = null;
    this.requestCount = 0;
    this.lastRequestTime = Date.now();
    this.isInitialized = false;
    
    this.init();
  }
  
  /**
   * Initialisation de l'API
   */
  async init() {
    try {
      // Charger la base de connaissances
      await this.loadKnowledgeBase();
      
      // Charger l'historique depuis localStorage
      if (this.config.storage.enabled) {
        this.loadHistory();
      }
      
      this.isInitialized = true;
      console.log('✅ NOIA Chat API initialisée');
    } catch (error) {
      console.error('❌ Erreur d\'initialisation:', error);
    }
  }
  
  /**
   * Charger la base de connaissances
   */
  async loadKnowledgeBase() {
    try {
      const response = await fetch('knowledge-base.json');
      this.knowledgeBase = await response.json();
      console.log('✅ Base de connaissances chargée');
    } catch (error) {
      console.error('❌ Erreur de chargement de la base de connaissances:', error);
      // Continuer sans la base de connaissances
    }
  }
  
  /**
   * Construire le prompt système avec contexte
   */
  getSystemPrompt(category = null) {
    if (!this.knowledgeBase) {
      return 'Tu es un assistant administratif pour les mairies françaises.';
    }
    
    let systemPrompt = this.knowledgeBase.system_prompt;
    
    // Ajouter un contexte spécifique si une catégorie est sélectionnée
    if (category && this.knowledgeBase.knowledge_categories[category]) {
      const cat = this.knowledgeBase.knowledge_categories[category];
      systemPrompt += `\n\nContexte actuel: ${cat.prompt_context}`;
      systemPrompt += `\n\nSujets principaux à couvrir: ${cat.topics.join(', ')}`;
    }
    
    return systemPrompt;
  }
  
  /**
   * Envoyer un message à l'API
   */
  async sendMessage(userMessage, category = null) {
    // Vérification du rate limiting
    if (!this.checkRateLimit()) {
      throw new Error(this.config.messages.rateLimitError);
    }
    
    // Vérification de la longueur du message
    if (userMessage.length > this.config.security.maxMessageLength) {
      throw new Error(`Message trop long (max ${this.config.security.maxMessageLength} caractères)`);
    }
    
    // Construire les messages pour l'API
    const messages = [
      {
        role: 'system',
        content: this.getSystemPrompt(category)
      },
      ...this.conversationHistory,
      {
        role: 'user',
        content: userMessage
      }
    ];
    
    try {
      let response;
      
      // Mode direct (développement uniquement)
      if (this.config.api.directMode && this.config.api.openaiKey) {
        response = await this.callOpenAIDirect(messages);
      }
      // Mode proxy (production recommandée)
      else {
        response = await this.callProxy(messages);
      }
      
      // Ajouter à l'historique
      this.conversationHistory.push(
        { role: 'user', content: userMessage },
        { role: 'assistant', content: response }
      );
      
      // Limiter la taille de l'historique
      this.trimHistory();
      
      // Sauvegarder
      if (this.config.storage.enabled && this.config.storage.autoSave) {
        this.saveHistory();
      }
      
      return response;
      
    } catch (error) {
      console.error('❌ Erreur API:', error);
      throw error;
    }
  }
  
  /**
   * Appel direct à OpenAI (développement uniquement)
   */
  async callOpenAIDirect(messages) {
    if (!this.config.api.openaiKey) {
      throw new Error(this.config.messages.apiKeyMissing);
    }
    
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.api.openaiKey}`
      },
      body: JSON.stringify({
        model: this.config.api.model,
        messages: messages,
        temperature: this.config.api.temperature,
        max_tokens: this.config.api.maxTokens,
        top_p: this.config.api.topP,
        frequency_penalty: this.config.api.frequencyPenalty,
        presence_penalty: this.config.api.presencePenalty
      })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || this.config.messages.error);
    }
    
    const data = await response.json();
    return data.choices[0].message.content;
  }
  
  /**
   * Appel via proxy sécurisé (production)
   */
  async callProxy(messages) {
    const response = await fetch(this.config.api.proxyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages: messages,
        model: this.config.api.model,
        temperature: this.config.api.temperature,
        max_tokens: this.config.api.maxTokens
      })
    });
    
    if (!response.ok) {
      throw new Error(this.config.messages.networkError);
    }
    
    const data = await response.json();
    return data.response || data.message || data.content;
  }
  
  /**
   * Vérifier le rate limiting
   */
  checkRateLimit() {
    if (!this.config.security.rateLimit.enabled) {
      return true;
    }
    
    const now = Date.now();
    const timeSinceLastReset = now - this.lastRequestTime;
    
    // Réinitialiser le compteur si la fenêtre de temps est dépassée
    if (timeSinceLastReset > this.config.security.rateLimit.timeWindow) {
      this.requestCount = 0;
      this.lastRequestTime = now;
    }
    
    // Vérifier la limite
    if (this.requestCount >= this.config.security.rateLimit.maxRequests) {
      return false;
    }
    
    this.requestCount++;
    return true;
  }
  
  /**
   * Limiter la taille de l'historique
   */
  trimHistory() {
    const maxMessages = this.config.ui.maxMessages;
    if (this.conversationHistory.length > maxMessages) {
      // Garder les messages les plus récents
      this.conversationHistory = this.conversationHistory.slice(-maxMessages);
    }
  }
  
  /**
   * Sauvegarder l'historique dans localStorage
   */
  saveHistory() {
    try {
      const historyData = {
        conversations: this.conversationHistory,
        timestamp: Date.now(),
        version: '1.0.0'
      };
      
      const jsonData = JSON.stringify(historyData);
      
      // Vérifier la taille
      if (jsonData.length > this.config.storage.maxSize) {
        console.warn('⚠️ Historique trop volumineux, nettoyage...');
        this.conversationHistory = this.conversationHistory.slice(-20);
        return this.saveHistory(); // Réessayer avec moins de messages
      }
      
      localStorage.setItem(this.config.storage.key, jsonData);
      console.log('✅ Historique sauvegardé');
    } catch (error) {
      console.error('❌ Erreur de sauvegarde:', error);
    }
  }
  
  /**
   * Charger l'historique depuis localStorage
   */
  loadHistory() {
    try {
      const jsonData = localStorage.getItem(this.config.storage.key);
      if (!jsonData) return;
      
      const historyData = JSON.parse(jsonData);
      
      // Vérifier l'expiration
      const retentionMs = this.config.storage.retentionDays * 24 * 60 * 60 * 1000;
      if (Date.now() - historyData.timestamp > retentionMs) {
        console.log('🗑️ Historique expiré, suppression');
        this.clearHistory();
        return;
      }
      
      this.conversationHistory = historyData.conversations || [];
      console.log(`✅ Historique chargé (${this.conversationHistory.length} messages)`);
    } catch (error) {
      console.error('❌ Erreur de chargement de l\'historique:', error);
      this.clearHistory();
    }
  }
  
  /**
   * Effacer l'historique
   */
  clearHistory() {
    this.conversationHistory = [];
    if (this.config.storage.enabled) {
      localStorage.removeItem(this.config.storage.key);
    }
    console.log('🗑️ Historique effacé');
  }
  
  /**
   * Obtenir l'historique complet
   */
  getHistory() {
    return this.conversationHistory;
  }
  
  /**
   * Exporter la conversation
   */
  exportConversation(format = 'txt') {
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `noia_conversation_${timestamp}`;
    
    let content;
    let mimeType;
    
    switch (format) {
      case 'json':
        content = JSON.stringify({
          date: new Date().toISOString(),
          messages: this.conversationHistory
        }, null, 2);
        mimeType = 'application/json';
        break;
        
      case 'txt':
      default:
        content = this.conversationHistory.map(msg => {
          const role = msg.role === 'user' ? 'Vous' : 'NOIA Assistant';
          return `${role}:\n${msg.content}\n\n`;
        }).join('---\n\n');
        mimeType = 'text/plain';
        break;
    }
    
    // Créer le blob et télécharger
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.${format}`;
    link.click();
    URL.revokeObjectURL(url);
    
    console.log(`📥 Conversation exportée en ${format.toUpperCase()}`);
  }
  
  /**
   * Obtenir des suggestions contextuelles
   */
  getContextualSuggestions(userMessage) {
    if (!this.knowledgeBase) return [];
    
    const message = userMessage.toLowerCase();
    const suggestions = [];
    
    // Analyser le message pour détecter les scénarios courants
    for (const scenario of this.knowledgeBase.common_scenarios) {
      const hasKeyword = scenario.keywords.some(kw => message.includes(kw.toLowerCase()));
      if (hasKeyword) {
        suggestions.push({
          type: 'guide',
          text: scenario.guide
        });
      }
    }
    
    return suggestions;
  }
}

// Initialisation globale
let noiaChat = null;

// Initialiser au chargement de la page
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    if (typeof NOIA_CONFIG !== 'undefined') {
      noiaChat = new NOIAChatAPI(NOIA_CONFIG);
      window.noiaChat = noiaChat;
    }
  });
}
