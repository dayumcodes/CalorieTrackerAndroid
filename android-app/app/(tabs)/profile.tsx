import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, ActivityIndicator, Text, BackHandler, Platform, StatusBar as RNStatusBar } from 'react-native';
import { WebView, WebViewNavigation } from 'react-native-webview';
import { StatusBar } from 'expo-status-bar';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PROFILE_URL = 'https://calorietracker.in/profile';

export default function ProfileScreen() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const webViewRef = useRef<WebView>(null);
  const insets = useSafeAreaInsets();

  // Handle back button press for navigation within WebView
  useEffect(() => {
    const backAction = () => {
      if (webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, []);

  const handleWebViewNavigationStateChange = (newNavState: WebViewNavigation) => {
    // Update loading state
    setLoading(newNavState.loading);
    
    // Reset error state when navigation is successful
    if (!newNavState.loading && !newNavState.title?.includes('Error')) {
      setError(false);
      setErrorMessage(null);
    }
  };

  // Handle WebView errors
  const handleWebViewError = (syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    setError(true);
    setErrorMessage(nativeEvent.description || 'An error occurred while loading the profile page.');
    console.error('WebView error:', nativeEvent);
  };

  // Handle HTTP errors
  const handleHttpError = (syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    if (nativeEvent.statusCode >= 400) {
      setError(true);
      setErrorMessage(`HTTP Error: ${nativeEvent.statusCode}`);
      console.error('WebView HTTP error:', nativeEvent);
    }
  };

  const statusBarHeight = Platform.OS === 'android' ? RNStatusBar.currentHeight || 0 : 0;

  const reloadWebView = () => {
    if (webViewRef.current) {
      setError(false);
      setErrorMessage(null);
      setLoading(true);
      webViewRef.current.reload();
    }
  };

  // Custom JavaScript to inject for better profile page integration
  const injectedJavaScript = `
    // Ensure the feedback form is visible and accessible
    (function() {
      // Wait for the page to load completely
      if (document.readyState === 'complete') {
        enhanceProfilePage();
      } else {
        window.addEventListener('load', enhanceProfilePage);
      }
      
      function enhanceProfilePage() {
        // Add mobile-specific styling for the profile page
        const style = document.createElement('style');
        style.textContent = \`
          @media (max-width: 768px) {
            .container { padding: 1rem !important; }
            .feedback-section { margin-top: 1rem !important; }
          }
        \`;
        document.head.appendChild(style);
        
        // Ensure feedback form is mobile-friendly
        const feedbackForm = document.querySelector('[data-feedback-form]');
        if (feedbackForm) {
          feedbackForm.style.maxWidth = '100%';
        }
      }
    })();
    true;
  `;

  return (
    <View 
      style={[
        styles.container, 
        { 
          paddingTop: statusBarHeight,
          paddingBottom: insets.bottom || 10
        }
      ]}
    >
      <StatusBar style="auto" />
      
      <WebView
        ref={webViewRef}
        source={{ uri: PROFILE_URL }}
        style={styles.webview}
        onNavigationStateChange={handleWebViewNavigationStateChange}
        onError={handleWebViewError}
        onHttpError={handleHttpError}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        cacheEnabled={true}
        injectedJavaScript={injectedJavaScript}
        renderLoading={() => (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.loadingText}>Loading Profile...</Text>
          </View>
        )}
      />

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            {errorMessage || 'Unable to load the profile page. Please check your internet connection.'}
          </Text>
          <Text 
            style={styles.reloadText}
            onPress={reloadWebView}
          >
            Tap here to try again
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  webview: {
    flex: 1,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
  },
  errorContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    color: 'red',
    marginBottom: 20,
  },
  reloadText: {
    fontSize: 16,
    textAlign: 'center',
    color: 'blue',
    textDecorationLine: 'underline',
    marginTop: 20,
  },
});
