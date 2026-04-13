const fs = require("fs");

// Assure que le dossier data existe
if (!fs.existsSync("./data")) {
  fs.mkdirSync("./data");
}

const templates = [
  {
    category: "circulation",
    theme: "Priorités",
    questions: [
      "Sans signalisation, vous devez :",
      "À cette intersection, vous devez :",
      "Quelle est la règle ?"
    ],
    choices: [
      ["Passer", "Céder à droite", "Accélérer"]
    ],
    answer: 1
  },
  {
    category: "conducteur",
    theme: "Alcool",
    questions: [
      "Le taux maximal est :",
      "Pour un jeune conducteur :",
      "Concernant l'alcool :"
    ],
    choices: [
      ["0,2 g/L", "0,5 g/L", "1 g/L"]
    ],
    answer: 0
  },
  {
    category: "route",
    theme: "Distances",
    questions: [
      "La distance de sécurité est :",
      "À 90 km/h :",
      "Il faut :"
    ],
    choices: [
      ["1 seconde", "2 secondes", "5 secondes"]
    ],
    answer: 1
  }
];

function shuffle(array) {
  return array.sort(() => Math.random() - 0.5);
}

function generateQuestions(count = 4000) {
  const output = [];

  for (let i = 0; i < count; i++) {
    const t = templates[Math.floor(Math.random() * templates.length)];
    const q = t.questions[Math.floor(Math.random() * t.questions.length)];
    const choices = t.choices[0];

    const shuffled = shuffle([...choices]);
    const correct = shuffled.indexOf(choices[t.answer]);

    output.push({
      id: i + 1,
      category: t.category,
      theme: t.theme,
      question: q,
      choices: shuffled,
      answer: correct
    });
  }

  return output;
}

const data = generateQuestions(4000);

// Écriture fichier
fs.writeFileSync("./data/questions.json", JSON.stringify(data, null, 2));

// LOG IMPORTANT
console.log("✅ 4000 questions générées !");