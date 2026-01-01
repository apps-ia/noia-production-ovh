# QG NOIA - Espace NOIA_SGM

**NOIA Collectivités** - L'intelligence administrative au service du temps public

Application web pour le Secrétaire Général de Mairie numérique : tableau de bord personnel avec veille, accès aux GPT NOIA, gestion documentaire, notes et to-do.

## 📁 Structure du projet

```
QG_NOIA/
├── index.html                      # 🏠 Page d'accueil publique (landing page)
├── qg/                             # 🔐 Répertoire protégé par authentification
│   ├── login.html                  # 🔑 Page de connexion
│   ├── index.html                  # 🛡️ Dashboard QG NOIA (protégé)
│   └── Data/
│       └── infos_du_jour.json      # 📊 Données de veille quotidienne
├── AUTHENTICATION_SIMPLE.md        # 📘 Documentation authentification simple
├── .htpasswd.example               # Exemple fichier authentification Apache
├── www.403.html                    # Page d'erreur 403
├── apache-vhost.conf.example       # Configuration Apache VirtualHost
└── SOLUTION_503_CLOUDFRONT.md      # Documentation correction erreur 503
```

## 🚀 Déploiement

### Prérequis

- Serveur web (Apache, Nginx, ou simple serveur HTTP)
- Accès FTP/SSH au serveur
- Domaine configuré (noia.erelys.fr)

### ✨ Méthode 1 : Authentification Simple (Recommandée)

**🎯 Aucune configuration serveur requise !**

1. **Téléverser les fichiers** sur le serveur dans `/home/azcnsra/noia/`

2. **Modifier les identifiants** dans `qg/login.html` (lignes 54-58) :
   ```javascript
   const VALID_CREDENTIALS = [
     { username: "noia", password: "NOIA2025!" },
     { username: "nora", password: "Admin123!" },
     // Ajoutez vos utilisateurs ici
   ];
   ```

3. **Configurer le DNS** :
   - Créez un enregistrement A pointant `noia.erelys.fr` vers l'IP de votre VPS
   - **Ne pas utiliser de CNAME vers CloudFront**

4. **Installer un certificat SSL** (recommandé) :
   ```bash
   sudo certbot --apache -d noia.erelys.fr
   ```

5. **C'est tout !** Accédez à `https://noia.erelys.fr/qg/`

📖 **Documentation complète** : [AUTHENTICATION_SIMPLE.md](./AUTHENTICATION_SIMPLE.md)

---

### 🔒 Méthode 2 : Authentification Apache (.htaccess)

**Pour une sécurité maximale avec authentification serveur**

1. **Téléverser les fichiers** sur le serveur dans `/home/azcnsra/noia/`

2. **Créer le fichier .htaccess** dans `/home/azcnsra/noia/qg/` :
   ```apache
   AuthType Basic
   AuthName "Espace réservé NOIA"
   AuthUserFile /home/azcnsra/noia/.htpasswd
   Require valid-user
   ```

