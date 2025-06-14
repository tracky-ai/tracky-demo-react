import React, { useEffect, useState, useRef } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import { Tracky } from './tracky';

// Configuration
const CONFIG = {
  appsFlyerDevKey: '<YOUR_DEV_KEY>',
  appleAppID: '<APPLE_APP_ID>',
  websiteID: '<TRACKY_WEBSITE_ID>',
};

const App: React.FC = () => {
  const [logs, setLogs] = useState<string[]>([]);
  const trackyRef = useRef<Tracky>();

  // Add log line (similar to ViewController's addLine)
  const addLine = (line: string) => {
    console.log(line);
    setLogs(prev => [...prev, line + '\n']);
  };

  // Initialize Tracky
  useEffect(() => {
    const tracky = new Tracky(
      CONFIG.appsFlyerDevKey,
      CONFIG.appleAppID,
      CONFIG.websiteID
    );
    
    trackyRef.current = tracky;
    
    // Start Tracky with logging
    tracky.start((message) => {
      if (__DEV__) {
        addLine(message);
      }
    });
  }, []);

  // Purchase button handler
  const purchaseButtonAction = async () => {
    await trackyRef.current?.trackPurchase('USD', '9,99');
  };

  // Add to cart button handler
  const addToCartButtonAction = async () => {
    await trackyRef.current?.trackAddToCart();
  };

  const finalEventButtonAction = () => {
    addLine('Final event triggered');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollViewContent}
      >
        <Text style={styles.logText}>
          {logs.length > 0 ? logs.join('') : 'Lorem ipsum dolor sit er elit lamet, consectetaur cillium adipisicing pecu, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Nam liber te conscient to factor tum poen legum odioque civiuda.'}
        </Text>
      </ScrollView>
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={addToCartButtonAction}>
          <Text style={styles.buttonText}>Send AddToCart Event</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.button} onPress={purchaseButtonAction}>
          <Text style={styles.buttonText}>Send Purchase Event</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.button} onPress={finalEventButtonAction}>
          <Text style={styles.buttonText}>Send FinalEvent</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
    margin: 16,
    marginBottom: 0,
  },
  scrollViewContent: {
    padding: 10,
  },
  logText: {
    fontFamily: Platform.OS === 'ios' ? 'System' : 'normal',
    fontSize: 14,
    color: '#000000',
    lineHeight: 20,
  },
  buttonContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E0E0E0',
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 4,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default App;