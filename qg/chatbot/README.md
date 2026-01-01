# 🤖 NOIA Assistant - Chatbot IA

**Assistant intelligent spécialisé en administration territoriale pour les Secrétaires Généraux de Mairie**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-green.svg)](https://github.com)

<div align="center">
  <img src="https://via.placeholder.com/800x400/03A84E/FFFFFF?text=NOIA+Assistant" alt="NOIA Assistant" />
</div>

---

## 📋 Description

NOIA Assistant est un chatbot IA conversationnel spécialement conçu pour les **Secrétaires Généraux de Mairie** des communes de moins de 3 500 habitants en France.

Intégrant **OpenAI GPT-4o-mini**, il offre une expertise pointue en :
- 👥 **Ressources Humaines** (Fonction Publique Territoriale)
- 💰 **Finances Publiques** (Budget M57, comptabilité)
- ⚖️ **Juridique** (Délibérations, arrêtés, marchés publics)
- 🏘️ **Urbanisme** (Permis, PLU, autorisations)
- 💻 **Numérique** (RGPD, cybersécurité, dématérialisation)

---

## ✨ Fonctionnalités

### 🎨 Interface
- ✅ Design moderne aux **couleurs NOIA** (vert #03A84E, bleu #1E3A5F, orange #FF6B35)
- ✅ Interface conversationnelle intuitive
- ✅ Mode clair/sombre avec persistance
- ✅ 100% responsive (mobile, tablette, desktop)
- ✅ Animations fluides et micro-interactions

### 🤖 Intelligence Artificielle
- ✅ Intégration **OpenAI GPT-4o-mini** (excellent rapport qualité/prix)
- ✅ **6 spécialisations** contextuelles
- ✅ Base de connaissances spécialisée FPT et collectivités
- ✅ Gestion du contexte conversationnel
- ✅ Formatage Markdown des réponses

### 💾 Fonctionnalités Avancées
- ✅ Historique des conversations (localStorage)
- ✅ Export conversations (TXT/JSON)
- ✅ Suggestions rapides contextuelles
- ✅ Rate limiting (protection contre les abus)
- ✅ Proxy API sécurisé (exemple fourni)

---

## 🚀 Installation Rapide

### Prérequis

- **Clé API OpenAI** : https://platform.openai.com/api-keys
- Navigateur moderne (Chrome, Firefox, Safari, Edge)
- Serveur web ou accès local

### Option 1 : Test Local (5 minutes)

```bash
# 1. Cloner le repo
git clone https://github.com/votre-username/noia-assistant-chatbot.git
cd noia-assistant-chatbot

# 2. Éditer la configuration
nano config.js

# 3. Ajouter votre clé API OpenAI
# Dans config.js, ligne ~14 :
api: {
  directMode: true,
  openaiKey: 'sk-proj-xxxxx...',  # ← Votre clé ici
}

# 4. Lancer un serveur local
python3 -m http.server 8000

# 5. Ouvrir dans le navigateur
# http://localhost:8000/assistant.html
```

### Option 2 : Production avec Proxy Sécurisé

```bash
# 1. Installer Node.js (si pas déjà fait)
# https://nodejs.org/

# 2. Installer les dépendances
npm install

# 3. Configurer les variables d'environnement
cp .env.example .env
nano .env

# Ajouter dans .env :
OPENAI_API_KEY=sk-proj-xxxxx...
PORT=3000

# 4. Copier et adapter le proxy
cp proxy-server.example.js proxy-server.js

# 5. Démarrer le proxy
npm start

# Ou avec PM2 (recommandé pour production) :
pm2 start proxy-server.js --name noia-assistant
```

---

## 📖 Documentation

### Fichiers Inclus

| Fichier | Description |
|---------|-------------|
| **assistant.html** | Interface conversationnelle principale |
| **chat-api.js** | Gestion API et conversations |
| **config.js** | Configuration (à personnaliser) |
| **knowledge-base.json** | Base de connaissances FPT |
| **proxy-server.example.js** | Serveur proxy sécurisé (exemple) |
| **package.json** | Dépendances Node.js |
| **.env.example** | Configuration environnement |

### Configuration

Éditez `config.js` pour personnaliser :

```javascript
const NOIA_CONFIG = {
  api: {
    // Mode développement (NON SÉCURISÉ - pour tests uniquement)
    directMode: false,        // true = appel direct, false = via proxy
    openaiKey: '',            // Clé API (si directMode=true)
    
    // Mode production (RECOMMANDÉ)
    proxyUrl: '/api/chat',    // URL du proxy sécurisé
    
    // Paramètres du modèle
    model: 'gpt-4o-mini',     // gpt-4o-mini, gpt-4o, gpt-4...
    temperature: 0.7,         // Créativité (0-1)
    maxTokens: 1500,          // Longueur max réponse
  },
  
  // Interface utilisateur
  ui: {
    theme: 'auto',            // light, dark, auto
    maxMessages: 100,         // Historique max
    enableMarkdown: true,
  },
  
  // Sécurité
  security: {
    maxMessageLength: 2000,
    rateLimit: {
      enabled: true,
      maxRequests: 20,        // 20 req/min
      timeWindow: 60000,
    }
  }
}
```

---

## 💡 Exemples d'Usage

### Rédaction d'un Arrêté Municipal

**Utilisateur :**
> "Rédige un arrêté de fermeture de la mairie pour le 14 juillet 2025"

**NOIA Assistant :**
```
COMMUNE DE [NOM]
ARRÊTÉ N° 2025-XXX
Fermeture exceptionnelle de la Mairie

Le Maire de [Nom de la commune],

VU le Code général des collectivités territoriales...
CONSIDÉRANT que le 14 juillet 2025 est jour férié...

ARRÊTE

Article 1 : La Mairie sera exceptionnellement fermée...
[...]
```

### Question RH

**Utilisateur :**
> "Quel type de contrat pour recruter un agent technique 6 mois ?"

**NOIA Assistant :**
```
Pour un recrutement temporaire de 6 mois, vous avez 3 options :

1. CDD de remplacement (si remplacement d'un agent absent)
2. CDD accroissement temporaire (si surcroît ponctuel de travail)
3. CDD saisonnier (si travaux liés à une saison)

[Détails et conseils...]
```

### Budget M57

**Utilisateur :**
> "Où inscrire une subvention d'investissement du département ?"

**NOIA Assistant :**
```
Compte 1322 - Section d'investissement (recettes)

Détail :
- Chapitre : 13 (Subventions d'investissement)
- Compte : 1322 (Régions et collectivités territoriales)

[Procédure complète avec exemple...]
```

---

## 💰 Coûts Estimés

Avec **gpt-4o-mini** (recommandé - ~0.15€/M tokens input) :

| Usage | Questions/jour | Utilisateurs | Coût/mois |
|-------|----------------|--------------|-----------|
| **Léger** | 50 | 1-2 | 5-15 € |
| **Modéré** | 200 | 3-5 | 20-50 € |
| **Intensif** | 500 | 5-10 | 50-150 € |

**💡 Conseil** : Commencez avec gpt-4o-mini, passez à gpt-4o si besoin de plus de qualité.

---

## 🎨 Personnalisation

### Couleurs NOIA Officielles

Le chatbot utilise la charte graphique NOIA :

```css
:root {
  /* Vert principal */
  --primary: #03A84E;
  --primary-dark: #028A3D;
  --primary-light: #04C75A;
  
  /* Bleu secondaire */
  --secondary: #1E3A5F;
  --secondary-dark: #152A45;
  
  /* Orange accent */
  --accent: #FF6B35;
  
  /* Gris */
  --gray-900: #1A1D21;
  --gray-500: #767E8C;
  --gray-100: #F3F5F8;
}
```

### Modifier les Couleurs

Éditez `assistant.html`, lignes 13-55 (section `:root { ... }`)

### Ajouter des Suggestions

Éditez `config.js`, section `quickSuggestions` :

```javascript
quickSuggestions: [
  {
    icon: '📄',
    text: 'Votre suggestion',
    prompt: 'Le prompt complet envoyé au chatbot'
  },
  // Ajoutez les vôtres...
]
```

---

## 🔒 Sécurité & RGPD

### Protection des Données

✅ **Stockage local** : Historique dans le navigateur uniquement (localStorage)  
✅ **Proxy sécurisé** : Clé API protégée côté serveur  
✅ **Rate limiting** : Protection contre les abus  
⚠️ **Données sensibles** : Ne pas inclure noms, SSN, données médicales  

### Conformité RGPD

- 📝 Mention obligatoire : "Utilise OpenAI API (États-Unis)"
- 🗑️ Droit à l'effacement : Bouton "Effacer conversation"
- 📥 Droit à la portabilité : Export TXT/JSON
- ⏱️ Rétention : 30 jours (configurable)

### Recommandations

1. **Mode proxy obligatoire en production** (ne jamais exposer la clé API)
2. **HTTPS obligatoire** pour le site
3. **Mots de passe forts** si authentification requise
4. **Logs désactivés** par défaut (confidentialité)

---

## 🐛 Dépannage

### "Clé API manquante"

```bash
# Vérifier config.js
cat config.js | grep openaiKey

# Doit contenir votre clé : openaiKey: 'sk-proj-xxxxx...'
```

### "Impossible de se connecter au serveur"

```bash
# Vérifier que le proxy tourne
curl http://localhost:3000/api/health

# Si erreur, démarrer le proxy :
npm start
```

### "Trop de requêtes"

Attendre 1 minute (rate limit : 20 req/min par défaut)

Ou augmenter dans `config.js` :
```javascript
rateLimit: {
  maxRequests: 50,  // Augmenter
}
```

---

## 📊 Technologies

- **Frontend** : HTML5, CSS3, JavaScript (Vanilla)
- **IA** : OpenAI GPT-4o-mini API
- **Backend** : Node.js + Express (proxy optionnel)
- **Stockage** : localStorage (navigateur)
- **Design** : CSS Variables, Responsive, Dark Mode

---

## 🤝 Contribution

Les contributions sont les bienvenues !

1. Fork le projet
2. Créez une branche (`git checkout -b feature/amelioration`)
3. Commit vos changements (`git commit -m 'Ajout fonctionnalité'`)
4. Push vers la branche (`git push origin feature/amelioration`)
5. Ouvrez une Pull Request

---

## 📄 Licence

Ce projet est sous licence **MIT** - voir le fichier [LICENSE](LICENSE) pour plus de détails.

---

## 📞 Support

- **Email** : support@noia.erelys.fr
- **Site** : https://noia.erelys.fr
- **Issues** : https://github.com/votre-username/noia-assistant-chatbot/issues

---

## 🏆 Remerciements

- **OpenAI** pour l'API GPT
- **NOIA Collectivités** pour le cahier des charges
- La communauté des Secrétaires Généraux de Mairie

---

## 📈 Roadmap

### Version 1.0 (Actuelle)
- [x] Interface conversationnelle
- [x] 6 spécialisations
- [x] Base de connaissances FPT
- [x] Historique et export
- [x] Mode sombre
- [x] Responsive

### Version 1.1 (Prochaine)
- [ ] Recherche dans l'historique
- [ ] Marque-pages de messages
- [ ] Raccourcis clavier
- [ ] Thèmes personnalisables

### Version 2.0 (Future)
- [ ] RAG (Retrieval-Augmented Generation)
- [ ] Génération documents Word/PDF
- [ ] Intégration OneDrive
- [ ] Multi-utilisateurs
- [ ] Analytics avancés

---

**⭐ Si ce projet vous aide, n'hésitez pas à lui donner une étoile sur GitHub !**

---

<div align="center">
  <p>Développé avec ❤️ pour NOIA Collectivités</p>
  <p>© 2025 - L'intelligence administrative au service du temps public</p>
</div>
