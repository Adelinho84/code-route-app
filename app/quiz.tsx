import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, Vibration, View } from "react-native";
import questions from "../data/questions.json";

export default function Quiz() {
  const router = useRouter();
  const { mode = "exam", questionsCount = "40" } = useLocalSearchParams();
  
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [timerActive, setTimerActive] = useState(true);
  const [errorQuestions, setErrorQuestions] = useState<number[]>([]);
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);

  // Charger les questions selon le mode
  useEffect(() => {
    loadQuestions();
  }, [mode]);

  const loadQuestions = async () => {
    let selectedQuestions = [...questions];
    
    if (mode === "errors") {
      // Mode révision : charger les questions précédemment ratées
      const savedErrors = await AsyncStorage.getItem("errorQuestions");
      const errorIds = savedErrors ? JSON.parse(savedErrors) : [];
      selectedQuestions = questions.filter(q => errorIds.includes(q.id));
      
      if (selectedQuestions.length === 0) {
        Alert.alert(
          "Aucune erreur",
          "Vous n'avez aucune question à réviser ! Lancez un examen d'abord.",
          [{ text: "OK", onPress: () => router.replace("/") }]
        );
        return;
      }
    }
    
    // Mélanger et limiter le nombre de questions
    const shuffled = [...selectedQuestions].sort(() => Math.random() - 0.5);
    const count = mode === "exam" ? 40 : Math.min(20, shuffled.length);
    setQuizQuestions(shuffled.slice(0, count));
  };

  const currentQuestion = quizQuestions[index];

  // Timer
  useEffect(() => {
    if (!timerActive || !currentQuestion || selected !== null) return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [timerActive, currentQuestion, selected]);

  const handleTimeout = () => {
    if (selected !== null) return;
    
    Vibration.vibrate(500);
    setSelected(-1); // Marque comme échoué
    setFeedback("wrong");
    
    // Sauvegarder la question ratée
    saveErrorQuestion(currentQuestion.id);
    
    setTimeout(() => {
      nextQuestion();
    }, 2000);
  };

  const saveErrorQuestion = async (questionId: number) => {
    try {
      const savedErrors = await AsyncStorage.getItem("errorQuestions");
      let errorIds = savedErrors ? JSON.parse(savedErrors) : [];
      if (!errorIds.includes(questionId)) {
        errorIds.push(questionId);
        await AsyncStorage.setItem("errorQuestions", JSON.stringify(errorIds));
      }
    } catch (error) {
      console.error("Erreur sauvegarde:", error);
    }
  };

  const saveQuizResult = async () => {
    try {
      // Récupérer les stats existantes
      const savedStats = await AsyncStorage.getItem("quizStats");
      let stats = savedStats ? JSON.parse(savedStats) : {
        lastScore: 0,
        bestScore: 0,
        averageScore: 0,
        totalTests: 0
      };
      
      // Mettre à jour les stats
      const newTotal = stats.totalTests + 1;
      const newAverage = Math.round(((stats.averageScore * stats.totalTests) + score) / newTotal);
      
      const updatedStats = {
        lastScore: score,
        bestScore: Math.max(stats.bestScore, score),
        averageScore: newAverage,
        totalTests: newTotal
      };
      
      await AsyncStorage.setItem("quizStats", JSON.stringify(updatedStats));
    } catch (error) {
      console.error("Erreur sauvegarde stats:", error);
    }
  };

  const handleAnswer = (selectedIndex: number) => {
    if (selected !== null) return;
    
    setSelected(selectedIndex);
    setTimerActive(false);
    
    const isCorrect = selectedIndex === currentQuestion.answer;
    
    if (isCorrect) {
      setScore(prev => prev + 1);
      setFeedback("correct");
      Vibration.vibrate(100);
    } else {
      setFeedback("wrong");
      Vibration.vibrate(500);
      saveErrorQuestion(currentQuestion.id);
    }
    
    setTimeout(() => {
      nextQuestion();
    }, 2000);
  };

  const nextQuestion = () => {
    if (index + 1 < quizQuestions.length) {
      setIndex(index + 1);
      setSelected(null);
      setFeedback(null);
      setTimeLeft(30);
      setTimerActive(true);
    } else {
      // Fin du quiz
      saveQuizResult();
      router.push({
        pathname: "/result",
        params: { 
          score: score.toString(), 
          total: quizQuestions.length.toString(),
          mode: mode
        }
      });
    }
  };

  if (quizQuestions.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.loadingText}>Chargement des questions...</Text>
      </View>
    );
  }

  if (!currentQuestion) {
    return (
      <View style={styles.centered}>
        <Text style={styles.loadingText}>Préparation du quiz...</Text>
      </View>
    );
  }

  const getButtonStyle = (optionIndex: number) => {
    if (selected === null) return styles.optionButton;
    
    if (optionIndex === currentQuestion.answer) {
      return [styles.optionButton, styles.correctOption];
    }
    
    if (selected === optionIndex && optionIndex !== currentQuestion.answer) {
      return [styles.optionButton, styles.wrongOption];
    }
    
    return [styles.optionButton, styles.disabledOption];
  };

  const getButtonTextStyle = (optionIndex: number) => {
    if (selected === null) return styles.optionText;
    if (optionIndex === currentQuestion.answer) return styles.optionTextCorrect;
    if (selected === optionIndex && optionIndex !== currentQuestion.answer) {
      return styles.optionTextWrong;
    }
    return styles.optionTextDisabled;
  };

  const getLetter = (index: number) => {
    return String.fromCharCode(65 + index); // A, B, C, D
  };

  return (
    <View style={styles.container}>
      {/* En-tête avec progression */}
      <View style={styles.header}>
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>
            Question {index + 1}/{quizQuestions.length}
          </Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${((index + 1) / quizQuestions.length) * 100}%` }]} />
          </View>
        </View>
        
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreLabel}>Score</Text>
          <Text style={styles.scoreValue}>{score}</Text>
        </View>
      </View>

      {/* Timer */}
      <View style={styles.timerContainer}>
        <View style={[styles.timerCircle, timeLeft < 10 && styles.timerWarning]}>
          <Text style={[styles.timerText, timeLeft < 10 && styles.timerTextWarning]}>
            {timeLeft}s
          </Text>
        </View>
      </View>

      {/* Question */}
      <View style={styles.questionContainer}>
        <Text style={styles.questionText}>{currentQuestion.question}</Text>
        {currentQuestion.category && (
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{currentQuestion.category}</Text>
          </View>
        )}
      </View>

      {/* Options */}
      <View style={styles.optionsContainer}>
        {currentQuestion.choices.map((choice: string, i: number) => (
          <Pressable
            key={i}
            onPress={() => handleAnswer(i)}
            disabled={selected !== null}
            style={getButtonStyle(i)}
          >
            <View style={styles.optionLetter}>
              <Text style={getButtonTextStyle(i)}>{getLetter(i)}</Text>
            </View>
            <Text style={getButtonTextStyle(i)}>{choice}</Text>
          </Pressable>
        ))}
      </View>

      {/* Feedback */}
      {feedback === "correct" && (
        <View style={styles.feedbackCorrect}>
          <Text style={styles.feedbackIcon}>✅</Text>
          <Text style={styles.feedbackText}>Bonne réponse !</Text>
        </View>
      )}
      
      {feedback === "wrong" && (
        <View style={styles.feedbackWrong}>
          <Text style={styles.feedbackIcon}>❌</Text>
          <View style={styles.feedbackContent}>
            <Text style={styles.feedbackText}>Mauvaise réponse</Text>
            <Text style={styles.explanationText}>
              {currentQuestion.explanation || "La bonne réponse était : " + currentQuestion.choices[currentQuestion.answer]}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB"
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  loadingText: {
    fontSize: 16,
    color: "#6B7280"
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB"
  },
  progressContainer: {
    flex: 1,
    marginRight: 15
  },
  progressText: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 8
  },
  progressBar: {
    height: 6,
    backgroundColor: "#E5E7EB",
    borderRadius: 3,
    overflow: "hidden"
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#3B82F6",
    borderRadius: 3
  },
  scoreContainer: {
    alignItems: "center"
  },
  scoreLabel: {
    fontSize: 12,
    color: "#6B7280"
  },
  scoreValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#3B82F6"
  },
  timerContainer: {
    alignItems: "center",
    marginTop: 20
  },
  timerCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  timerWarning: {
    backgroundColor: "#FEE2E2"
  },
  timerText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#374151"
  },
  timerTextWarning: {
    color: "#EF4444"
  },
  questionContainer: {
    padding: 20,
    marginTop: 20
  },
  questionText: {
    fontSize: 20,
    fontWeight: "600",
    color: "#1F2937",
    lineHeight: 28,
    marginBottom: 12
  },
  categoryBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12
  },
  categoryText: {
    fontSize: 12,
    color: "#3B82F6",
    fontWeight: "500"
  },
  optionsContainer: {
    padding: 20,
    paddingTop: 0
  },
  optionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB"
  },
  correctOption: {
    backgroundColor: "#D1FAE5",
    borderColor: "#10B981"
  },
  wrongOption: {
    backgroundColor: "#FEE2E2",
    borderColor: "#EF4444"
  },
  disabledOption: {
    backgroundColor: "#F3F4F6",
    borderColor: "#E5E7EB",
    opacity: 0.6
  },
  optionLetter: {
    width: 30,
    marginRight: 12
  },
  optionText: {
    fontSize: 16,
    color: "#374151",
    flex: 1
  },
  optionTextCorrect: {
    fontSize: 16,
    color: "#065F46",
    flex: 1
  },
  optionTextWrong: {
    fontSize: 16,
    color: "#991B1B",
    flex: 1
  },
  optionTextDisabled: {
    fontSize: 16,
    color: "#9CA3AF",
    flex: 1
  },
  feedbackCorrect: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#D1FAE5",
    margin: 20,
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#10B981"
  },
  feedbackWrong: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FEE2E2",
    margin: 20,
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EF4444"
  },
  feedbackContent: {
    flex: 1
  },
  feedbackIcon: {
    fontSize: 24,
    marginRight: 12
  },
  feedbackText: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4
  },
  explanationText: {
    fontSize: 14,
    color: "#7F1D1D",
    marginTop: 4
  }
});