import AsyncStorage from '@react-native-async-storage/async-storage';
import { FeedbackSubmission } from '@/components/FeedbackForm';

const FEEDBACK_STORAGE_KEY = '@calorie_tracker:feedback';
const FEEDBACK_SYNC_KEY = '@calorie_tracker:feedback_sync';

export class FeedbackService {
  /**
   * Save feedback to local storage
   */
  static async saveFeedback(feedback: FeedbackSubmission): Promise<void> {
    try {
      const existingFeedback = await this.getStoredFeedback();
      existingFeedback.push(feedback);
      await AsyncStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(existingFeedback));
    } catch (error) {
      console.error('Error saving feedback:', error);
      throw error;
    }
  }

  /**
   * Get all stored feedback
   */
  static async getStoredFeedback(): Promise<FeedbackSubmission[]> {
    try {
      const feedback = await AsyncStorage.getItem(FEEDBACK_STORAGE_KEY);
      return feedback ? JSON.parse(feedback) : [];
    } catch (error) {
      console.error('Error getting stored feedback:', error);
      return [];
    }
  }

  /**
   * Clear stored feedback (useful for testing or user request)
   */
  static async clearFeedback(): Promise<void> {
    try {
      await AsyncStorage.removeItem(FEEDBACK_STORAGE_KEY);
      await AsyncStorage.removeItem(FEEDBACK_SYNC_KEY);
    } catch (error) {
      console.error('Error clearing feedback:', error);
      throw error;
    }
  }

  /**
   * Get feedback statistics
   */
  static async getFeedbackStats(): Promise<{
    total: number;
    byType: Record<string, number>;
    averageRating: number;
  }> {
    try {
      const feedback = await this.getStoredFeedback();
      const stats = {
        total: feedback.length,
        byType: {} as Record<string, number>,
        averageRating: 0,
      };

      let totalRating = 0;
      let ratingCount = 0;

      feedback.forEach((item) => {
        stats.byType[item.type] = (stats.byType[item.type] || 0) + 1;
        if (item.rating) {
          totalRating += item.rating;
          ratingCount++;
        }
      });

      if (ratingCount > 0) {
        stats.averageRating = totalRating / ratingCount;
      }

      return stats;
    } catch (error) {
      console.error('Error getting feedback stats:', error);
      return { total: 0, byType: {}, averageRating: 0 };
    }
  }

  /**
   * Future: Sync feedback with backend
   */
  static async syncWithBackend(): Promise<boolean> {
    try {
      const feedback = await this.getStoredFeedback();
      const lastSync = await AsyncStorage.getItem(FEEDBACK_SYNC_KEY);
      
      if (!lastSync || feedback.length === 0) {
        return true;
      }

      // Here you would implement the actual backend sync
      // For now, we'll just mark as synced
      await AsyncStorage.setItem(FEEDBACK_SYNC_KEY, Date.now().toString());
      return true;
    } catch (error) {
      console.error('Error syncing feedback:', error);
      return false;
    }
  }
}
