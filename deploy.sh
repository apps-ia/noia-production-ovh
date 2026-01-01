#!/bin/bash

# Script de déploiement pour QG NOIA sur VPS OVH
# Usage: ./deploy.sh [--check-only]

set -e

# Couleurs pour l'affichage
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SITE_ROOT="/home/azcnsra/noia"
HTPASSWD_FILE="$SITE_ROOT/.htpasswd"
HTACCESS_FILE="$SITE_ROOT/qg/.htaccess"
APACHE_CONF="/etc/apache2/sites-available/noia.conf"
DOMAIN="noia.erelys.fr"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  Déploiement QG NOIA - Configuration${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Fonction pour vérifier si une commande existe
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Mode vérification uniquement
CHECK_ONLY=false
if [[ "$1" == "--check-only" ]]; then
    CHECK_ONLY=true
    echo -e "${YELLOW}Mode vérification uniquement activé${NC}\n"
fi

# 1. Vérifications préliminaires
echo -e "${YELLOW}[1/7] Vérifications préliminaires...${NC}"

# Vérifier Apache
if command_exists apache2; then
    echo -e "${GREEN}✓ Apache est installé${NC}"
else
    echo -e "${RED}✗ Apache n'est pas installé${NC}"
    exit 1
fi

# Vérifier htpasswd
if command_exists htpasswd; then
    echo -e "${GREEN}✓ htpasswd est disponible${NC}"
else
    echo -e "${YELLOW}⚠ htpasswd n'est pas disponible (paquet apache2-utils requis)${NC}"
fi

# Vérifier les modules Apache requis
echo -e "\n${YELLOW}[2/7] Vérification des modules Apache...${NC}"
for mod in rewrite ssl auth_basic authz_user; do
    if apache2ctl -M 2>/dev/null | grep -q "${mod}_module"; then
        echo -e "${GREEN}✓ Module $mod activé${NC}"
    else
        echo -e "${YELLOW}⚠ Module $mod non activé${NC}"
        if [[ "$CHECK_ONLY" == false ]]; then
            read -p "Activer le module $mod ? (y/n) " -n 1 -r
            echo
            if [[ $REPLY =~ ^[Yy]$ ]]; then
                sudo a2enmod "$mod"
                echo -e "${GREEN}✓ Module $mod activé${NC}"
            fi
        fi
    fi
done

# 3. Vérifier la configuration DNS
echo -e "\n${YELLOW}[3/7] Vérification de la configuration DNS...${NC}"
DNS_IP=$(dig +short "$DOMAIN" | head -n1)
SERVER_IP=$(curl -s ifconfig.me)

if [[ -n "$DNS_IP" ]]; then
    echo -e "DNS pointe vers : ${BLUE}$DNS_IP${NC}"
    echo -e "IP du serveur : ${BLUE}$SERVER_IP${NC}"

    if [[ "$DNS_IP" == "$SERVER_IP" ]]; then
        echo -e "${GREEN}✓ La configuration DNS est correcte${NC}"
    else
        echo -e "${YELLOW}⚠ Le DNS ne pointe pas vers l'IP du serveur${NC}"
        echo -e "${YELLOW}  Action requise : Modifier l'enregistrement DNS chez OVH${NC}"
    fi
else
    echo -e "${RED}✗ Le domaine $DOMAIN ne résout pas${NC}"
fi

# 4. Créer la structure de répertoires
echo -e "\n${YELLOW}[4/7] Vérification de la structure de répertoires...${NC}"

if [[ "$CHECK_ONLY" == false ]]; then
    if [[ ! -d "$SITE_ROOT" ]]; then
        read -p "Le répertoire $SITE_ROOT n'existe pas. Le créer ? (y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            sudo mkdir -p "$SITE_ROOT/qg/Data"
            sudo chown -R www-data:www-data "$SITE_ROOT"
            echo -e "${GREEN}✓ Répertoire créé${NC}"
        fi
    else
        echo -e "${GREEN}✓ Répertoire existe${NC}"
    fi
else
    if [[ -d "$SITE_ROOT" ]]; then
        echo -e "${GREEN}✓ Répertoire $SITE_ROOT existe${NC}"
    else
        echo -e "${RED}✗ Répertoire $SITE_ROOT n'existe pas${NC}"
    fi
fi

# 5. Configurer l'authentification
echo -e "\n${YELLOW}[5/7] Configuration de l'authentification...${NC}"

if [[ -f "$HTPASSWD_FILE" ]]; then
    echo -e "${GREEN}✓ Fichier .htpasswd existe${NC}"
else
    echo -e "${YELLOW}⚠ Fichier .htpasswd n'existe pas${NC}"

    if [[ "$CHECK_ONLY" == false ]] && command_exists htpasswd; then
        read -p "Créer un utilisateur pour l'authentification ? (y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            read -p "Nom d'utilisateur : " USERNAME
            sudo htpasswd -c "$HTPASSWD_FILE" "$USERNAME"
            sudo chmod 644 "$HTPASSWD_FILE"
            echo -e "${GREEN}✓ Fichier .htpasswd créé${NC}"
        fi
    fi
fi

# Vérifier .htaccess
if [[ -f "$HTACCESS_FILE" ]]; then
    echo -e "${GREEN}✓ Fichier .htaccess existe${NC}"
else
    echo -e "${RED}✗ Fichier .htaccess n'existe pas${NC}"
fi

# 6. Configuration Apache VirtualHost
echo -e "\n${YELLOW}[6/7] Configuration Apache VirtualHost...${NC}"

if [[ -f "$APACHE_CONF" ]]; then
    echo -e "${GREEN}✓ Configuration VirtualHost existe${NC}"
else
    echo -e "${YELLOW}⚠ Configuration VirtualHost n'existe pas${NC}"

    if [[ "$CHECK_ONLY" == false ]]; then
        if [[ -f "apache-vhost.conf.example" ]]; then
            read -p "Copier apache-vhost.conf.example vers $APACHE_CONF ? (y/n) " -n 1 -r
            echo
            if [[ $REPLY =~ ^[Yy]$ ]]; then
                sudo cp apache-vhost.conf.example "$APACHE_CONF"
                sudo a2ensite noia.conf
                echo -e "${GREEN}✓ Configuration VirtualHost créée et activée${NC}"
            fi
        fi
    fi
fi

# 7. Vérifier les permissions
echo -e "\n${YELLOW}[7/7] Vérification des permissions...${NC}"

if [[ "$CHECK_ONLY" == false ]]; then
    if [[ -d "$SITE_ROOT" ]]; then
        sudo chmod 755 "$SITE_ROOT"
        sudo chmod 755 "$SITE_ROOT/qg" 2>/dev/null || true
        sudo chmod 644 "$HTACCESS_FILE" 2>/dev/null || true
        sudo chmod 644 "$HTPASSWD_FILE" 2>/dev/null || true
        echo -e "${GREEN}✓ Permissions définies${NC}"
    fi
fi

# Résumé
echo -e "\n${BLUE}========================================${NC}"
echo -e "${BLUE}  Résumé de la configuration${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

if [[ "$CHECK_ONLY" == false ]]; then
    echo -e "${GREEN}Configuration terminée !${NC}\n"
    echo -e "Prochaines étapes :"
    echo -e "1. Téléverser les fichiers HTML dans $SITE_ROOT"
    echo -e "2. Vérifier la configuration DNS (si nécessaire)"
    echo -e "3. Installer un certificat SSL avec : ${BLUE}sudo certbot --apache -d $DOMAIN${NC}"
    echo -e "4. Redémarrer Apache : ${BLUE}sudo systemctl restart apache2${NC}"
    echo -e "5. Tester l'accès : ${BLUE}https://$DOMAIN/qg/${NC}"
else
    echo -e "${YELLOW}Mode vérification uniquement - Aucune modification effectuée${NC}\n"
fi

echo ""
echo -e "${GREEN}Pour plus d'informations, consultez README.md et SOLUTION_503_CLOUDFRONT.md${NC}"
