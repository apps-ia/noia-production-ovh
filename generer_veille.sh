#!/bin/bash
# Script pour générer la veille NOIA (Mac/Linux)

echo ""
echo "========================================"
echo "  Génération de la veille NOIA"
echo "========================================"
echo ""

# Vérifier si Python est installé
if ! command -v python3 &> /dev/null; then
    echo "❌ ERREUR : Python n'est pas installé"
    echo "   Installez-le via : https://www.python.org/downloads/"
    exit 1
fi

# Installer les dépendances si nécessaire
if [ ! -d "venv" ]; then
    echo "📦 Installation des dépendances..."
    python3 -m pip install -r requirements.txt
fi

# Charger les variables d'environnement depuis .env
if [ -f ".env" ]; then
    export $(cat .env | xargs)
fi

# Vérifier la clé API
if [ -z "$OPENAI_API_KEY" ]; then
    echo ""
    echo "❌ ERREUR : Clé API OpenAI non définie"
    echo ""
    echo "Créez un fichier .env dans ce dossier avec :"
    echo "OPENAI_API_KEY=sk-proj-votre-clé-ici"
    echo ""
    exit 1
fi

# Générer la veille
echo "🤖 Génération en cours..."
python3 scripts/veille_automatique.py

if [ $? -ne 0 ]; then
    echo ""
    echo "❌ ERREUR lors de la génération"
    exit 1
fi

# Commit et push
echo ""
read -p "Voulez-vous pousser sur GitHub ? (o/n) " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Oo]$ ]]; then
    git add qg/Data/infos_du_jour.json
    git add archives/veilles/*.json
    git commit -m "🤖 Mise à jour veille du $(date +'%d/%m/%Y')"
    git push
    echo ""
    echo "✅ Veille mise à jour sur GitHub !"
fi

echo ""
echo "========================================"
echo "  ✅ Terminé !"
echo "========================================"
echo ""
