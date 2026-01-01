# 🚀 Démarrage Ultra-Rapide - NOIA Assistant

## ⏱️ Déploiement en 5 minutes avec Netlify

### Étape 1 : Créer un compte Netlify (1 min)
1. Aller sur https://app.netlify.com/
2. Cliquer sur **"Sign up with GitHub"**
3. Autoriser Netlify à accéder à vos repos

### Étape 2 : Déployer le site (2 min)
1. Cliquer sur **"Add new site"** → **"Import an existing project"**
2. Sélectionner **GitHub** → Chercher **"QG_NOIA"**
3. Configuration :
   - **Build command** : [laisser vide]
   - **Publish directory** : `.` (point)
4. Cliquer sur **"Deploy site"** 🚀

✅ **Votre site est en ligne !**  
URL temporaire : `https://random-name-123456.netlify.app`

### Étape 3 : Configurer le domaine personnalisé (2 min)
1. Dans Netlify → **"Domain settings"**
2. **"Add custom domain"** → Entrer `noia.erelys.fr`
3. Chez votre registrar de domaine (OVH, Gandi, etc.) :
   - **Type** : CNAME
   - **Nom** : noia
   - **Valeur** : [copier depuis Netlify]
4. Attendre 5-10 minutes pour la propagation DNS

✅ **SSL automatique activé** 🔒

### Étape 4 : Configurer le chatbot (optionnel)
1. Obtenir une clé API OpenAI : https://platform.openai.com/api-keys
2. Dans le repo GitHub :
   - Ouvrir `qg/chatbot/config.js`
   - Remplacer `openaiKey: ''` par votre clé
   - Commit & Push
3. Netlify redéploie automatiquement ✨

---

## 📊 Résultat

✅ **Site principal** : https://noia.erelys.fr  
✅ **Login QG** : https://noia.erelys.fr/qg/login.html  
✅ **Chatbot** : https://noia.erelys.fr/qg/chatbot/assistant.html  
✅ **SSL/HTTPS** : Activé automatiquement  
✅ **CDN Global** : Site ultra-rapide  
✅ **Déploiement continu** : Chaque commit = mise à jour auto

---

## 💡 Alternative : Déployer sur OVH

Si vous préférez OVH (déjà client) :

### Via FTP (5 min)
1. **Télécharger FileZilla** : https://filezilla-project.org/
2. **Se connecter** :
   - Host : `ftp.cluster0XX.hosting.ovh.net`
   - Username : [depuis Manager OVH]
   - Password : [depuis Manager OVH]
   - Port : 21
3. **Glisser-déposer** tous les fichiers vers `/www/`
4. **Configurer le domaine** dans Manager OVH
5. **Activer SSL** : Manager OVH → SSL/TLS → Commander (gratuit)

---

## 🆘 Besoin d'aide ?

📖 **Guide complet** : Voir `DEPLOIEMENT_COMPLET.md`  
📖 **Documentation chatbot** : Voir `qg/chatbot/README.md`  
🐛 **Issues** : https://github.com/apps-ia/QG_NOIA/issues

---

## ✅ Checklist de déploiement

- [ ] Compte Netlify créé
- [ ] Site déployé sur Netlify
- [ ] Domaine personnalisé configuré
- [ ] DNS CNAME ajouté chez le registrar
- [ ] SSL vérifié (cadenas vert 🔒)
- [ ] Clé API OpenAI obtenue
- [ ] Clé API configurée dans `config.js`
- [ ] Chatbot testé
- [ ] Identifiants de connexion modifiés dans `qg/login.html`

---

**© 2025 NOIA Collectivités - Prêt pour la production ! 🎯**
