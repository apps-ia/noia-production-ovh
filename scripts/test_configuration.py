#!/usr/bin/env python3
"""
Script de test pour vérifier la configuration de la veille NOIA
"""

import os
import sys
from pathlib import Path

# Charger les variables d'environnement depuis .env
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass  # dotenv n'est pas installé, on continue


def test_cle_api():
    """Vérifie que la clé API OpenAI est configurée"""
    print("🔑 Test de la clé API OpenAI...")

    api_key = os.getenv('OPENAI_API_KEY')

    if not api_key:
        print("   ❌ ÉCHEC : Variable OPENAI_API_KEY non définie")
        print("\n   💡 Solutions :")
        print("      1. Créez un fichier .env avec : OPENAI_API_KEY=votre-clé")
        print("      2. Ou export OPENAI_API_KEY='votre-clé'")
        return False

    if not api_key.startswith('sk-'):
        print(f"   ⚠️  ATTENTION : La clé ne semble pas au bon format (devrait commencer par 'sk-')")
        print(f"   Clé actuelle : {api_key[:10]}...")
        return False

    print(f"   ✅ Clé API trouvée : {api_key[:10]}...{api_key[-4:]}")
    return True


def test_dependances():
    """Vérifie que les dépendances Python sont installées"""
    print("\n📦 Test des dépendances Python...")

    packages = {
        'openai': 'openai',
        'requests': 'requests',
        'dotenv': 'python-dotenv'
    }

    all_ok = True

    for module, package in packages.items():
        try:
            __import__(module)
            print(f"   ✅ {package} installé")
        except ImportError:
            print(f"   ❌ {package} manquant")
            print(f"      → Installez avec : pip install {package}")
            all_ok = False

    return all_ok


def test_structure_dossiers():
    """Vérifie que la structure des dossiers est correcte"""
    print("\n📁 Test de la structure des dossiers...")

    base_path = Path(__file__).parent.parent
    dossiers = [
        base_path / "qg" / "Data",
        base_path / "archives" / "veilles",
        base_path / "scripts",
        base_path / "config"
    ]

    all_ok = True

    for dossier in dossiers:
        if dossier.exists():
            print(f"   ✅ {dossier.relative_to(base_path)}/")
        else:
            print(f"   ⚠️  {dossier.relative_to(base_path)}/ n'existe pas (sera créé)")
            try:
                dossier.mkdir(parents=True, exist_ok=True)
                print(f"      → Créé avec succès")
            except Exception as e:
                print(f"      ❌ Erreur lors de la création : {e}")
                all_ok = False

    return all_ok


def test_connexion_api():
    """Teste la connexion à l'API OpenAI"""
    print("\n🌐 Test de connexion à l'API OpenAI...")

    try:
        from openai import OpenAI
    except ImportError:
        print("   ❌ Module openai non disponible")
        return False

    api_key = os.getenv('OPENAI_API_KEY')
    if not api_key:
        print("   ⏭️  Ignoré (pas de clé API)")
        return True

    try:
        client = OpenAI(api_key=api_key)

        # Test minimal avec le modèle le moins cher
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "user", "content": "Réponds juste 'OK'"}
            ],
            max_tokens=5
        )

        result = response.choices[0].message.content.strip()
        print(f"   ✅ Connexion réussie ! Réponse de l'API : '{result}'")
        print(f"   💰 Coût du test : ~0,0001€")
        return True

    except Exception as e:
        print(f"   ❌ Erreur de connexion : {e}")
        print("\n   💡 Vérifiez :")
        print("      - Que votre clé API est valide")
        print("      - Que vous avez du crédit sur votre compte OpenAI")
        print("      - Votre connexion internet")
        return False


def test_fichier_json():
    """Vérifie que le fichier JSON de destination existe ou peut être créé"""
    print("\n📄 Test du fichier infos_du_jour.json...")

    base_path = Path(__file__).parent.parent
    json_file = base_path / "qg" / "Data" / "infos_du_jour.json"

    if json_file.exists():
        print(f"   ✅ Fichier existant : {json_file.relative_to(base_path)}")
        try:
            import json
            with open(json_file, 'r', encoding='utf-8') as f:
                data = json.load(f)
            print(f"   ✅ Fichier JSON valide")
            if 'sections' in data:
                print(f"   ℹ️  Nombre de sections : {len(data['sections'])}")
        except Exception as e:
            print(f"   ⚠️  Fichier JSON invalide : {e}")
    else:
        print(f"   ℹ️  Fichier non existant (sera créé lors de la première exécution)")

    return True


def main():
    """Exécute tous les tests"""
    print("""
    ╔══════════════════════════════════════════════╗
    ║   🧪 Test de configuration NOIA             ║
    ║   Vérification avant premier lancement      ║
    ╚══════════════════════════════════════════════╝
    """)

    tests = [
        ("Clé API", test_cle_api),
        ("Dépendances", test_dependances),
        ("Structure", test_structure_dossiers),
        ("Fichier JSON", test_fichier_json),
        ("Connexion API", test_connexion_api),
    ]

    resultats = {}

    for nom, test_func in tests:
        try:
            resultats[nom] = test_func()
        except Exception as e:
            print(f"\n   ❌ Erreur inattendue lors du test '{nom}' : {e}")
            resultats[nom] = False

    # Résumé
    print("\n" + "="*50)
    print("📊 RÉSUMÉ DES TESTS")
    print("="*50)

    total = len(resultats)
    reussis = sum(1 for r in resultats.values() if r)

    for nom, resultat in resultats.items():
        status = "✅ PASS" if resultat else "❌ FAIL"
        print(f"   {status} - {nom}")

    print("="*50)
    print(f"\n🎯 Résultat : {reussis}/{total} tests réussis")

    if reussis == total:
        print("\n✅ Tout est prêt ! Vous pouvez lancer la veille avec :")
        print("   python scripts/veille_automatique.py\n")
        return 0
    else:
        print("\n⚠️  Certains tests ont échoué. Corrigez les problèmes avant de lancer la veille.\n")
        return 1


if __name__ == "__main__":
    sys.exit(main())