3. **Créer le fichier .htpasswd** :
   ```bash
   htpasswd -c /home/azcnsra/noia/.htpasswd votre_utilisateur
   ```
   Ou utilisez un [générateur en ligne](https://hostingcanada.org/htpasswd-generator/)

4. **Définir les permissions** :
   ```bash
   chmod 644 /home/azcnsra/noia/qg/.htaccess
   chmod 644 /home/azcnsra/noia/.htpasswd
   chmod 755 /home/azcnsra/noia/qg
   ```

5. **Configurer Apache** :
   - Copiez `apache-vhost.conf.example` dans `/etc/apache2/sites-available/noia.conf`
   - Activez le site : `sudo a2ensite noia.conf`
   - Activez les modules :
     ```bash
     sudo a2enmod rewrite auth_basic ssl
     sudo systemctl restart apache2
     ```

6. **Configurer le DNS** et **installer SSL** (voir Méthode 1)

## 🔧 Gestion des utilisateurs

### Méthode Simple (JavaScript)

Éditez `qg/login.html` et modifiez la section `VALID_CREDENTIALS` :

```javascript
const VALID_CREDENTIALS = [
  { username: "noia", password: "NOIA2025!" },
  { username: "nora", password: "Admin123!" },
  { username: "nouveau_user", password: "MotDePasse123!" },
];
```

**💡 Conseils** :
- Utilisez des mots de passe forts (12+ caractères)
- Changez les mots de passe par défaut
- Sauvegardez le fichier après modification

### Méthode Apache (.htaccess)

```bash
# Créer un nouvel utilisateur (remplace le fichier)
htpasswd -c /home/azcnsra/noia/.htpasswd username

# Ajouter un utilisateur (conserve les utilisateurs existants)
htpasswd /home/azcnsra/noia/.htpasswd username

# Supprimer un utilisateur
htpasswd -D /home/azcnsra/noia/.htpasswd username
```

## 🔄 Gestion de session

### Session active détectée

Si vous voyez le message "Vous êtes déjà connecté" sur la page de connexion :
- **Option 1** : Cliquez sur **"Continuer"** pour accéder directement au dashboard
- **Option 2** : Cliquez sur **"Se déconnecter"** pour effacer la session et vous reconnecter avec un autre compte

### Effacer une session manuellement

Plusieurs méthodes :

1. **Via le bouton de déconnexion** (sur le dashboard) : Cliquez sur "🚪 Déconnexion" en haut à droite
2. **Via la page de logout** : Accédez à `/qg/logout.html`
3. **Via la page d'accueil** : Cliquez sur "Effacer ma session" sur la landing page
4. **Via la console navigateur** (F12) :
   ```javascript
   localStorage.removeItem("noia_session")
   ```

### Durée de session

- **Avec "Se souvenir de moi" coché** : 7 jours
- **Sans cocher** : 24 heures
- La session expire automatiquement après cette durée

---

## 🐛 Dépannage

### Erreur 503 CloudFront

Si vous rencontrez une erreur 503 avec mention de CloudFront/Lambda :
- **Cause** : Mauvaise configuration DNS (CNAME vers CloudFront au lieu d'un enregistrement A vers le VPS)
- **Solution** : Consultez [SOLUTION_503_CLOUDFRONT.md](./SOLUTION_503_CLOUDFRONT.md)

### Erreur 500 Internal Server Error

- Vérifiez les permissions des fichiers `.htaccess` et `.htpasswd` (644)
- Vérifiez le chemin dans `AuthUserFile` dans `.htaccess`
- Consultez les logs Apache : `sudo tail -f /var/log/apache2/error.log`
- Assurez-vous que `AllowOverride AuthConfig` est activé dans la configuration Apache

### Redirection automatique vers le dashboard

Si vous êtes redirigé automatiquement sans voir la page de connexion :
- C'est normal : une session valide existe déjà
- Pour vous reconnecter avec un autre compte :
  1. Cliquez sur le bouton "Se déconnecter" qui apparaît brièvement
  2. Ou allez sur `/qg/logout.html` pour effacer la session
  3. Ou utilisez le lien "Effacer ma session" sur la page d'accueil

### Authentification refusée en boucle

- Vérifiez que vous utilisez les bons identifiants (casse importante)
- Ouvrez la console du navigateur (F12) pour voir les erreurs
- Vérifiez que JavaScript est activé
- Effacez le localStorage via `/qg/logout.html`
- Vérifiez que vous avez bien modifié `qg/login.html`

### Authentification refusée (Méthode Apache)

- Vérifiez que le fichier `.htpasswd` existe à l'emplacement spécifié
- Vérifiez que le mot de passe est correctement chiffré dans `.htpasswd`
- Régénérez l'utilisateur avec `htpasswd`
- Vérifiez les logs Apache pour plus de détails

### Vérifier la configuration DNS

```bash
# Vérifier où pointe le domaine
nslookup noia.erelys.fr

# Vérifier l'IP du VPS
curl ifconfig.me
```

## 📊 Fonctionnalités

- **Dashboard personnalisé** : Vue d'ensemble de l'activité quotidienne
- **Veille quotidienne** : Infos RH, Finances, Urbanisme, Numérique, Élus
- **Accès aux GPT NOIA** : RH, Finances, Juridique, Urbanisme, Numérique
- **Gestion documentaire** : Liens vers bases documentaires
- **Notes rapides** : Stockage local des notes
- **To-Do avec pièces jointes** : Gestion des tâches avec jusqu'à 3 fichiers
- **Archives** : Archivage des tâches terminées
- **Catalogue formations** : Espace dédié aux formations NOIA

## 🔐 Sécurité

### Méthode Simple (JavaScript)
- ✅ Authentification côté client avec session localStorage
- ✅ Interface moderne et intuitive
- ✅ Gestion de session avec expiration automatique
- ⚠️ Adapté pour usage interne/personnel
- 🔒 **Recommandé** : HTTPS obligatoire + mots de passe forts

### Méthode Apache (.htaccess)
- ✅ Authentification serveur (plus sécurisée)
- ✅ Protection native Apache
- ✅ Adapté pour données sensibles
- 🔒 **Recommandé** : HTTPS + certificat SSL (Let's Encrypt)

**Sécurité générale** :
- Données stockées localement dans le navigateur (localStorage)
- Désactivation du listing des répertoires
- Changez les mots de passe par défaut
- Utilisez HTTPS (Let's Encrypt gratuit)

## 📝 Mise à jour des données de veille

Pour mettre à jour les informations quotidiennes, modifiez le fichier :
```
qg/Data/infos_du_jour.json
```

Format :
```json
{
  "date": "Lundi 10 novembre 2025",
  "sections": {
    "Ressources humaines": {
      "tag": "FPT",
      "items": ["Item 1", "Item 2"],
      "link": "#"
    }
  }
}
```

## 🌐 Accès

| URL | Contenu | Protection |
|-----|---------|-----------|
| `https://noia.erelys.fr/` | Page d'accueil publique | ❌ Public |
| `https://noia.erelys.fr/qg/login.html` | Page de connexion | ❌ Public |
| `https://noia.erelys.fr/qg/` | Dashboard QG NOIA | ✅ **Protégé** |

### 🛡️ Sécurité des accès

- **`/` (racine)** : Landing page simple et publique - aucune donnée sensible
- **`/qg/login.html`** : Page de connexion publique - formulaire d'authentification
- **`/qg/index.html`** : Dashboard protégé - redirection automatique vers login si non authentifié
- **`/qg/Data/`** : Données de veille - accessibles après authentification uniquement

### 🔑 Identifiants par défaut (Méthode Simple)

| Utilisateur | Mot de passe |
|-------------|--------------|
| `noia` | `NOIA2025!` |
| `nora` | `Admin123!` |

⚠️ **IMPORTANT** : Changez ces mots de passe dans `qg/login.html` avant mise en production !

## 📧 Support

Pour toute question concernant l'hébergement OVH ou la configuration DNS, contactez le support OVH ou votre administrateur système.

## 📄 Licence

© 2025 NOIA Collectivités - Tous droits réservés
