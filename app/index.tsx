import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function Home() {
  const router = useRouter();
  const [stats, setStats] = useState({
    lastScore: 0,
    bestScore: 0,
    averageScore: 0,
    totalTests: 0,
    questionsReviewed: 0
  });

  // Charger les statistiques au démarrage
  useEffect(() => {
    loadStats();
  }, []);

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

  const startExam = (mode: "exam" | "practice" | "errors") => {
    router.push({
      pathname: "/quiz",
      params: { mode, questionsCount: mode === "exam" ? "40" : "20" }
    });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        {/* En-tête */}
        <View style={styles.header}>
          <Text style={styles.emoji}>🚗</Text>
          <Text style={styles.title}>Code de la route</Text>
          <Text style={styles.subtitle}>Préparez-vous à l'examen officiel</Text>
        </View>

        {/* Statistiques utilisateur */}
        <View style={styles.statsContainer}>
          <Text style={styles.statsTitle}>📊 Vos statistiques</Text>
          
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.lastScore}/40</Text>
              <Text style={styles.statLabel}>Dernier score</Text>
            </View>
            
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.bestScore}/40</Text>
              <Text style={styles.statLabel}>Record</Text>
            </View>
            
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.averageScore}/40</Text>
              <Text style={styles.statLabel}>Moyenne</Text>
            </View>
            
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.totalTests}</Text>
              <Text style={styles.statLabel}>Tests complétés</Text>
            </View>
          </View>
        </View>

        {/* Informations */}
        <View style={styles.infoContainer}>
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>📚</Text>
            <View>
              <Text style={styles.infoTitle}>Base de données</Text>
              <Text style={styles.infoText}>500+ questions officielles</Text>
            </View>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>🎯</Text>
            <View>
              <Text style={styles.infoTitle}>Mode examen réel</Text>
              <Text style={styles.infoText}>40 questions - 30 secondes par question</Text>
            </View>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>💡</Text>
            <View>
              <Text style={styles.infoTitle}>Explications détaillées</Text>
              <Text style={styles.infoText}>Pour chaque mauvaise réponse</Text>
            </View>
          </View>
        </View>

        {/* Boutons principaux */}
        <View style={styles.buttonsContainer}>
          <Pressable
            style={[styles.button, styles.buttonExam]}
            onPress={() => startExam("exam")}
          >
            <Text style={styles.buttonIcon}>🎓</Text>
            <View>
              <Text style={styles.buttonTitle}>Examen officiel</Text>
              <Text style={styles.buttonSubtitle}>40 questions chronométrées</Text>
            </View>
          </Pressable>

          <Pressable
            style={[styles.button, styles.buttonPractice]}
            onPress={() => startExam("practice")}
          >
            <Text style={styles.buttonIcon}>📝</Text>
            <View>
              <Text style={styles.buttonTitle}>Entraînement libre</Text>
              <Text style={styles.buttonSubtitle}>Sans pression, feedback immédiat</Text>
            </View>
          </Pressable>

          <Pressable
            style={[styles.button, styles.buttonReview]}
            onPress={() => startExam("errors")}
          >
            <Text style={styles.buttonIcon}>🔄</Text>
            <View>
              <Text style={styles.buttonTitle}>Réviser mes erreurs</Text>
              <Text style={styles.buttonSubtitle}>Questions précédemment ratées</Text>
            </View>
          </Pressable>
        </View>

        {/* Séparateur */}
        <View style={styles.divider} />

        {/* Conseils */}
        <View style={styles.tipsContainer}>
          <Text style={styles.tipsTitle}>💪 Conseil du jour</Text>
          <Text style={styles.tipsText}>
            Entraînez-vous 20 minutes par jour plutôt que 2 heures d'affilée. 
            La régularité est la clé de la réussite !
          </Text>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>
          Version 1.0 - Mise à jour avril 2026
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
    fontSize: 64,
    marginBottom: 10
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 8
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center"
  },
  statsContainer: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 15
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between"
  },
  statCard: {
    width: "48%",
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    marginBottom: 10
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#3B82F6",
    marginBottom: 5
  },
  statLabel: {
    fontSize: 12,
    color: "#6B7280"
  },
  infoContainer: {
    backgroundColor: "#EFF6FF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15
  },
  infoIcon: {
    fontSize: 28,
    marginRight: 12,
    width: 40
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E3A8A",
    marginBottom: 2
  },
  infoText: {
    fontSize: 14,
    color: "#3B82F6"
  },
  buttonsContainer: {
    marginBottom: 20
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  buttonExam: {
    backgroundColor: "#3B82F6"
  },
  buttonPractice: {
    backgroundColor: "#10B981"
  },
  buttonReview: {
    backgroundColor: "#F59E0B"
  },
  buttonIcon: {
    fontSize: 32,
    marginRight: 15
  },
  buttonTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "white",
    marginBottom: 2
  },
  buttonSubtitle: {
    fontSize: 13,
    color: "rgba(255,255,255,0.9)"
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 20
  },
  tipsContainer: {
    backgroundColor: "#FEF3C7",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#92400E",
    marginBottom: 8
  },
  tipsText: {
    fontSize: 14,
    color: "#78350F",
    lineHeight: 20
  },
  footer: {
    textAlign: "center",
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 20
  }
});