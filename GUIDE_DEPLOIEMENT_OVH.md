# 🚀 GUIDE DE DÉPLOIEMENT OVH - NOIA COLLECTIVITÉS

**Version Production - Optimisée pour OVH**  
**Date** : 1er janvier 2026

---

## 📋 CONTENU DE CE DOSSIER

Ce dossier contient **uniquement les fichiers essentiels** pour la production :

✅ **Fichiers HTML** : Pages publiques et espace QG  
✅ **Chatbot IA** : Assistant NOIA complet (qg/chatbot/)  
✅ **Configuration** : .htaccess optimisé pour Apache  
✅ **Scripts** : Utilitaires de déploiement  
✅ **Documentation** : Guides de référence  

❌ **Exclus** : Archives, fichiers temporaires, node_modules

---

## 🏗️ STRUCTURE DU DOSSIER

```
noia-production-ovh/
│
├── index.html              # Page d'accueil publique ✅
├── telechargement.html     # Page téléchargement ✅
├── www.403.html            # Page erreur 403 ✅
│
├── .htaccess               # Configuration Apache ⚙️
├── .htpasswd.example       # Exemple authentification
├── apache-vhost.conf.example
│
├── qg/                     # Espace protégé (Dashboard) 🔒
│   ├── login.html          # Page de connexion
│   ├── index.html          # Dashboard QG
│   ├── logout.html         # Déconnexion
│   │
│   ├── chatbot/            # 🤖 CHATBOT NOIA ASSISTANT
│   │   ├── assistant.html
│   │   ├── chat-api.js
│   │   ├── config.js       # ⚠️ À CONFIGURER (clé API OpenAI)
│   │   ├── knowledge-base.json
│   │   ├── proxy-server.example.js
│   │   ├── package.json
│   │   └── README.md
│   │
│   └── Data/               # Données de veille
│       ├── infos_du_jour.json
│       └── onedrive_config.json
│
├── scripts/                # Scripts utilitaires
├── config/                 # Configuration
│
├── README.md               # Documentation générale
├── DEPLOIEMENT_COMPLET.md  # Guide hébergement complet
└── DEMARRAGE_RAPIDE.md     # Guide démarrage rapide
```

**📊 Total** : ~30 fichiers, 6 répertoires

---

## 🚀 DÉPLOIEMENT SUR OVH (ÉTAPE PAR ÉTAPE)

### PRÉREQUIS

1. **Hébergement OVH actif**
   - Offre Perso (3€/mois) ou Pro (7€/mois) minimum
   - SSH/FTP activé
   - SSL Let's Encrypt disponible

2. **Accès FTP/SSH**
   - Host : `ftp.cluster0XX.hosting.ovh.net`
   - Username : [depuis Manager OVH]
   - Password : [depuis Manager OVH]

3. **Domaine configuré**
   - `noia.erelys.fr` pointé vers l'hébergement OVH

4. **Clé API OpenAI** (pour le chatbot)
   - Obtenir sur : https://platform.openai.com/api-keys

---

## 📤 MÉTHODE 1 : UPLOAD FTP (RECOMMANDÉ)

### Avec FileZilla (Interface graphique)

#### Étape 1 : Télécharger FileZilla
```
https://filezilla-project.org/
```

#### Étape 2 : Se connecter à OVH

1. Ouvrir FileZilla
2. **Hôte** : `ftp.cluster0XX.hosting.ovh.net` (remplacer XX par votre cluster)
3. **Identifiant** : [depuis Manager OVH → Hébergements → FTP-SSH]
4. **Mot de passe** : [depuis Manager OVH]
5. **Port** : `21` (FTP) ou `22` (SFTP)
6. Cliquer sur **"Connexion rapide"**

#### Étape 3 : Uploader les fichiers

1. **Côté local** (gauche) : Naviguer vers `/home/user/noia-production-ovh/`
2. **Côté distant** (droite) : Naviguer vers `/www/`
3. **Sélectionner tous les fichiers** du dossier local
4. **Glisser-déposer** vers le dossier `/www/`
5. Attendre la fin du transfert (quelques minutes)

