# ShieldAI - Détecteur d'Arnaques Intelligent

**ShieldAI** est une application web de pointe conçue pour protéger les utilisateurs contre les escroqueries en ligne, le phishing et l'ingénierie sociale. Propulsé par Google Gemini, ShieldAI analyse les textes et les extraits audio pour identifier les intentions malveillantes.

## 🚀 Fonctionnalités Clés

- **Analyse Multimodale** : Analyse les messages texte (SMS, emails, offres d'emploi) et les fichiers audio (tentatives de deepfake, urgence vocale).
- **Expertise ShieldAI** : Une intelligence artificielle configurée comme un expert en cybersécurité suivant une méthodologie rigoureuse :
    - *Analyse de l'Urgence* : Détection des pressions psychologiques.
    - *Vérification des Entités* : Validation de la cohérence des institutions citées.
    - *Détection d'Incohérence* : Analyse logique des transcriptions audio.
- **Score de Risque** : Un score de 0 à 100% avec des niveaux de risque clairs (CRITIQUE, ÉLEVÉ, MODÉRÉ, FAIBLE).
- **Historique Persistent** : Suivez et retrouvez vos précédentes analyses.
- **Guide de Protection** : Un protocole de sécurité actionnable pour savoir quoi faire en cas de doute.

## 🧠 Configuration Technique Gemini (AI Studio)

L'application exploite les capacités avancées de **Gemini 1.5 Pro/Flash** via des configurations spécifiques :

### 1. Instructions Système (Persona)
ShieldAI n'est pas un assistant généraliste. Il est bridé par des instructions système qui en font un auditeur de fraude froid et méthodique. Son rôle est de chercher la faille et de protéger l'utilisateur final.

### 2. Mode JSON (Structured Output)
L'IA communique avec l'interface via des données structurées. Cela permet :
- L'automatisation des jauges de score.
- Le tri intelligent des points suspects.
- Une intégration parfaite dans le flux de travail applicatif.

### 3. Safety Settings (Block None)
Afin d'analyser des contenus potentiellement dangereux ou frauduleux sans être censuré, les filtres de sécurité de l'API sont configurés sur **BLOCK_NONE**. Cela permet à ShieldAI de traiter des exemples d'arnaques réels (phishing, menaces) pour en extraire des diagnostics sans interruption.

## 🛠️ Stack Technique

- **Frontend** : React 18, Vite.
- **Styling** : Tailwind CSS (Clean Utility aesthetic).
- **Animations** : Framer Motion.
- **IA** : @google/genai (Gemini API).
- **Icons** : Lucide React.

---
*ShieldAI est un prototype de recherche. Ne partagez jamais vos informations bancaires réelles sur une plateforme tierce.*
