import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Platform,
} from 'react-native';
import { ThemedView } from './ThemedView';
import { ThemedText } from './ThemedText';
import { Collapsible } from './Collapsible';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface FeedbackSubmission {
  id: string;
  type: 'bug' | 'feature' | 'general' | 'rating';
  title: string;
  description: string;
  rating?: number;
  timestamp: number;
  deviceInfo: {
    platform: string;
    version: string;
    appVersion: string;
  };
}

export function FeedbackForm() {
  const [feedbackType, setFeedbackType] = useState<'bug' | 'feature' | 'general' | 'rating'>('general');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [rating, setRating] = useState(5);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const feedback: FeedbackSubmission = {
        id: Date.now().toString(),
        type: feedbackType,
        title: title.trim(),
        description: description.trim(),
        rating: feedbackType === 'rating' ? rating : undefined,
        timestamp: Date.now(),
        deviceInfo: {
          platform: Platform.OS,
          version: Platform.Version.toString(),
          appVersion: '1.0.9',
        },
      };

      // Save to local storage
      const existingFeedback = await AsyncStorage.getItem('@calorie_tracker:feedback');
      const feedbackArray = existingFeedback ? JSON.parse(existingFeedback) : [];
      feedbackArray.push(feedback);
      await AsyncStorage.setItem('@calorie_tracker:feedback', JSON.stringify(feedbackArray));

      // Show success message
      Alert.alert(
        'Thank You!',
        'Your feedback has been submitted successfully. We appreciate your input!',
        [{ text: 'OK', onPress: () => resetForm() }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to submit feedback. Please try again.');
      console.error('Feedback submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setRating(5);
    setFeedbackType('general');
  };

  const renderRatingStars = () => {
    if (feedbackType !== 'rating') return null;
    
    return (
      <View style={styles.ratingContainer}>
        <ThemedText style={styles.ratingLabel}>Rate your experience:</ThemedText>
        <View style={styles.starsContainer}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity
              key={star}
              onPress={() => setRating(star)}
              style={styles.starButton}
            >
              <ThemedText style={[styles.star, star <= rating && styles.starFilled]}>
                {star <= rating ? '★' : '☆'}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>
        <ThemedText style={styles.ratingText}>{rating}/5 stars</ThemedText>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.formContainer}>
        <ThemedText type="title" style={styles.title}>
          Share Your Feedback
        </ThemedText>
        
        <ThemedText style={styles.subtitle}>
          Help us improve Calorie Tracker by sharing your thoughts, reporting bugs, or suggesting new features.
        </ThemedText>

        {/* Feedback Type Selection */}
        <Collapsible title="Feedback Type">
          <View style={styles.typeContainer}>
            {(['bug', 'feature', 'general', 'rating'] as const).map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.typeButton,
                  feedbackType === type && styles.typeButtonActive
                ]}
                onPress={() => setFeedbackType(type)}
              >
                <ThemedText style={[
                  styles.typeButtonText,
                  feedbackType === type && styles.typeButtonTextActive
                ]}>
                  {type === 'bug' && '🐛 Bug Report'}
                  {type === 'feature' && '💡 Feature Request'}
                  {type === 'general' && '💬 General Feedback'}
                  {type === 'rating' && '⭐ App Rating'}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </Collapsible>

        {/* Rating Stars */}
        {renderRatingStars()}

        {/* Title Input */}
        <View style={styles.inputContainer}>
          <ThemedText style={styles.label}>
            {feedbackType === 'bug' ? 'Brief description of the issue:' :
             feedbackType === 'feature' ? 'Feature name:' :
             feedbackType === 'rating' ? 'What would you like to rate?' :
             'Subject:'}
          </ThemedText>
          <TextInput
            style={styles.textInput}
            value={title}
            onChangeText={setTitle}
            placeholder="Enter a title for your feedback"
            placeholderTextColor="#666"
            maxLength={100}
          />
        </View>

        {/* Description Input */}
        <View style={styles.inputContainer}>
          <ThemedText style={styles.label}>
            {feedbackType === 'bug' ? 'Detailed description (steps to reproduce, expected vs actual behavior):' :
             feedbackType === 'feature' ? 'Describe the feature and why it would be useful:' :
             feedbackType === 'rating' ? 'Additional comments (optional):' :
             'Your feedback:'}
          </ThemedText>
          <TextInput
            style={styles.textArea}
            value={description}
            onChangeText={setDescription}
            placeholder="Provide detailed information..."
            placeholderTextColor="#666"
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            maxLength={1000}
          />
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          <ThemedText style={styles.submitButtonText}>
            {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
          </ThemedText>
        </TouchableOpacity>

        {/* Additional Info */}
        <Collapsible title="What happens to your feedback?">
          <ThemedText style={styles.infoText}>
            • Your feedback is stored locally on your device{'\n'}
            • We review all submissions to improve the app{'\n'}
            • Bug reports help us fix issues faster{'\n'}
            • Feature requests influence our development roadmap{'\n'}
            • Your privacy is protected - no personal data is collected
          </ThemedText>
        </Collapsible>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  formContainer: {
    padding: 20,
    gap: 20,
  },
  title: {
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    textAlign: 'center',
    opacity: 0.8,
    marginBottom: 20,
  },
  typeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
  },
  typeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: 'transparent',
  },
  typeButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  typeButtonText: {
    fontSize: 14,
    color: '#666',
  },
  typeButtonTextActive: {
    color: 'white',
  },
  ratingContainer: {
    alignItems: 'center',
    gap: 10,
  },
  ratingLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 5,
  },
  starButton: {
    padding: 5,
  },
  star: {
    fontSize: 30,
    color: '#ddd',
  },
  starFilled: {
    color: '#FFD700',
  },
  ratingText: {
    fontSize: 14,
    opacity: 0.8,
  },
  inputContainer: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
    color: '#333',
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
    color: '#333',
    minHeight: 120,
  },
  submitButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  infoText: {
    lineHeight: 22,
    opacity: 0.8,
  },
});