#### Étape 4 : Vérifier les permissions

Dans FileZilla (côté serveur), faire clic droit sur les fichiers :
- **Fichiers** : Permissions `644` (rw-r--r--)
- **Dossiers** : Permissions `755` (rwxr-xr-x)

---

## 📤 MÉTHODE 2 : UPLOAD SSH/SCP (AVANCÉ)

### Via ligne de commande

```bash
# 1. Se placer dans le dossier
cd /home/user/noia-production-ovh

# 2. Compresser les fichiers (optionnel mais plus rapide)
tar -czf noia-production.tar.gz .

# 3. Uploader via SCP
scp -P 22 noia-production.tar.gz votrelogin@ftp.cluster0XX.hosting.ovh.net:/home/votrelogin/www/

# 4. Se connecter en SSH
ssh votrelogin@ssh.cluster0XX.hosting.ovh.net

# 5. Décompresser sur le serveur
cd www
tar -xzf noia-production.tar.gz
rm noia-production.tar.gz

# 6. Vérifier les permissions
chmod 644 *.html *.md
chmod 755 qg/ scripts/ config/
chmod 644 qg/*.html qg/chatbot/*
```

---

## ⚙️ CONFIGURATION POST-DÉPLOIEMENT

### 1. Configurer le Chatbot (OBLIGATOIRE)

#### Éditer `qg/chatbot/config.js` :

**Via FileZilla** :
1. Télécharger le fichier `qg/chatbot/config.js` depuis le serveur
2. Ouvrir avec un éditeur de texte (Notepad++, Sublime Text, VS Code)
3. Ligne ~14, remplacer :
   ```javascript
   openaiKey: '',  // ← Vide
   ```
   Par :
   ```javascript
   openaiKey: 'sk-proj-VOTRE_CLE_API_OPENAI',  // ← Votre clé
   ```
4. Sauvegarder et ré-uploader sur le serveur

**Via SSH** :
```bash
ssh votrelogin@ssh.cluster0XX.hosting.ovh.net
cd www/qg/chatbot
nano config.js

# Modifier la ligne openaiKey
# Sauvegarder : Ctrl+O puis Enter
# Quitter : Ctrl+X
```

### 2. Activer SSL/HTTPS (OBLIGATOIRE)

#### Dans Manager OVH :

1. Aller sur : https://www.ovh.com/manager/web/
2. **Hébergements** → Sélectionner votre hébergement
3. **SSL** → **Commander un certificat SSL**
4. Sélectionner **"SSL gratuit (Let's Encrypt)"**
5. Valider
6. Attendre 15-30 minutes pour l'activation

#### Vérification :
```bash
# Tester l'accès HTTPS
curl -I https://noia.erelys.fr
# Doit retourner : HTTP/2 200
```

### 3. Configurer le domaine `noia.erelys.fr`

#### Dans Manager OVH (Zone DNS) :

1. **Domaines** → Sélectionner `erelys.fr`
2. **Zone DNS** → **Ajouter une entrée**
3. **Type** : `A` (ou `CNAME` selon configuration)
4. **Sous-domaine** : `noia`
5. **Cible** : [IP de votre hébergement]
   - Trouver l'IP : Manager OVH → Hébergements → Informations générales
6. **TTL** : `3600` (1 heure)
7. **Valider**

#### Propagation DNS :
Attendre 1-24 heures pour propagation complète.

**Vérification** :
```bash
nslookup noia.erelys.fr
# Doit retourner l'IP de votre hébergement OVH
```

### 4. Modifier les identifiants de connexion (RECOMMANDÉ)

#### Éditer `qg/login.html` :

Ligne ~54-58, modifier les identifiants par défaut :

```javascript
const VALID_CREDENTIALS = [
  { username: "noia", password: "NOIA2025!" },      // ← À CHANGER
  { username: "nora", password: "Admin123!" },      // ← À CHANGER
  // Ajoutez vos utilisateurs ici
];
```

