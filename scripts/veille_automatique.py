#!/usr/bin/env python3
"""
Script de veille automatique NOIA_Collectivités
Génère automatiquement les infos du jour à partir d'une veille IA
"""

import json
import os
from datetime import datetime
from pathlib import Path
import sys

# Charger les variables d'environnement depuis .env
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass  # dotenv n'est pas installé, on continue

try:
    from openai import OpenAI
except ImportError:
    print("❌ Erreur : Le module 'openai' n'est pas installé.")
    print("   Installez-le avec : pip install openai")
    sys.exit(1)


class VeilleNOIA:
    """Gestionnaire de veille automatique pour NOIA_Collectivités"""

    def __init__(self, api_key=None):
        """
        Initialise le gestionnaire de veille

        Args:
            api_key: Clé API OpenAI (si None, cherche dans les variables d'environnement)
        """
        self.api_key = api_key or os.getenv('OPENAI_API_KEY')
        if not self.api_key:
            raise ValueError("❌ Clé API OpenAI non trouvée. Définissez OPENAI_API_KEY dans l'environnement.")

        self.client = OpenAI(api_key=self.api_key)
        self.base_path = Path(__file__).parent.parent
        self.data_path = self.base_path / "qg" / "Data"
        self.archive_path = self.base_path / "archives" / "veilles"

        # Créer les dossiers si nécessaire
        self.data_path.mkdir(parents=True, exist_ok=True)
        self.archive_path.mkdir(parents=True, exist_ok=True)

    def generer_prompts_veille(self):
        """
        Génère les prompts de veille pour chaque catégorie

        Returns:
            dict: Dictionnaire des prompts par catégorie
        """
        date_fr = datetime.now().strftime("%A %d %B %Y")

        return {
            "Ressources humaines": {
                "tag": "FPT",
                "prompt": f"""Tu es un expert en gestion des ressources humaines dans la fonction publique territoriale.

Génère EXACTEMENT 3 points d'actualité ou de rappels pratiques pour un(e) Secrétaire Général(e) de Mairie d'une commune de moins de 3500 habitants pour la date du {date_fr}.

Les points doivent être :
- Concrets et actionnables
- Adaptés aux petites communes
- Courts (maximum 15 mots par point)
- Relatifs à : entretiens professionnels, congés, gestion du temps de travail, formation, AT/MP, recrutement, carrière

Format attendu : liste de 3 phrases courtes uniquement, sans introduction ni conclusion.
Ne numérote pas les points, retourne juste 3 lignes."""
            },
            "Finances / M57": {
                "tag": "Budget",
                "prompt": f"""Tu es un expert en finances publiques locales et en nomenclature M57.

Génère EXACTEMENT 3 points d'actualité ou de rappels pratiques pour un(e) Secrétaire Général(e) de Mairie d'une commune de moins de 3500 habitants pour la date du {date_fr}.

Les points doivent être :
- Concrets et actionnables
- Adaptés aux petites communes
- Courts (maximum 15 mots par point)
- Relatifs à : mandats, titres, budget, M57, subventions, FCTVA, emprunts, dotations

Format attendu : liste de 3 phrases courtes uniquement, sans introduction ni conclusion.
Ne numérote pas les points, retourne juste 3 lignes."""
            },
            "Urbanisme / PLU": {
                "tag": "Droits des sols",
                "prompt": f"""Tu es un expert en droit de l'urbanisme et en instruction des autorisations d'urbanisme.

Génère EXACTEMENT 3 points d'actualité ou de rappels pratiques pour un(e) Secrétaire Général(e) de Mairie d'une commune de moins de 3500 habitants pour la date du {date_fr}.

Les points doivent être :
- Concrets et actionnables
- Adaptés aux petites communes
- Courts (maximum 15 mots par point)
- Relatifs à : permis de construire, déclarations préalables, DAACT, PLU/PLUi, affichage, délais

Format attendu : liste de 3 phrases courtes uniquement, sans introduction ni conclusion.
Ne numérote pas les points, retourne juste 3 lignes."""
            },
            "Numérique & RGPD": {
                "tag": "Outils & données",
                "prompt": f"""Tu es un expert en transformation numérique des collectivités et en protection des données (RGPD).

Génère EXACTEMENT 3 points d'actualité ou de rappels pratiques pour un(e) Secrétaire Général(e) de Mairie d'une commune de moins de 3500 habitants pour la date du {date_fr}.

Les points doivent être :
- Concrets et actionnables
- Adaptés aux petites communes
- Courts (maximum 15 mots par point)
- Relatifs à : RGPD, cybersécurité, sauvegardes, outils numériques, dématérialisation, formation des agents

Format attendu : liste de 3 phrases courtes uniquement, sans introduction ni conclusion.
Ne numérote pas les points, retourne juste 3 lignes."""
            },
            "Élus / Vie municipale": {
                "tag": "Collectivités",
                "prompt": f"""Tu es un expert en vie institutionnelle des collectivités locales.

Génère EXACTEMENT 3 points d'actualité ou de rappels pratiques pour un(e) Secrétaire Général(e) de Mairie d'une commune de moins de 3500 habitants pour la date du {date_fr}.

Les points doivent être :
- Concrets et actionnables
- Adaptés aux petites communes
- Courts (maximum 15 mots par point)
- Relatifs à : conseil municipal, délégations, formation des élus, communication, élections, transparence

Format attendu : liste de 3 phrases courtes uniquement, sans introduction ni conclusion.
Ne numérote pas les points, retourne juste 3 lignes."""
            }
        }

    def generer_contenu_categorie(self, nom_categorie, config):
        """
        Génère le contenu pour une catégorie via l'API OpenAI

        Args:
            nom_categorie: Nom de la catégorie
            config: Configuration avec prompt et tag

        Returns:
            list: Liste des 3 points générés
        """
        try:
            print(f"  🔍 Génération pour : {nom_categorie}...")

            response = self.client.chat.completions.create(
                model="gpt-4o-mini",  # Modèle économique et performant
                messages=[
                    {"role": "system", "content": "Tu es un assistant spécialisé en administration territoriale française."},
                    {"role": "user", "content": config["prompt"]}
                ],
                temperature=0.7,
                max_tokens=300
            )

            contenu = response.choices[0].message.content.strip()

            # Nettoyer et parser les lignes
            lignes = [ligne.strip() for ligne in contenu.split('\n') if ligne.strip()]

            # Retirer les numéros éventuels (1., -, •, etc.)
            items = []
            for ligne in lignes:
                # Retirer les marqueurs de liste
                ligne_clean = ligne.lstrip('0123456789.-•* ').strip()
                if ligne_clean:
                    items.append(ligne_clean)

            # Garder exactement 3 items
            return items[:3] if len(items) >= 3 else items + ["Point en cours de génération."] * (3 - len(items))

        except Exception as e:
            print(f"  ❌ Erreur lors de la génération pour {nom_categorie}: {e}")
            return [
                "Erreur lors de la génération du contenu.",
                "Veuillez réessayer ultérieurement.",
                "Contactez le support si le problème persiste."
            ]

    def generer_infos_du_jour(self):
        """
        Génère le fichier JSON complet des infos du jour

        Returns:
            dict: Données générées
        """
        print("\n🚀 Démarrage de la génération des infos du jour NOIA_Collectivités\n")

        date_fr = datetime.now().strftime("%A %d %B %Y").capitalize()
        prompts = self.generer_prompts_veille()

        sections = {}

        for nom_categorie, config in prompts.items():
            items = self.generer_contenu_categorie(nom_categorie, config)
            sections[nom_categorie] = {
                "tag": config["tag"],
                "items": items,
                "link": "#"
            }

        data = {
            "date": date_fr,
            "generated_at": datetime.now().isoformat(),
            "sections": sections
        }

        return data

    def sauvegarder_json(self, data):
        """
        Sauvegarde les données dans infos_du_jour.json

        Args:
            data: Données à sauvegarder
        """
        output_file = self.data_path / "infos_du_jour.json"

        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)

        print(f"\n✅ Fichier généré : {output_file}")

    def archiver_veille(self, data):
        """
        Archive la veille du jour

        Args:
            data: Données à archiver
        """
        date_archive = datetime.now().strftime("%Y-%m-%d")
        archive_file = self.archive_path / f"veille_{date_archive}.json"

        with open(archive_file, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)

        print(f"📦 Archive créée : {archive_file}")

    def executer(self):
        """
        Exécute le processus complet de veille
        """
        try:
            # Générer les infos
            data = self.generer_infos_du_jour()

            # Sauvegarder
            self.sauvegarder_json(data)

            # Archiver
            self.archiver_veille(data)

            print("\n🎉 Veille automatique terminée avec succès !\n")
            return True

        except Exception as e:
            print(f"\n❌ Erreur lors de l'exécution : {e}\n")
            return False


def main():
    """Point d'entrée principal"""
    print("""
    ╔══════════════════════════════════════════════╗
    ║   🤖 NOIA - Veille Automatique v1.0         ║
    ║   Génération intelligente des infos du jour  ║
    ╚══════════════════════════════════════════════╝
    """)

    # Vérifier la clé API
    api_key = os.getenv('OPENAI_API_KEY')
    if not api_key:
        print("❌ ERREUR : Variable d'environnement OPENAI_API_KEY non définie")
        print("\n💡 Pour définir votre clé API :")
        print("   export OPENAI_API_KEY='votre-clé-api'")
        print("\n   Ou créez un fichier .env avec :")
        print("   OPENAI_API_KEY=votre-clé-api")
        sys.exit(1)

    # Exécuter la veille
    veille = VeilleNOIA(api_key=api_key)
    success = veille.executer()

    sys.exit(0 if success else 1)


if __name__ == "__main__":
    main()
