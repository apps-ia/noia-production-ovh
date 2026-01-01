# 📦 NOIA COLLECTIVITÉS - PRODUCTION OVH

**Version** : 1.0 Production  
**Date** : 1er janvier 2026  
**Hébergement** : OVH  

---

## 🎯 À PROPOS DE CE DOSSIER

Ce dossier contient **uniquement les fichiers essentiels** pour déployer le site NOIA Collectivités sur **OVH**.

✅ **Prêt pour production**  
✅ **Optimisé pour Apache**  
✅ **Sans fichiers inutiles** (pas d'archives, ni de node_modules)  
✅ **Chatbot IA inclus**  

---

## 🚀 DÉPLOIEMENT RAPIDE

### Étape 1 : Lire le guide
📖 **Ouvrir** : `GUIDE_DEPLOIEMENT_OVH.md`

### Étape 2 : Upload FTP
1. Télécharger FileZilla : https://filezilla-project.org/
2. Se connecter à OVH (identifiants depuis Manager OVH)
3. Uploader **tout le contenu** de ce dossier vers `/www/`

### Étape 3 : Configurer le chatbot
1. Obtenir clé API OpenAI : https://platform.openai.com/api-keys
2. Éditer `qg/chatbot/config.js`
3. Remplacer `openaiKey: ''` par votre clé

### Étape 4 : Activer SSL
1. Manager OVH → SSL → Commander SSL gratuit (Let's Encrypt)
2. Attendre 15-30 minutes

### Étape 5 : Tester
- 🌐 https://noia.erelys.fr
- 🔒 https://noia.erelys.fr/qg/login.html
- 🤖 https://noia.erelys.fr/qg/chatbot/assistant.html

**⏱️ Temps total** : 15-30 minutes

---

## 📁 CONTENU DU DOSSIER

```
noia-production-ovh/
│
├── index.html                  # Page d'accueil publique
├── telechargement.html         # Page téléchargement
├── www.403.html                # Page erreur 403
│
├── .htaccess                   # ⚙️ Configuration Apache
├── .htpasswd.example           # Exemple authentification
│
├── qg/                         # 🔒 Espace protégé
│   ├── login.html
│   ├── index.html              # Dashboard QG
│   ├── logout.html
│   │
│   ├── chatbot/                # 🤖 Chatbot IA
│   │   ├── assistant.html
│   │   ├── chat-api.js
│   │   ├── config.js           # ⚠️ À CONFIGURER
│   │   ├── knowledge-base.json
│   │   └── README.md
│   │
│   └── Data/                   # Données
│       ├── infos_du_jour.json
│       └── onedrive_config.json
│
├── scripts/                    # Scripts utilitaires
├── config/                     # Configuration
│
├── GUIDE_DEPLOIEMENT_OVH.md    # 📖 GUIDE COMPLET
├── README.md                   # Ce fichier
├── DEMARRAGE_RAPIDE.md
└── DEPLOIEMENT_COMPLET.md
```

**📊 Total** : ~30 fichiers, 6 répertoires

---

## ⚙️ CONFIGURATION REQUISE

### Hébergement OVH
- **Offre** : Perso (3€/mois) ou Pro (7€/mois) minimum
- **SSH/FTP** : Activé
- **Apache** : Avec mod_rewrite
- **SSL** : Let's Encrypt (gratuit)

### API OpenAI
- **Clé API** : https://platform.openai.com/api-keys
- **Crédits** : Minimum 5€
- **Modèle** : GPT-4o-mini (recommandé)

### Domaine
- **Domaine** : `noia.erelys.fr`
- **DNS** : Pointé vers hébergement OVH

---

## 📖 DOCUMENTATION

### Guides Inclus

| Fichier | Description |
|---------|-------------|
| **GUIDE_DEPLOIEMENT_OVH.md** | 📖 Guide complet de déploiement sur OVH |
| **README.md** | 📄 Ce fichier (vue d'ensemble) |
| **DEMARRAGE_RAPIDE.md** | 🚀 Démarrage rapide (5 min) |
| **DEPLOIEMENT_COMPLET.md** | 📚 Toutes les solutions d'hébergement |
| **qg/chatbot/README.md** | 🤖 Documentation technique du chatbot |

### Ordre de Lecture Recommandé

1. 📄 **README.md** (ce fichier) - Vue d'ensemble
2. 📖 **GUIDE_DEPLOIEMENT_OVH.md** - Instructions détaillées
3. 🤖 **qg/chatbot/README.md** - Configuration chatbot

---

## 🔒 SÉCURITÉ

### Fichiers Protégés

Le fichier `.htaccess` protège automatiquement :
- ✅ `.env` (variables d'environnement)
- ✅ `.git` (dépôt Git)
- ✅ `.htpasswd` (mots de passe Apache)
- ✅ `*.md` (documentation)
- ✅ `*.sh` (scripts)
- ✅ `*.log` (logs)

### Authentification

**Méthode 1** : JavaScript (par défaut)
- Fichier : `qg/login.html`
- Identifiants : Ligne 54-58
- ⚠️ À modifier avant production !

**Méthode 2** : Apache (recommandé en production)
- Générer `.htpasswd` avec : `htpasswd -c .htpasswd noia`
- Décommenter les lignes dans `.htaccess`
- Plus sécurisé (authentification serveur)

### Identifiants Par Défaut (À CHANGER !)

```
Username: noia
Password: NOIA2025!

Username: nora
Password: Admin123!
```

⚠️ **IMPORTANT** : Changez ces identifiants dans `qg/login.html` avant la mise en production !

---

## 🤖 CHATBOT NOIA ASSISTANT

### Configuration Minimale

1. **Obtenir clé API OpenAI** : https://platform.openai.com/api-keys
2. **Éditer** : `qg/chatbot/config.js`
3. **Ligne 14**, remplacer :
   ```javascript
   openaiKey: '',
   ```
   Par :
   ```javascript
   openaiKey: 'sk-proj-VOTRE_CLE_ICI',
   ```

### Fonctionnalités

✅ **6 spécialisations** :
- 👥 RH (Fonction Publique Territoriale)
- 💰 Finances (Budget M57)
- ⚖️ Juridique (Délibérations, Arrêtés)
- 🏘️ Urbanisme (PLU, Permis)
- 💻 Numérique (RGPD, Cybersécurité)
- 🎯 Assistant Général

✅ **Interface moderne** : Mode clair/sombre, responsive  
✅ **Historique** : Sauvegardé localement  
✅ **Export** : TXT/JSON  
✅ **Sécurité** : Rate limiting, proxy optionnel  

### Coûts API OpenAI

| Usage | Questions/jour | Coût/mois |
|-------|----------------|-----------|
| **Léger** | 50 | 5-15 € |
| **Modéré** | 200 | 20-50 € |
| **Intensif** | 500 | 50-150 € |

**💡 Recommandation** : GPT-4o-mini pour commencer

---

## 💰 COÛTS TOTAUX

### Hébergement OVH

| Offre | Prix | Recommandé |
|-------|------|------------|
| **Perso** | 2.99€/mois HT | ✅ Petit site |
| **Pro** | 6.99€/mois HT | ✅ Site moyen |

### Total Mensuel

| Élément | Coût |
|---------|------|
| Hébergement OVH | 3-7 € |
| API OpenAI | 5-50 € |
| **TOTAL** | **8-57 €/mois** |

**+ One-time** :
- Domaine .fr : ~8€/an
- SSL : Gratuit (Let's Encrypt)

---

## ✅ CHECKLIST DE DÉPLOIEMENT

### Avant le Déploiement
- [ ] Hébergement OVH actif
- [ ] Accès FTP/SSH obtenus (Manager OVH)
- [ ] Clé API OpenAI obtenue
- [ ] FileZilla installé

### Déploiement
- [ ] Fichiers uploadés sur `/www/`
- [ ] Permissions vérifiées (644/755)
- [ ] `.htaccess` actif
- [ ] `config.js` modifié avec clé API
- [ ] Identifiants login.html modifiés

### Configuration OVH
- [ ] SSL/HTTPS activé
- [ ] Domaine `noia.erelys.fr` configuré
- [ ] DNS résolu (nslookup)

### Tests
- [ ] Page d'accueil accessible (https://noia.erelys.fr)
- [ ] Page login accessible
- [ ] Connexion QG fonctionnelle
- [ ] Chatbot accessible
- [ ] Chatbot répond aux questions
- [ ] Fichiers sensibles protégés (.env bloqué)

---

## 🐛 DÉPANNAGE RAPIDE

### Erreur 500
➡️ Problème dans `.htaccess`  
✅ Renommer `.htaccess` en `.htaccess.bak` et retester

### Erreur 403
➡️ Permissions incorrectes  
✅ Via SSH : `chmod -R 755 . && find . -type f -exec chmod 644 {} \;`

### Chatbot ne répond pas
➡️ Clé API manquante ou invalide  
✅ Vérifier `config.js` et https://platform.openai.com/api-keys

### SSL non actif
➡️ Propagation en cours  
✅ Attendre 15-30 minutes après commande SSL

**📖 Plus d'infos** : Voir `GUIDE_DEPLOIEMENT_OVH.md` section Dépannage

---

## 📞 SUPPORT

### Documentation
- 📖 **GUIDE_DEPLOIEMENT_OVH.md** (guide complet)
- 📖 **qg/chatbot/README.md** (chatbot)
- 📖 **DEPLOIEMENT_COMPLET.md** (toutes les solutions)

### OVH
- 🌐 **Manager** : https://www.ovh.com/manager/web/
- 📞 **Support** : https://www.ovh.com/fr/support/
- 📚 **Guides** : https://docs.ovh.com/fr/hosting/

### NOIA Collectivités
- 📧 **Email** : support@noia.erelys.fr
- 🐛 **GitHub Issues** : https://github.com/apps-ia/QG_NOIA/issues

---

## 🔗 LIENS IMPORTANTS

### Site Production (après déploiement)
- 🌐 **Accueil** : https://noia.erelys.fr
- 🔒 **Login QG** : https://noia.erelys.fr/qg/login.html
- 🤖 **Chatbot** : https://noia.erelys.fr/qg/chatbot/assistant.html

### Services
- ☁️ **Manager OVH** : https://www.ovh.com/manager/web/
- 🔑 **OpenAI API** : https://platform.openai.com/api-keys
- 📦 **GitHub** : https://github.com/apps-ia/QG_NOIA

---

## 🎯 PROCHAINE ÉTAPE

👉 **Ouvrir** : `GUIDE_DEPLOIEMENT_OVH.md`

Ce guide vous accompagnera pas à pas pour déployer votre site sur OVH en 15-30 minutes.

---

**🎉 Votre site est prêt à être déployé sur OVH !**

---

**© 2025 NOIA Collectivités**  
**Version Production - 1er janvier 2026**