**⚠️ IMPORTANT** : Changez ces identifiants avant la mise en production !

### 5. Authentification Apache (OPTIONNEL - PLUS SÉCURISÉ)

Pour une sécurité renforcée, activez l'authentification Apache :

#### Générer le fichier `.htpasswd` :

**Via SSH** :
```bash
ssh votrelogin@ssh.cluster0XX.hosting.ovh.net
cd www

# Créer le fichier .htpasswd avec l'utilisateur "noia"
htpasswd -c .htpasswd noia
# Entrer le mot de passe (2 fois)

# Ajouter d'autres utilisateurs (sans -c)
htpasswd .htpasswd nora
```

#### Activer dans `.htaccess` :

Décommenter les lignes 35-45 dans `.htaccess` et modifier le chemin :

```apache
<Files "qg/*">
    AuthType Basic
    AuthName "Espace QG NOIA - Accès Restreint"
    AuthUserFile /home/votrelogin/www/.htpasswd
    Require valid-user
</Files>
```

---

## ✅ VÉRIFICATION POST-DÉPLOIEMENT

### Checklist

- [ ] Fichiers uploadés sur OVH (`/www/`)
- [ ] Permissions correctes (644 pour fichiers, 755 pour dossiers)
- [ ] `.htaccess` actif et fonctionnel
- [ ] SSL/HTTPS activé (cadenas vert 🔒)
- [ ] Domaine `noia.erelys.fr` accessible
- [ ] Page d'accueil affichée : https://noia.erelys.fr
- [ ] Page login accessible : https://noia.erelys.fr/qg/login.html
- [ ] Connexion QG fonctionnelle (test avec identifiants)
- [ ] Chatbot accessible : https://noia.erelys.fr/qg/chatbot/assistant.html
- [ ] Clé API OpenAI configurée dans `config.js`
- [ ] Chatbot répond aux questions (test avec une question simple)

### Tests Manuels

#### 1. Test de la page d'accueil
```bash
curl -I https://noia.erelys.fr
# Doit retourner : HTTP/2 200
```

#### 2. Test de redirection HTTPS
```bash
curl -I http://noia.erelys.fr
# Doit retourner : HTTP/2 301 (redirection vers HTTPS)
```

#### 3. Test du chatbot
1. Ouvrir : https://noia.erelys.fr/qg/chatbot/assistant.html
2. Poser une question : "Bonjour, comment recruter un agent ?"
3. Vérifier que le chatbot répond

#### 4. Test de la protection des fichiers sensibles
```bash
curl -I https://noia.erelys.fr/.env
# Doit retourner : HTTP/2 403 Forbidden
```

---

## 🐛 DÉPANNAGE

### Problème 1 : Erreur 500 (Internal Server Error)

**Cause** : Erreur dans `.htaccess`

**Solution** :
1. Se connecter en FTP
2. Renommer `.htaccess` en `.htaccess.bak`
3. Retester le site
4. Si ça fonctionne, corriger `.htaccess` ligne par ligne

### Problème 2 : Erreur 403 (Forbidden)

**Cause** : Permissions incorrectes

**Solution** :
```bash
# Via SSH
ssh votrelogin@ssh.cluster0XX.hosting.ovh.net
cd www
chmod -R 755 .
find . -type f -exec chmod 644 {} \;
find . -type d -exec chmod 755 {} \;
```

### Problème 3 : SSL non actif

**Cause** : SSL pas encore généré ou propagé

**Solution** :
1. Attendre 15-30 minutes après commande SSL
2. Vider le cache navigateur (Ctrl+Shift+R)
3. Tester avec : https://www.ssllabs.com/ssltest/

### Problème 4 : Chatbot ne répond pas

**Cause** : Clé API OpenAI manquante ou invalide

