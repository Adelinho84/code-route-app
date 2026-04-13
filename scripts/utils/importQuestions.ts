// utils/importQuestions.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import questionsComplete from '../data/questions_complete.json';
import questionsSample from '../data/questions_sample.json';

// Types pour TypeScript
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

interface QuestionsStats {
  total: number;
  categories: Record<string, number>;
  difficulties: {
    facile: number;
    moyen: number;
    difficile: number;
  };
  lastUpdated: string;
}

/**
 * Importe toutes les questions dans AsyncStorage
 */
export const importAllQuestions = async (useSample: boolean = false): Promise<boolean> => {
  try {
    const questionsToImport = useSample ? questionsSample : questionsComplete;
    
    // Vérifier si les questions existent déjà
    const existingQuestions = await AsyncStorage.getItem('allQuestions');
    
    if (existingQuestions && !useSample) {
      console.log('⚠️ Des questions existent déjà. Annulation de l\'import.');
      return false;
    }
    
    // Sauvegarder toutes les questions
    await AsyncStorage.setItem('allQuestions', JSON.stringify(questionsToImport));
    
    // Générer et sauvegarder les statistiques
    const stats = generateStats(questionsToImport as Question[]);
    await AsyncStorage.setItem('questionsStats', JSON.stringify(stats));
    
    console.log(`✅ ${questionsToImport.length} questions importées avec succès !`);
    return true;
  } catch (error) {
    console.error('❌ Erreur lors de l\'importation:', error);
    return false;
  }
};

/**
 * Importe uniquement les questions d'une catégorie spécifique
 */
export const importQuestionsByCategory = async (category: string): Promise<boolean> => {
  try {
    const allQuestions = await getStoredQuestions();
    const filteredQuestions = allQuestions.filter(q => q.category === category);
    
    await AsyncStorage.setItem('currentQuestions', JSON.stringify(filteredQuestions));
    console.log(`✅ ${filteredQuestions.length} questions de la catégorie "${category}" importées`);
    return true;
  } catch (error) {
    console.error('❌ Erreur:', error);
    return false;
  }
};

/**
 * Récupère toutes les questions stockées
 */
export const getStoredQuestions = async (): Promise<Question[]> => {
  try {
    const questions = await AsyncStorage.getItem('allQuestions');
    return questions ? JSON.parse(questions) : [];
  } catch (error) {
    console.error('❌ Erreur récupération:', error);
    return [];
  }
};

/**
 * Récupère les statistiques des questions
 */
export const getQuestionsStats = async (): Promise<QuestionsStats | null> => {
  try {
    const stats = await AsyncStorage.getItem('questionsStats');
    return stats ? JSON.parse(stats) : null;
  } catch (error) {
    console.error('❌ Erreur récupération stats:', error);
    return null;
  }
};

/**
 * Ajoute une nouvelle question
 */
export const addQuestion = async (question: Question): Promise<boolean> => {
  try {
    const allQuestions = await getStoredQuestions();
    const newId = Math.max(...allQuestions.map(q => q.id), 0) + 1;
    
    const newQuestion = {
      ...question,
      id: newId,
      created_at: new Date().toISOString()
    };
    
    allQuestions.push(newQuestion);
    await AsyncStorage.setItem('allQuestions', JSON.stringify(allQuestions));
    
    // Mettre à jour les stats
    const updatedStats = generateStats(allQuestions);
    await AsyncStorage.setItem('questionsStats', JSON.stringify(updatedStats));
    
    console.log(`✅ Question ajoutée avec l'ID ${newId}`);
    return true;
  } catch (error) {
    console.error('❌ Erreur ajout question:', error);
    return false;
  }
};

/**
 * Modifie une question existante
 */
export const updateQuestion = async (id: number, updatedQuestion: Partial<Question>): Promise<boolean> => {
  try {
    const allQuestions = await getStoredQuestions();
    const index = allQuestions.findIndex(q => q.id === id);
    
    if (index === -1) {
      console.error(`❌ Question avec ID ${id} non trouvée`);
      return false;
    }
    
    allQuestions[index] = { ...allQuestions[index], ...updatedQuestion };
    await AsyncStorage.setItem('allQuestions', JSON.stringify(allQuestions));
    
    // Mettre à jour les stats
    const updatedStats = generateStats(allQuestions);
    await AsyncStorage.setItem('questionsStats', JSON.stringify(updatedStats));
    
    console.log(`✅ Question ${id} modifiée`);
    return true;
  } catch (error) {
    console.error('❌ Erreur modification:', error);
    return false;
  }
};

/**
 * Supprime une question
 */
export const deleteQuestion = async (id: number): Promise<boolean> => {
  try {
    const allQuestions = await getStoredQuestions();
    const filteredQuestions = allQuestions.filter(q => q.id !== id);
    
    if (filteredQuestions.length === allQuestions.length) {
      console.error(`❌ Question ${id} non trouvée`);
      return false;
    }
    
    await AsyncStorage.setItem('allQuestions', JSON.stringify(filteredQuestions));
    
    // Mettre à jour les stats
    const updatedStats = generateStats(filteredQuestions);
    await AsyncStorage.setItem('questionsStats', JSON.stringify(updatedStats));
    
    console.log(`✅ Question ${id} supprimée`);
    return true;
  } catch (error) {
    console.error('❌ Erreur suppression:', error);
    return false;
  }
};

/**
 * Génère les statistiques des questions
 */
const generateStats = (questions: Question[]): QuestionsStats => {
  const categories: Record<string, number> = {};
  let facile = 0;
  let moyen = 0;
  let difficile = 0;
  
  questions.forEach(q => {
    // Compter par catégorie
    categories[q.category] = (categories[q.category] || 0) + 1;
    
    // Compter par difficulté
    if (q.difficulty === 'facile') facile++;
    else if (q.difficulty === 'moyen') moyen++;
    else if (q.difficulty === 'difficile') difficile++;
  });
  
  return {
    total: questions.length,
    categories,
    difficulties: { facile, moyen, difficile },
    lastUpdated: new Date().toISOString()
  };
};

/**
 * Réinitialise toutes les questions (supprime tout)
 */
export const resetAllQuestions = async (): Promise<boolean> => {
  try {
    await AsyncStorage.removeItem('allQuestions');
    await AsyncStorage.removeItem('questionsStats');
    await AsyncStorage.removeItem('currentQuestions');
    console.log('✅ Toutes les questions ont été réinitialisées');
    return true;
  } catch (error) {
    console.error('❌ Erreur réinitialisation:', error);
    return false;
  }
};

/**
 * Exporte les questions en JSON (pour backup)
 */
export const exportQuestionsToJSON = async (): Promise<string | null> => {
  try {
    const allQuestions = await getStoredQuestions();
    const jsonString = JSON.stringify(allQuestions, null, 2);
    console.log('✅ Export JSON réussi');
    return jsonString;
  } catch (error) {
    console.error('❌ Erreur export:', error);
    return null;
  }
};