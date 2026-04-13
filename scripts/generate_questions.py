import json
import random
from datetime import datetime

# Configuration
TOTAL_QUESTIONS = 4000

# Structure des thèmes officiels du code de la route
THEMES = {
    "signalisation": {
        "weight": 0.25,  # 25% des questions
        "sub_themes": [
            "Panneaux de danger",
            "Panneaux d'interdiction",
            "Panneaux d'obligation",
            "Panneaux de priorité", 
            "Panneaux d'indication",
            "Panneaux de service",
            "Signalisation temporaire",
            "Signalisation lumineuse",
            "Marquage au sol",
            "Balises et jalonnement"
        ]
    },
    "regles_circulation": {
        "weight": 0.20,
        "sub_themes": [
            "Priorités",
            "Vitesses et limitations",
            "Dépassements",
            "Stationnements",
            "Intersections et carrefours",
            "Changements de direction",
            "Croisements",
            "Circulation sur voies rapides"
        ]
    },
    "conducteur": {
        "weight": 0.15,
        "sub_themes": [
            "Alcool et conduite",
            "Stupéfiants",
            "Fatigue et somnolence",
            "Médicaments",
            "Ceinture de sécurité",
            "Téléphone au volant",
            "Assurance et documents",
            "Permis à points"
        ]
    },
    "securite_vehicule": {
        "weight": 0.12,
        "sub_themes": [
            "Freinage et distances",
            "Pneumatiques",
            "Éclairage",
            "Équipement obligatoire",
            "Entretien du véhicule",
            "Contrôle technique",
            "Sécurité enfant"
        ]
    },
    "usagers_vulnerables": {
        "weight": 0.10,
        "sub_themes": [
            "Piétons",
            "Cyclistes",
            "Deux-roues motorisés",
            "Personnes âgées",
            "Enfants",
            "Personnes handicapées",
            "Animaux"
        ]
    },
    "environnement": {
        "weight": 0.08,
        "sub_themes": [
            "Éco-conduite",
            "Pollution atmosphérique",
            "Zones à faibles émissions",
            "Vignette Crit'Air",
            "Véhicules propres",
            "Bruit"
        ]
    },
    "premiers_secours": {
        "weight": 0.05,
        "sub_themes": [
            "Alerte des secours",
            "Position latérale de sécurité",
            "Arrêt cardiaque",
            "Hémorragies",
            "Brûlures",
            "Traumatismes"
        ]
    },
    "reglementation_specifique": {
        "weight": 0.05,
        "sub_themes": [
            "Autoroutes",
            "Tunnels",
            "Montagne",
            "Conduite de nuit",
            "Intempéries",
            "Travaux"
        ]
    }
}

# Niveaux de difficulté
DIFFICULTIES = ["facile", "moyen", "difficile"]
DIFFICULTY_WEIGHTS = [0.40, 0.40, 0.20]  # 40% facile, 40% moyen, 20% difficile