**Solution** :
1. Vérifier `qg/chatbot/config.js`
2. Vérifier la clé sur : https://platform.openai.com/api-keys
3. Vérifier les crédits OpenAI (minimum 5€)
4. Ouvrir la console du navigateur (F12) pour voir les erreurs

### Problème 5 : DNS non résolu

**Cause** : Propagation DNS en cours

**Solution** :
1. Attendre 1-24 heures
2. Vider le cache DNS local :
   ```bash
   # Windows
   ipconfig /flushdns
   
   # macOS/Linux
   sudo killall -HUP mDNSResponder
   ```
3. Tester avec : https://dnschecker.org/

---

## 📊 MAINTENANCE

### Mises à jour

#### Via Git + FTP :
```bash
# 1. Récupérer les dernières modifications depuis GitHub
cd /home/user/noia-production-ovh
git pull origin main

# 2. Re-uploader via FileZilla
# Sélectionner uniquement les fichiers modifiés
```

#### Logs Apache :
```bash
# Via SSH
ssh votrelogin@ssh.cluster0XX.hosting.ovh.net
tail -f ~/logs/noia.erelys.fr.access.log
tail -f ~/logs/noia.erelys.fr.error.log
```

### Sauvegardes

#### Automatique (OVH) :
- OVH effectue des sauvegardes quotidiennes
- Restauration depuis Manager OVH → FTP-SSH → Restaurer une sauvegarde

#### Manuelle :
```bash
# Via SSH
ssh votrelogin@ssh.cluster0XX.hosting.ovh.net
cd www
tar -czf noia-backup-$(date +%Y%m%d).tar.gz .
```

---

## 💰 COÛTS OVH

| Offre | Prix | Stockage | Trafic | Recommandé |
|-------|------|----------|--------|------------|
| **Perso** | 2.99€/mois HT | 100 GB | Illimité | ✅ Petit site |
| **Pro** | 6.99€/mois HT | 250 GB | Illimité | ✅ Site moyen |
| **Performance** | 11.99€/mois HT | 500 GB | Illimité | Site avec fort trafic |

**+ Coûts additionnels** :
- **SSL Let's Encrypt** : Gratuit ✅
- **Domaine .fr** : ~8€/an
- **API OpenAI** : 5-50€/mois selon usage

**TOTAL** : **~10-70€/mois** (hébergement + API)

---

## 📞 SUPPORT

### OVH
- **Manager** : https://www.ovh.com/manager/web/
- **Support** : https://www.ovh.com/fr/support/
- **Guides** : https://docs.ovh.com/fr/hosting/

### NOIA Collectivités
- **Email** : support@noia.erelys.fr
- **Documentation** : Voir `README.md` et `DEPLOIEMENT_COMPLET.md`

---

## 🎯 CHECKLIST FINALE

- [ ] Hébergement OVH actif
- [ ] Accès FTP/SSH obtenus
- [ ] Fichiers uploadés sur `/www/`
- [ ] `.htaccess` configuré et actif
- [ ] SSL/HTTPS activé
- [ ] Domaine `noia.erelys.fr` configuré et résolu
- [ ] Clé API OpenAI configurée dans `config.js`
- [ ] Identifiants de connexion modifiés dans `login.html`
- [ ] Site accessible : https://noia.erelys.fr
- [ ] QG accessible : https://noia.erelys.fr/qg/
- [ ] Chatbot fonctionnel et répond aux questions
- [ ] Tests de sécurité effectués (.env bloqué, etc.)
- [ ] Utilisateurs formés

---

## 🎉 FÉLICITATIONS !

Votre site NOIA Collectivités est maintenant **en ligne sur OVH** ! 🚀

**URLs de votre site** :
- 🌐 **Page d'accueil** : https://noia.erelys.fr
- 🔒 **Login QG** : https://noia.erelys.fr/qg/login.html
- 🤖 **Chatbot** : https://noia.erelys.fr/qg/chatbot/assistant.html

---

**© 2025 NOIA Collectivités**  
**Guide créé le 1er janvier 2026**
