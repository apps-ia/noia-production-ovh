# 🚀 Guide de Déploiement Complet - NOIA Collectivités

## 📋 Table des matières

1. [Vue d'ensemble](#vue-densemble)
2. [Prérequis](#prérequis)
3. [Solution 1 : Déploiement sur OVH](#solution-1--déploiement-sur-ovh)
4. [Solution 2 : Netlify (Recommandé - Gratuit)](#solution-2--netlify-recommandé---gratuit)
5. [Solution 3 : Vercel](#solution-3--vercel)
6. [Solution 4 : GitHub Pages](#solution-4--github-pages)
7. [Configuration du Chatbot](#configuration-du-chatbot)
8. [Configuration DNS](#configuration-dns)
9. [SSL/HTTPS](#sslhttps)
10. [Maintenance](#maintenance)

---

## 📊 Vue d'ensemble

**Site actuel** : https://noia.erelys.fr  
**Repo GitHub** : https://github.com/apps-ia/QG_NOIA  
**Type** : Application web statique + Chatbot IA

### Structure du projet
```
QG_NOIA/
├── index.html              # Page d'accueil publique
├── telechargement.html     # Page de téléchargement
├── qg/                     # Espace protégé
│   ├── login.html          # Authentification
│   ├── index.html          # Dashboard QG
│   ├── logout.html         # Déconnexion
│   ├── Data/               # Données de veille
│   └── chatbot/            # 🤖 Chatbot NOIA Assistant
│       ├── assistant.html
│       ├── chat-api.js
│       ├── config.js
│       └── knowledge-base.json
├── scripts/                # Scripts utilitaires
├── config/                 # Configuration
└── archives/               # Archives
```

---

## ✅ Prérequis

### Fichiers à préparer
- [ ] Code source depuis GitHub (déjà cloné)
- [ ] Clé API OpenAI ([obtenir ici](https://platform.openai.com/api-keys))
- [ ] Accès au domaine `noia.erelys.fr`

### Comptes nécessaires (selon solution choisie)
- [ ] Compte OVH (Solution 1)
- [ ] Compte Netlify (Solution 2 - recommandé)
- [ ] Compte Vercel (Solution 3)
- [ ] Compte GitHub (Solution 4)

---

## 🏢 Solution 1 : Déploiement sur OVH

### 1.1. Préparer l'hébergement OVH

**Type d'hébergement recommandé** : OVH Web Cloud (Perso ou Pro)

#### Connexion FTP
```bash
# Informations de connexion (depuis Manager OVH)
Host: ftp.cluster0XX.hosting.ovh.net
Username: votrelogin
Password: votremotdepasse
Port: 21 (FTP) ou 22 (SFTP)
```

### 1.2. Déployer via FTP

**Option A : FileZilla (Interface graphique)**
1. Télécharger FileZilla : https://filezilla-project.org/
2. Se connecter avec les identifiants OVH
3. Glisser-déposer tous les fichiers du projet vers `/www/`

**Option B : Ligne de commande**
```bash
# Depuis votre ordinateur local
cd /home/user/noia-site-final-github

# Installer lftp si nécessaire
# sudo apt-get install lftp  # Linux
# brew install lftp          # macOS

# Upload via FTP
lftp -u votrelogin,votremotdepasse ftp.cluster0XX.hosting.ovh.net << EOF
cd www
mirror -R --exclude .git/ .
bye
EOF
```

### 1.3. Configuration Apache sur OVH

Créer/modifier `.htaccess` dans `/www/` :

```apache
# Activation HTTPS
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Protection du dossier /qg/
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteCond %{REQUEST_URI} ^/qg/
    RewriteCond %{REQUEST_URI} !^/qg/login\.html
    RewriteCond %{HTTP_COOKIE} !noia_session=
    RewriteRule ^(.*)$ /qg/login.html [R=302,L]
</IfModule>

# Protection des fichiers sensibles
<FilesMatch "\.(env|git|md|sh|bat)$">
    Order allow,deny
    Deny from all
</FilesMatch>

# Compression GZIP
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript
</IfModule>

# Cache navigateur
<IfModule mod_expires.c>
    ExpiresActive On
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
    ExpiresByType image/gif "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType application/javascript "access plus 1 month"
</IfModule>
```

### 1.4. Coûts OVH

| Offre | Prix | Trafic | Recommandé |
|-------|------|--------|------------|
| **Perso** | ~3€/mois | Illimité | ✅ Petit trafic |
| **Pro** | ~7€/mois | Illimité | ✅ Moyen trafic |
| **Performance** | ~12€/mois | Illimité | Pour forte charge |

---

## 🌟 Solution 2 : Netlify (Recommandé - Gratuit)

### 2.1. Pourquoi Netlify ?

✅ **Gratuit** pour usage personnel/professionnel  
✅ **SSL automatique** (HTTPS)  
✅ **CDN global** (site ultra rapide)  
✅ **Déploiement Git** (auto-deploy à chaque commit)  
✅ **Domaine personnalisé** gratuit  
✅ **Redirections** et règles avancées  

### 2.2. Déployer sur Netlify

#### Méthode 1 : Via GitHub (Recommandé)

1. **Aller sur** : https://app.netlify.com/
2. **S'inscrire** avec GitHub
3. **"Add new site" → "Import an existing project"**
4. **Sélectionner** : `apps-ia/QG_NOIA`
5. **Configuration** :
   ```
   Build command: [laisser vide]
   Publish directory: .
   ```
6. **Deploy site** 🚀

#### Méthode 2 : Drag & Drop

1. Aller sur https://app.netlify.com/drop
2. Glisser-déposer le dossier `noia-site-final-github/`
3. Site déployé instantanément !

### 2.3. Configuration Netlify

Créer `netlify.toml` à la racine :

```toml
[build]
  publish = "."

[[redirects]]
  from = "/qg/*"
  to = "/qg/login.html"
  status = 302
  conditions = {Cookie = ["!noia_session"]}

[[redirects]]
  from = "/qg/login.html"
  to = "/qg/login.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    X-XSS-Protection = "1; mode=block"
    Referrer-Policy = "strict-origin-when-cross-origin"

[[headers]]
  for = "/qg/chatbot/*"
  [headers.values]
    Cache-Control = "public, max-age=3600"
```

### 2.4. Domaine personnalisé sur Netlify

1. **Dans Netlify** : "Domain settings" → "Add custom domain"
2. **Entrer** : `noia.erelys.fr`
3. **Chez votre registrar** (OVH, Gandi, etc.) :
   ```
   Type: CNAME
   Name: noia
   Value: [votre-site].netlify.app
   ```
4. **SSL** : Automatique (Let's Encrypt) 🔒

---

## ⚡ Solution 3 : Vercel

### 3.1. Déploiement Vercel

```bash
# Installer Vercel CLI
npm install -g vercel

# Se connecter
vercel login

# Déployer
cd /home/user/noia-site-final-github
vercel --prod
```

### 3.2. Configuration Vercel

Créer `vercel.json` :

```json
{
  "version": 2,
  "routes": [
    {
      "src": "/qg/(.*)",
      "dest": "/qg/login.html",
      "headers": {
        "Cache-Control": "no-cache"
      }
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        }
      ]
    }
  ]
}
```

---

## 📄 Solution 4 : GitHub Pages

### 4.1. Activer GitHub Pages

1. **Repo GitHub** → Settings → Pages
2. **Source** : `Deploy from a branch`
3. **Branch** : `main` / folder : `/ (root)`
4. **Save**

URL : `https://apps-ia.github.io/QG_NOIA/`

### 4.2. Domaine personnalisé

1. **Dans GitHub Pages** : Custom domain → `noia.erelys.fr`
2. **DNS** :
   ```
   Type: CNAME
   Name: noia
   Value: apps-ia.github.io
   ```

---

## 🤖 Configuration du Chatbot

### Étape 1 : Clé API OpenAI

1. **Créer un compte** : https://platform.openai.com/signup
2. **Ajouter des crédits** : $5 minimum (≈ 1 000 000 tokens)
3. **Créer une clé** : https://platform.openai.com/api-keys
   - Name : `NOIA Chatbot`
   - Copier la clé : `sk-proj-xxxxx...`

### Étape 2 : Configuration du fichier

**Éditer** : `qg/chatbot/config.js`

```javascript
const CHATBOT_CONFIG = {
  api: {
    directMode: true,  // true = clé directe, false = proxy
    proxyUrl: '',      // Laisser vide si directMode = true
    openaiKey: 'sk-proj-VOTRE_CLE_ICI',  // ⚠️ Remplacer
    model: 'gpt-4o-mini',
    maxTokens: 1000,
    temperature: 0.7
  },
  // ... reste de la config
};
```

### Étape 3 : Sécurité (Optionnel mais recommandé)

**Option A : Proxy Node.js** (pour cacher la clé)

```bash
cd qg/chatbot
npm install
node proxy-server.js
```

Puis dans `config.js` :
```javascript
directMode: false,
proxyUrl: 'https://votre-proxy.herokuapp.com/api/chat',
openaiKey: '',
```

**Option B : Variables d'environnement (Netlify/Vercel)**

1. Dans Netlify/Vercel : Environment variables
2. Ajouter : `OPENAI_API_KEY = sk-proj-xxxxx...`
3. Créer `qg/chatbot/api.js` (fonction serverless)

---

## 🌐 Configuration DNS

### Pour OVH

**Manager OVH** → Zone DNS → Modifier

```
Type: A
Sous-domaine: noia
Cible: [IP de votre serveur]
TTL: 3600
```

### Pour Netlify/Vercel/GitHub Pages

```
Type: CNAME
Sous-domaine: noia
Cible: [votre-site].netlify.app (ou vercel.app ou github.io)
TTL: 3600
```

### Vérification

```bash
# Tester la résolution DNS
nslookup noia.erelys.fr

# Tester l'accès HTTP
curl -I https://noia.erelys.fr
```

---

## 🔒 SSL/HTTPS

### OVH
1. Manager OVH → SSL/TLS
2. Commander SSL gratuit (Let's Encrypt)
3. Installation automatique

### Netlify/Vercel/GitHub Pages
✅ **Automatique** - SSL gratuit inclus !

---

## 🛠️ Maintenance

### Mises à jour

```bash
# Récupérer les dernières modifications
cd /home/user/noia-site-final-github
git pull origin main

# Si Netlify/Vercel : déploiement automatique
# Si OVH : re-upload via FTP
```

### Surveillance

- **Uptime** : https://uptimerobot.com/ (gratuit)
- **Analytics** : Google Analytics ou Plausible
- **Erreurs** : Netlify/Vercel logs

### Sauvegardes

```bash
# Backup automatique via Git
git commit -am "Backup $(date +%Y-%m-%d)"
git push origin main
```

---

## 📊 Comparatif des solutions

| Critère | OVH | Netlify | Vercel | GitHub Pages |
|---------|-----|---------|--------|--------------|
| **Prix** | ~3-7€/mois | Gratuit | Gratuit | Gratuit |
| **SSL** | Manuelle | Auto ✅ | Auto ✅ | Auto ✅ |
| **CDN** | Non | Oui ✅ | Oui ✅ | Oui ✅ |
| **Deploy Git** | Non | Oui ✅ | Oui ✅ | Oui ✅ |
| **Domaine custom** | Inclus | Gratuit | Gratuit | Gratuit |
| **Support** | Email | Community | Community | Community |
| **Complexité** | 🟡 Moyenne | 🟢 Facile | 🟢 Facile | 🟢 Facile |
| **Recommandé** | Si déjà client OVH | ✅ **OUI** | ✅ OUI | Limité |

---

## 🎯 Recommandation finale

### 🏆 **Netlify** (Solution idéale)

**Pourquoi ?**
- ✅ Gratuit pour toujours
- ✅ SSL automatique
- ✅ Déploiement Git (push = deploy)
- ✅ CDN ultra rapide
- ✅ Zéro configuration serveur
- ✅ Environnement variables (pour clé API)

**Temps de déploiement** : 5 minutes chrono ! ⏱️

---

## 📞 Support

- **Documentation** : Voir `README.md`
- **Chatbot** : Voir `qg/chatbot/README.md`
- **Issues** : https://github.com/apps-ia/QG_NOIA/issues

---

**© 2025 NOIA Collectivités - Tous droits réservés**
