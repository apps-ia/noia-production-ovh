@echo off
REM Script pour générer la veille NOIA (Windows)

echo.
echo ========================================
echo  Génération de la veille NOIA
echo ========================================
echo.

REM Vérifier si Python est installé
python --version >nul 2>&1
if errorlevel 1 (
    echo ERREUR : Python n'est pas installé
    echo Téléchargez-le sur : https://www.python.org/downloads/
    pause
    exit /b 1
)

REM Installer les dépendances si nécessaire
if not exist "venv\" (
    echo Installation des dépendances...
    python -m pip install -r requirements.txt
)

REM Vérifier la clé API
if "%OPENAI_API_KEY%"=="" (
    echo.
    echo ERREUR : Clé API OpenAI non définie
    echo.
    echo Créez un fichier .env dans ce dossier avec :
    echo OPENAI_API_KEY=sk-proj-votre-clé-ici
    echo.
    pause
    exit /b 1
)

REM Générer la veille
echo Génération en cours...
python scripts\veille_automatique.py

if errorlevel 1 (
    echo.
    echo ERREUR lors de la génération
    pause
    exit /b 1
)

REM Commit et push
echo.
echo Voulez-vous pousser sur GitHub ? (O/N)
set /p PUSH="> "

if /i "%PUSH%"=="O" (
    git add qg\Data\infos_du_jour.json
    git add archives\veilles\*.json
    git commit -m "Mise à jour veille du %date%"
    git push
    echo.
    echo Veille mise à jour sur GitHub !
)

echo.
echo ========================================
echo  Terminé !
echo ========================================
echo.
pause
