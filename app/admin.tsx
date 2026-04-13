// app/admin.tsx
import { Picker } from '@react-native-picker/picker';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View
} from 'react-native';
import {
    addQuestion,
    deleteQuestion,
    getQuestionsStats,
    getStoredQuestions,
    importAllQuestions,
    resetAllQuestions,
    updateQuestion
} from '../utils/importQuestions';

interface Question {
  id: number;
  category: string;
  theme: string;
  difficulty: 'facile' | 'moyen' | 'difficile';
  question: string;
  choices: string[];
  answer: number;
  explanation: string;
  points?: number;
  created_at?: string;
}

export default function AdminPanel() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // Formulaire pour ajouter/modifier
  const [formData, setFormData] = useState({
    category: '',
    theme: '',
    difficulty: 'moyen' as 'facile' | 'moyen' | 'difficile',
    question: '',
    choices: ['', '', '', ''],
    answer: 0,
    explanation: ''
  });

  // Charger les données au démarrage
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const storedQuestions = await getStoredQuestions();
    const storedStats = await getQuestionsStats();
    setQuestions(storedQuestions);
    setStats(storedStats);
    setLoading(false);
  };

  const resetForm = () => {
    setFormData({
      category: '',
      theme: '',
      difficulty: 'moyen',
      question: '',
      choices: ['', '', '', ''],
      answer: 0,
      explanation: ''
    });
    setSelectedQuestion(null);
    setIsEditing(false);
  };

  const handleSave = async () => {
    // Validation
    if (!formData.question.trim()) {
      Alert.alert('Erreur', 'La question est requise');
      return;
    }
    if (formData.choices.some(c => !c.trim())) {
      Alert.alert('Erreur', 'Toutes les options sont requises');
      return;
    }

    const newQuestion: Omit<Question, 'id'> = {
      category: formData.category,
      theme: formData.theme,
      difficulty: formData.difficulty,
      question: formData.question,
      choices: formData.choices,
      answer: formData.answer,
      explanation: formData.explanation
    };

    let success;
    if (isEditing && selectedQuestion) {
      success = await updateQuestion(selectedQuestion.id, newQuestion);
    } else {
      success = await addQuestion(newQuestion as Question);
    }

    if (success) {
      Alert.alert('Succès', isEditing ? 'Question modifiée' : 'Question ajoutée');
      resetForm();
      loadData();
    } else {
      Alert.alert('Erreur', "Impossible d'enregistrer la question");
    }
  };

  const handleDelete = (question: Question) => {
    Alert.alert(
      'Supprimer',
      `Êtes-vous sûr de vouloir supprimer la question ${question.id} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            const success = await deleteQuestion(question.id);
            if (success) {
              Alert.alert('Succès', 'Question supprimée');
              loadData();
              if (selectedQuestion?.id === question.id) resetForm();
            } else {
              Alert.alert('Erreur', 'Impossible de supprimer');
            }
          }
        }
      ]
    );
  };

  const handleImportSample = () => {
    Alert.alert(
      'Importer les exemples',
      'Cela va remplacer toutes les questions existantes. Continuer ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Importer',
          onPress: async () => {
            const success = await importAllQuestions(true);
            if (success) {
              Alert.alert('Succès', 'Questions exemples importées');
              loadData();
              resetForm();
            } else {
              Alert.alert('Erreur', "Impossible d'importer");
            }
          }
        }
      ]
    );
  };

  const handleResetAll = () => {
    Alert.alert(
      'Réinitialiser tout',
      '⚠️ Cette action supprimera TOUTES les questions. Êtes-vous absolument sûr ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Oui, tout supprimer',
          style: 'destructive',
          onPress: async () => {
            const success = await resetAllQuestions();
            if (success) {
              Alert.alert('Succès', 'Toutes les questions ont été supprimées');
              loadData();
              resetForm();
            } else {
              Alert.alert('Erreur', 'Impossible de réinitialiser');
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📝 Administration</Text>
        <Text style={styles.subtitle}>Gestion des questions du code</Text>
      </View>

      {/* Statistiques */}
      {stats && (
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>📊 Statistiques</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.total}</Text>
              <Text style={styles.statLabel}>Questions totales</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.difficulties.facile}</Text>
              <Text style={styles.statLabel}>Faciles</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.difficulties.moyen}</Text>
              <Text style={styles.statLabel}>Moyennes</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.difficulties.difficile}</Text>
              <Text style={styles.statLabel}>Difficiles</Text>
            </View>
          </View>
          <Text style={styles.lastUpdated}>
            Dernière mise à jour : {new Date(stats.lastUpdated).toLocaleString()}
          </Text>
        </View>
      )}

      {/* Formulaire */}
      <View style={styles.formContainer}>
        <Text style={styles.sectionTitle}>
          {isEditing ? '✏️ Modifier la question' : '➕ Ajouter une question'}
        </Text>

        <Text style={styles.label}>Catégorie *</Text>
        <TextInput
          style={styles.input}
          value={formData.category}
          onChangeText={(text) => setFormData({ ...formData, category: text })}
          placeholder="Ex: signalisation, circulation..."
        />

        <Text style={styles.label}>Thème *</Text>
        <TextInput
          style={styles.input}
          value={formData.theme}
          onChangeText={(text) => setFormData({ ...formData, theme: text })}
          placeholder="Ex: panneaux danger, priorités..."
        />

        <Text style={styles.label}>Difficulté *</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={formData.difficulty}
            onValueChange={(value) => setFormData({ ...formData, difficulty: value })}
          >
            <Picker.Item label="Facile" value="facile" />
            <Picker.Item label="Moyen" value="moyen" />
            <Picker.Item label="Difficile" value="difficile" />
          </Picker>
        </View>

        <Text style={styles.label}>Question *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={formData.question}
          onChangeText={(text) => setFormData({ ...formData, question: text })}
          placeholder="Entrez la question..."
          multiline
        />

        {formData.choices.map((choice, index) => (
          <View key={index}>
            <Text style={styles.label}>Option {String.fromCharCode(65 + index)} *</Text>
            <TextInput
              style={styles.input}
              value={choice}
              onChangeText={(text) => {
                const newChoices = [...formData.choices];
                newChoices[index] = text;
                setFormData({ ...formData, choices: newChoices });
              }}
              placeholder={`Option ${String.fromCharCode(65 + index)}`}
            />
          </View>
        ))}

        <Text style={styles.label}>Bonne réponse * (0-3)</Text>
        <TextInput
          style={styles.input}
          value={String(formData.answer)}
          onChangeText={(text) => {
            const num = parseInt(text);
            if (!isNaN(num) && num >= 0 && num <= 3) {
              setFormData({ ...formData, answer: num });
            }
          }}
          keyboardType="numeric"
        />

        <Text style={styles.label}>Explication *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={formData.explanation}
          onChangeText={(text) => setFormData({ ...formData, explanation: text })}
          placeholder="Expliquez pourquoi la réponse est correcte..."
          multiline
        />

        <View style={styles.buttonGroup}>
          <Pressable style={[styles.button, styles.buttonSave]} onPress={handleSave}>
            <Text style={styles.buttonText}>
              {isEditing ? '💾 Mettre à jour' : '💾 Ajouter'}
            </Text>
          </Pressable>
          
          {isEditing && (
            <Pressable style={[styles.button, styles.buttonCancel]} onPress={resetForm}>
              <Text style={styles.buttonText}>❌ Annuler</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Liste des questions */}
      <View style={styles.listContainer}>
        <Text style={styles.sectionTitle}>📋 Liste des questions ({questions.length})</Text>
        
        {questions.slice(0, 20).map((q) => (
          <View key={q.id} style={styles.questionCard}>
            <View style={styles.questionHeader}>
              <Text style={styles.questionId}>#{q.id}</Text>
              <View style={[styles.difficultyBadge, getDifficultyStyle(q.difficulty)]}>
                <Text style={styles.difficultyText}>{q.difficulty}</Text>
              </View>
            </View>
            <Text style={styles.questionText} numberOfLines={2}>
              {q.question}
            </Text>
            <Text style={styles.questionMeta}>
              {q.category} / {q.theme}
            </Text>
            <View style={styles.cardButtons}>
              <Pressable
                style={[styles.cardButton, styles.editButton]}
                onPress={() => {
                  setFormData({
                    category: q.category,
                    theme: q.theme,
                    difficulty: q.difficulty,
                    question: q.question,
                    choices: [...q.choices],
                    answer: q.answer,
                    explanation: q.explanation
                  });
                  setSelectedQuestion(q);
                  setIsEditing(true);
                }}
              >
                <Text style={styles.cardButtonText}>✏️</Text>
              </Pressable>
              <Pressable
                style={[styles.cardButton, styles.deleteButton]}
                onPress={() => handleDelete(q)}
              >
                <Text style={styles.cardButtonText}>🗑️</Text>
              </Pressable>
            </View>
          </View>
        ))}
        
        {questions.length > 20 && (
          <Text style={styles.moreText}>
            + {questions.length - 20} autres questions...
          </Text>
        )}
      </View>

      {/* Actions globales */}
      <View style={styles.actionsContainer}>
        <Text style={styles.sectionTitle}>⚙️ Actions globales</Text>
        
        <Pressable style={[styles.button, styles.buttonSecondary]} onPress={handleImportSample}>
          <Text style={styles.buttonText}>📥 Importer les questions exemples</Text>
        </Pressable>
        
        <Pressable style={[styles.button, styles.buttonDanger]} onPress={handleResetAll}>
          <Text style={styles.buttonText}>⚠️ Réinitialiser toutes les questions</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const getDifficultyStyle = (difficulty: string) => {
  switch (difficulty) {
    case 'facile':
      return { backgroundColor: '#D1FAE5' };
    case 'moyen':
      return { backgroundColor: '#FEF3C7' };
    case 'difficile':
      return { backgroundColor: '#FEE2E2' };
    default:
      return { backgroundColor: '#E5E7EB' };
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB'
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6B7280'
  },
  header: {
    backgroundColor: '#3B82F6',
    padding: 20,
    paddingTop: 40,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white'
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 5
  },
  statsContainer: {
    backgroundColor: 'white',
    margin: 15,
    padding: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    padding: 10,
    borderRadius: 8,
    marginHorizontal: 4
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#3B82F6'
  },
  statLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 4
  },
  lastUpdated: {
    fontSize: 11,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 8
  },
  formContainer: {
    backgroundColor: 'white',
    margin: 15,
    padding: 15,
    borderRadius: 12
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginTop: 12,
    marginBottom: 4
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 10,
    fontSize: 14
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top'
  },
  pickerContainer: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    marginBottom: 4
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20
  },
  button: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center'
  },
  buttonSave: {
    backgroundColor: '#10B981'
  },
  buttonCancel: {
    backgroundColor: '#6B7280'
  },
  buttonSecondary: {
    backgroundColor: '#3B82F6'
  },
  buttonDanger: {
    backgroundColor: '#EF4444'
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600'
  },
  listContainer: {
    backgroundColor: 'white',
    margin: 15,
    padding: 15,
    borderRadius: 12
  },
  questionCard: {
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB'
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  questionId: {
    fontSize: 12,
    color: '#6B7280'
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: '500'
  },
  questionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
    marginBottom: 6
  },
  questionMeta: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 8
  },
  cardButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8
  },
  cardButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center'
  },
  editButton: {
    backgroundColor: '#3B82F6'
  },
  deleteButton: {
    backgroundColor: '#EF4444'
  },
  cardButtonText: {
    fontSize: 16
  },
  moreText: {
    textAlign: 'center',
    color: '#6B7280',
    fontSize: 12,
    marginTop: 8
  },
  actionsContainer: {
    backgroundColor: 'white',
    margin: 15,
    padding: 15,
    borderRadius: 12,
    marginBottom: 30
  }
});