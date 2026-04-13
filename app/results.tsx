import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import questions from "../data/questions.json";

export default function Result() {
  const { score, total, mode = "exam" } = useLocalSearchParams();
  const router = useRouter();
  
  const finalScore = Number(score);
  const totalQuestions = Number(total);
  const percentage = Math.round((finalScore / totalQuestions) * 100);
  
  const [errorQuestionsList, setErrorQuestionsList] = useState<any[]>([]);
  const [showErrors, setShowErrors] = useState(false);
  const [stats, setStats] = useState({
    lastScore: 0,
    bestScore: 0,
    averageScore: 0,
    totalTests: 0
  });

  // Charger les questions ratées et les stats
  useEffect(() => {
    loadErrorQuestions();
    loadStats();
  }, []);

  const loadErrorQuestions = async () => {
    try {
      const savedErrors = await AsyncStorage.getItem("errorQuestions");
      if (savedErrors) {
        const errorIds = JSON.parse(savedErrors);
        const errors = questions.filter(q => errorIds.includes(q.id));
        setErrorQuestionsList(errors);
      }
    } catch (error) {
      console.error("Erreur chargement erreurs:", error);
    }
  };

  const loadStats = async () => {
    try {
      const savedStats = await AsyncStorage.getItem("quizStats");
      if (savedStats) {
        setStats(JSON.parse(savedStats));
      }
    } catch (error) {
      console.error("Erreur chargement stats:", error);
    }
  };

  const getMessage = () => {
    if (percentage >= 90) return "🏆 Exceptionnel ! Tu es prêt pour l'examen officiel !";
    if (percentage >= 75) return "🎉 Très bien ! Continue comme ça, tu progresses !";
    if (percentage >= 60) return "👍 Pas mal, mais révise encore un peu pour être serein.";
    if (percentage >= 40) return "📚 Tu peux faire mieux, entraîne-toi régulièrement.";
    return "💪 Ne baisse pas les bras ! Chaque erreur est une opportunité d'apprendre.";
  };

  const getColor = () => {
    if (percentage >= 75) return "#10B981";
    if (percentage >= 50) return "#F59E0B";
    return "#EF4444";
  };

  const getModeLabel = () => {
    switch(mode) {
      case "exam": return "Examen officiel";
      case "practice": return "Entraînement libre";
      case "errors": return "Révision des erreurs";
      default: return "Quiz";
    }
  };

  const clearAllErrors = async () => {
    Alert.alert(
      "Effacer les erreurs",
      "Êtes-vous sûr de vouloir effacer toutes les questions ratées ? Cette action est irréversible.",
      [
        { text: "Annuler", style: "cancel" },
        { 
          text: "Effacer", 
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.removeItem("errorQuestions");
            setErrorQuestionsList([]);
            Alert.alert("Succès", "Toutes les erreurs ont été effacées.");
          }
        }
      ]
    );
  };

  const restartQuiz = () => {
    router.replace({
      pathname: "/quiz",
      params: { mode, questionsCount: totalQuestions.toString() }
    });
  };

  const reviewErrors = () => {
    if (errorQuestionsList.length === 0) {
      Alert.alert("Aucune erreur", "Vous n'avez aucune question à réviser pour le moment.");
      return;
    }
    router.replace({
      pathname: "/quiz",
      params: { mode: "errors", questionsCount: errorQuestionsList.length.toString() }
    });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        
        {/* En-tête */}
        <View style={styles.header}>
          <Text style={styles.emoji}>📊</Text>
          <Text style={styles.title}>Résultats</Text>
          <View style={styles.modeBadge}>
            <Text style={styles.modeText}>{getModeLabel()}</Text>
          </View>
        </View>

        {/* Score principal */}
        <View style={styles.scoreContainer}>
          <View style={[styles.scoreCircle, { borderColor: getColor() }]}>
            <Text style={[styles.scoreText, { color: getColor() }]}>
              {finalScore}
            </Text>
            <Text style={styles.totalText}>/{totalQuestions}</Text>
          </View>
          
          <Text style={styles.percentage}>{percentage}% de réussite</Text>
          <Text style={styles.message}>{getMessage()}</Text>
        </View>

        {/* Statistiques détaillées */}
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>📈 Performance</Text>
          
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{finalScore}</Text>
              <Text style={styles.statLabel}>Bonnes réponses</Text>
            </View>
            
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{totalQuestions - finalScore}</Text>
              <Text style={styles.statLabel}>Erreurs</Text>
            </View>
          </View>
        </View>

        {/* Statistiques globales */}
        <View style={styles.globalStatsContainer}>
          <Text style={styles.sectionTitle}>🏆 Statistiques globales</Text>
          
          <View style={styles.globalStatsGrid}>
            <View style={styles.globalStatCard}>
              <Text style={styles.globalStatValue}>{stats.bestScore}/{totalQuestions}</Text>
              <Text style={styles.globalStatLabel}>Record</Text>
            </View>
            
            <View style={styles.globalStatCard}>
              <Text style={styles.globalStatValue}>{stats.averageScore}/{totalQuestions}</Text>
              <Text style={styles.globalStatLabel}>Moyenne</Text>
            </View>
            
            <View style={styles.globalStatCard}>
              <Text style={styles.globalStatValue}>{stats.totalTests}</Text>
              <Text style={styles.globalStatLabel}>Tests effectués</Text>
            </View>
          </View>
        </View>

        {/* Graphique de progression */}
        <View style={styles.progressContainer}>
          <Text style={styles.sectionTitle}>📊 Progression</Text>
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressFill, { width: `${percentage}%`, backgroundColor: getColor() }]} />
          </View>
          <View style={styles.progressLabels}>
            <Text style={styles.progressLabel}>0%</Text>
            <Text style={styles.progressLabel}>50%</Text>
            <Text style={styles.progressLabel}>100%</Text>
          </View>
        </View>

        {/* Questions ratées */}
        {errorQuestionsList.length > 0 && (
          <View style={styles.errorsContainer}>
            <Pressable 
              style={styles.errorsHeader}
              onPress={() => setShowErrors(!showErrors)}
            >
              <Text style={styles.sectionTitle}>
                ❌ Questions à réviser ({errorQuestionsList.length})
              </Text>
              <Text style={styles.dropdownIcon}>{showErrors ? "▲" : "▼"}</Text>
            </Pressable>
            
            {showErrors && (
              <View style={styles.errorsList}>
                {errorQuestionsList.slice(0, 5).map((error, idx) => (
                  <View key={idx} style={styles.errorCard}>
                    <Text style={styles.errorQuestion}>{error.question}</Text>
                    <Text style={styles.errorAnswer}>
                      ✅ Bonne réponse : {error.choices[error.answer]}
                    </Text>
                    {error.explanation && (
                      <Text style={styles.errorExplanation}>
                        📖 {error.explanation}
                      </Text>
                    )}
                  </View>
                ))}
                {errorQuestionsList.length > 5 && (
                  <Text style={styles.moreErrors}>
                    + {errorQuestionsList.length - 5} autres questions à réviser
                  </Text>
                )}
              </View>
            )}
          </View>
        )}

        {/* Conseils personnalisés */}
        <View style={styles.tipsContainer}>
          <Text style={styles.tipsTitle}>💡 Conseils personnalisés</Text>
          {percentage < 60 && (
            <Text style={styles.tipsText}>
              • Révisez les règles de priorité et la signalisation
              • Faites des sessions courtes mais régulières (15-20 min/jour)
              • Utilisez le mode "Révision des erreurs" pour progresser
            </Text>
          )}
          {percentage >= 60 && percentage < 80 && (
            <Text style={styles.tipsText}>
              • Excellente progression ! Concentrez-vous sur vos points faibles
              • Entraînez-vous avec le timer pour gérer le stress
              • Révisez les questions que vous avez ratées
            </Text>
          )}
          {percentage >= 80 && (
            <Text style={styles.tipsText}>
              • Félicitations ! Vous êtes sur la bonne voie
              • Maintenez ce niveau avec 2-3 examens par semaine
              • Vous êtes prêt pour l'examen officiel !
            </Text>
          )}
        </View>

        {/* Boutons d'action */}
        <View style={styles.buttonsContainer}>
          <Pressable
            style={[styles.button, styles.buttonPrimary]}
            onPress={restartQuiz}
          >
            <Text style={styles.buttonIcon}>🔄</Text>
            <Text style={styles.buttonText}>Recommencer</Text>
          </Pressable>

          <Pressable
            style={[styles.button, styles.buttonSecondary]}
            onPress={reviewErrors}
          >
            <Text style={styles.buttonIcon}>📚</Text>
            <Text style={styles.buttonText}>Réviser mes erreurs</Text>
          </Pressable>

          <Pressable
            style={[styles.button, styles.buttonTertiary]}
            onPress={() => router.replace("/")}
          >
            <Text style={styles.buttonIcon}>🏠</Text>
            <Text style={styles.buttonText}>Retour à l'accueil</Text>
          </Pressable>

          {errorQuestionsList.length > 0 && (
            <Pressable
              style={[styles.button, styles.buttonDanger]}
              onPress={clearAllErrors}
            >
              <Text style={styles.buttonIcon}>🗑️</Text>
              <Text style={styles.buttonText}>Effacer l'historique</Text>
            </Pressable>
          )}
        </View>

        {/* Footer */}
        <Text style={styles.footer}>
          Continuez à vous entraîner pour réussir votre code !
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB"
  },
  content: {
    padding: 20,
    paddingBottom: 40
  },
  header: {
    alignItems: "center",
    marginBottom: 30,
    marginTop: 20
  },
  emoji: {
    fontSize: 48,
    marginBottom: 10
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 8
  },
  modeBadge: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12
  },
  modeText: {
    fontSize: 12,
    color: "#3B82F6",
    fontWeight: "500"
  },
  scoreContainer: {
    alignItems: "center",
    marginBottom: 30
  },
  scoreCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 6,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    backgroundColor: "white",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5
  },
  scoreText: {
    fontSize: 52,
    fontWeight: "bold"
  },
  totalText: {
    fontSize: 20,
    color: "#6B7280"
  },
  percentage: {
    fontSize: 22,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 12
  },
  message: {
    fontSize: 16,
    textAlign: "center",
    color: "#4B5563",
    paddingHorizontal: 20
  },
  statsContainer: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 15
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    padding: 15,
    marginHorizontal: 5
  },
  statValue: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#3B82F6",
    marginBottom: 5
  },
  statLabel: {
    fontSize: 12,
    color: "#6B7280"
  },
  globalStatsContainer: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16
  },
  globalStatsGrid: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  globalStatCard: {
    flex: 1,
    alignItems: "center"
  },
  globalStatValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#10B981",
    marginBottom: 5
  },
  globalStatLabel: {
    fontSize: 11,
    color: "#6B7280",
    textAlign: "center"
  },
  progressContainer: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16
  },
  progressBarContainer: {
    height: 12,
    backgroundColor: "#E5E7EB",
    borderRadius: 6,
    overflow: "hidden",
    marginBottom: 8
  },
  progressFill: {
    height: "100%",
    borderRadius: 6
  },
  progressLabels: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  progressLabel: {
    fontSize: 12,
    color: "#9CA3AF"
  },
  errorsContainer: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16
  },
  errorsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  dropdownIcon: {
    fontSize: 16,
    color: "#6B7280"
  },
  errorsList: {
    marginTop: 15
  },
  errorCard: {
    backgroundColor: "#FEF2F2",
    borderRadius: 12,
    padding: 15,
    marginBottom: 10
  },
  errorQuestion: {
    fontSize: 14,
    fontWeight: "500",
    color: "#991B1B",
    marginBottom: 8
  },
  errorAnswer: {
    fontSize: 13,
    color: "#065F46",
    marginBottom: 6
  },
  errorExplanation: {
    fontSize: 12,
    color: "#6B7280",
    fontStyle: "italic"
  },
  moreErrors: {
    textAlign: "center",
    color: "#6B7280",
    fontSize: 12,
    marginTop: 8
  },
  tipsContainer: {
    backgroundColor: "#FEF3C7",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#92400E",
    marginBottom: 12
  },
  tipsText: {
    fontSize: 14,
    color: "#78350F",
    lineHeight: 20
  },
  buttonsContainer: {
    gap: 12
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    gap: 10
  },
  buttonPrimary: {
    backgroundColor: "#3B82F6"
  },
  buttonSecondary: {
    backgroundColor: "#10B981"
  },
  buttonTertiary: {
    backgroundColor: "#6B7280"
  },
  buttonDanger: {
    backgroundColor: "#EF4444"
  },
  buttonIcon: {
    fontSize: 20
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "white"
  },
  footer: {
    textAlign: "center",
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 20
  }
});