def generate_question(id_num, theme_data, sub_theme):
    """Génère une question template"""
    
    difficulty = random.choices(DIFFICULTIES, weights=DIFFICULTY_WEIGHTS)[0]
    
    # Templates de questions selon la difficulté
    templates = {
        "facile": [
            f"[Facile] Concernant {sub_theme}, quelle est l'affirmation correcte ?",
            f"[Facile] Dans quelle situation {sub_theme} s'applique-t-il ?",
            f"[Facile] Que dit le code de la route sur {sub_theme} ?",
            f"[Facile] Quelle est la règle fondamentale de {sub_theme} ?"
        ],
        "moyen": [
            f"[Moyen] En présence de {sub_theme}, quelle action devez-vous prioriser ?",
            f"[Moyen] Quelle est la conséquence juridique d'un non-respect de {sub_theme} ?",
            f"[Moyen] Comment appliquer correctement {sub_theme} en situation complexe ?",
            f"[Moyen] Quelles sont les exceptions à la règle de {sub_theme} ?"
        ],
        "difficile": [
            f"[Difficile] Dans un contexte de {sub_theme} avec des conditions particulières, que faire ?",
            f"[Difficile] Quelles sont les nuances légales concernant {sub_theme} ?",
            f"[Difficile] Comment réagir face à une situation exceptionnelle de {sub_theme} ?",
            f"[Difficile] Quelle est la jurisprudence sur {sub_theme} en cas de contentieux ?"
        ]
    }
    
    # Génération des options (4 réponses)
    correct_index = random.randint(0, 3)
    options = [
        f"Option A - À remplacer pour {sub_theme}",
        f"Option B - À remplacer pour {sub_theme}",
        f"Option C - À remplacer pour {sub_theme}",
        f"Option D - À remplacer pour {sub_theme}"
    ]
    
    # Template d'explication
    explanations = {
        "facile": f"[Explication facile] Voici pourquoi cette réponse est correcte concernant {sub_theme}...",
        "moyen": f"[Explication détaillée] La règle de {sub_theme} stipule que... Dans ce cas précis...",
        "difficile": f"[Explication complète] Selon l'article X du code de la route, pour {sub_theme}... La jurisprudence précise que..."
    }
    
    return {
        "id": id_num,
        "category": theme_data["name"],
        "theme": sub_theme,
        "difficulty": difficulty,
        "question": random.choice(templates[difficulty]),
        "choices": options,
        "answer": correct_index,
        "explanation": explanations[difficulty],
        "points": 1,
        "created_at": datetime.now().isoformat()
    }

def generate_all_questions():
    questions = []
    question_id = 1
    
    # Calcul du nombre de questions par thème
    for theme_name, theme_config in THEMES.items():
        theme_questions_count = int(TOTAL_QUESTIONS * theme_config["weight"])
        sub_themes = theme_config["sub_themes"]
        questions_per_subtheme = theme_questions_count // len(sub_themes)
        
        # Ajouter un objet "name" pour le thème
        theme_with_name = {**theme_config, "name": theme_name}
        
        for sub_theme in sub_themes:
            for _ in range(questions_per_subtheme):
                if question_id <= TOTAL_QUESTIONS:
                    question = generate_question(question_id, theme_with_name, sub_theme)
                    questions.append(question)
                    question_id += 1
                    
    # Ajuster pour atteindre exactement TOTAL_QUESTIONS
    while len(questions) < TOTAL_QUESTIONS:
        # Ajouter des questions supplémentaires aléatoires
        theme_name = random.choice(list(THEMES.keys()))
        theme_config = {**THEMES[theme_name], "name": theme_name}
        sub_theme = random.choice(theme_config["sub_themes"])
        questions.append(generate_question(question_id, theme_config, sub_theme))
        question_id += 1
    
    return questions[:TOTAL_QUESTIONS]

def save_questions_to_files(questions):
    # Sauvegarder le fichier complet
    with open('data/questions_complete.json', 'w', encoding='utf-8') as f:
        json.dump(questions, f, indent=2, ensure_ascii=False)
    
    # Créer des fichiers par catégorie
    categories = {}
    for q in questions:
        category = q['category']
        if category not in categories:
            categories[category] = []
        categories[category].append(q)
    
    for category, cat_questions in categories.items():
        filename = f'data/questions_{category}.json'
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump(cat_questions, f, indent=2, ensure_ascii=False)
    
    # Créer un fichier sample (100 questions) pour les tests
    with open('data/questions_sample.json', 'w', encoding='utf-8') as f:
        json.dump(questions[:100], f, indent=2, ensure_ascii=False)
    
    print(f"✅ {len(questions)} questions générées avec succès !")
    print(f"📁 Fichiers créés :")
    print(f"   - data/questions_complete.json (toutes les questions)")
    print(f"   - data/questions_sample.json (100 questions pour tester)")
    for category in categories.keys():
        print(f"   - data/questions_{category}.json ({len(categories[category])} questions)")

if __name__ == "__main__":
    print("🚀 Génération des questions template...")
    questions = generate_all_questions()
    save_questions_to_files(questions)
    print("\n✨ Terminé ! Tu peux maintenant remplacer les contenus factices par de vraies questions.")