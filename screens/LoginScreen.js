import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!phone || !password) {
      Alert.alert('Error', 'Please enter both phone number and password');
      return;
    }
    setIsLoading(true);
    try {
      const result = await login(phone, password);
      if (!result.success) {
        Alert.alert('Login Failed', result.error || 'Invalid credentials');
      }
    } catch (error) {
      Alert.alert('Error', 'Network error, please try again');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <View style={styles.innerContainer}>
        <Text style={styles.title}>🏠 MiniRent</Text>
        <Text style={styles.subtitle}>Tenant Login</Text>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>📞 Phone Number</Text>
          <TextInput
            style={styles.input}
            placeholder="0712345678"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
            maxLength={10}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>🔐 Password</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., SR-12"
            autoCapitalize="characters"
            value={password}
            onChangeText={setPassword}
            maxLength={20}
          />
          <Text style={styles.hint}>Your password is property code + room number (e.g., SR-12)</Text>
        </View>

        <TouchableOpacity style={styles.loginButton} onPress={handleLogin} disabled={isLoading}>
          {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginButtonText}>Login</Text>}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  innerContainer: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  title: { fontSize: 34, fontWeight: 'bold', color: '#27ae60', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#7f8c8d', textAlign: 'center', marginBottom: 48 },
  inputContainer: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#2c3e50', marginBottom: 8 },
  input: { backgroundColor: '#fff', borderRadius: 12, padding: 14, fontSize: 16, borderWidth: 1, borderColor: '#e0e0e0' },
  hint: { fontSize: 12, color: '#7f8c8d', marginTop: 4 },
  loginButton: { backgroundColor: '#27ae60', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 20 },
  loginButtonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});
