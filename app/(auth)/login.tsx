import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react-native';
import { router } from 'expo-router';
import useAuth from '@/hooks/useAuth';

export default function LoginScreen() {
  const { login } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<'username' | 'password' | null>(null);

  const isFormValid = username.trim() && password.trim();

  const handleSubmit = async () => {
    if (!isFormValid || loading) return;
    setLoading(true);
    setError('');

    const result = await login(username, password);

    if (result.success) {
      setUsername('');
      setPassword('');
      router.replace('/(app)/dashboard');
    } else {
      setError(result.message || 'Login failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Decorative gradient corner */}
          <View className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-orange-100 opacity-60" />
          <View className="absolute top-20 -left-20 w-64 h-64 rounded-full bg-orange-50 opacity-50" />

          <View className="flex-1 px-7 pt-12">
            {/* Brand mark */}
            <View
              className="w-14 h-14 rounded-2xl bg-orange-500 items-center justify-center mb-8"
              style={{
                shadowColor: '#f97316',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.25,
                shadowRadius: 12,
                elevation: 6,
              }}
            >
              <Text className="text-white text-2xl font-bold">S</Text>
            </View>

            {/* Hero text */}
            <Text className="text-4xl font-bold text-gray-900 leading-tight">
              Welcome
            </Text>
            <Text className="text-4xl font-bold text-orange-500 leading-tight">
              back.
            </Text>
            <Text className="text-base text-gray-500 mt-3">
              Sign in to continue reporting your stories.
            </Text>

            {/* Form */}
            <View className="mt-10">
              {/* Username field with floating label feel */}
              <View className="mb-5">
                <Text
                  className={`text-xs font-semibold mb-2 ${
                    focusedField === 'username'
                      ? 'text-orange-600'
                      : 'text-gray-500'
                  }`}
                >
                  USER ID
                </Text>
                <TextInput
                  value={username}
                  onChangeText={setUsername}
                  onFocus={() => setFocusedField('username')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Enter your mobile or username"
                  placeholderTextColor="#9ca3af"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                  className={`text-base text-gray-900 pb-3 border-b-2 ${
                    focusedField === 'username'
                      ? 'border-orange-500'
                      : error
                      ? 'border-red-300'
                      : 'border-gray-200'
                  }`}
                />
              </View>

              {/* Password field */}
              <View className="mb-3">
                <Text
                  className={`text-xs font-semibold mb-2 ${
                    focusedField === 'password'
                      ? 'text-orange-600'
                      : 'text-gray-500'
                  }`}
                >
                  PASSWORD
                </Text>
                <View className="flex-row items-center border-b-2"
                  style={{
                    borderColor:
                      focusedField === 'password'
                        ? '#f97316'
                        : error
                        ? '#fca5a5'
                        : '#e5e7eb',
                  }}
                >
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Enter your password"
                    placeholderTextColor="#9ca3af"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!loading}
                    onSubmitEditing={handleSubmit}
                    returnKeyType="go"
                    className="flex-1 text-base text-gray-900 pb-3"
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword((v) => !v)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    className="pb-3 pl-2"
                  >
                    {showPassword ? (
                      <EyeOff size={20} color="#9ca3af" />
                    ) : (
                      <Eye size={20} color="#9ca3af" />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Error */}
              {error ? (
                <View className="flex-row items-start mt-3 bg-red-50 rounded-lg px-3 py-2.5">
                  <AlertCircle size={14} color="#dc2626" />
                  <Text className="text-red-600 text-xs ml-2 flex-1 leading-tight">
                    {error}
                  </Text>
                </View>
              ) : null}

              {/* Forgot link */}
              <TouchableOpacity className="self-end mt-4 py-1" disabled={loading}>
                <Text className="text-orange-600 text-sm font-semibold">
                  Forgot password?
                </Text>
              </TouchableOpacity>

              {/* CTA */}
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={!isFormValid || loading}
                activeOpacity={0.85}
                className={`flex-row items-center justify-center rounded-2xl py-4 mt-6 ${
                  isFormValid && !loading ? 'bg-gray-900' : 'bg-gray-300'
                }`}
                style={
                  isFormValid && !loading
                    ? {
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 6 },
                        shadowOpacity: 0.2,
                        shadowRadius: 12,
                        elevation: 6,
                      }
                    : {}
                }
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Text className="text-white font-bold text-base mr-2">
                      Sign In
                    </Text>
                    <ArrowRight size={18} color="#fff" />
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Footer */}
          <View className="px-7 pb-6 mt-6">
            <View className="flex-row items-center justify-center">
              <View className="flex-1 h-px bg-gray-200" />
              <Text className="text-[10px] text-gray-400 mx-3 tracking-wider uppercase">
                OTV Reporter Portal
              </Text>
              <View className="flex-1 h-px bg-gray-200" />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}