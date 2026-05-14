import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Easing } from 'react-native';
import { router } from 'expo-router';
import useAuth from '@/hooks/useAuth';

export default function Splash() {
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;
  const slideUp = useRef(new Animated.Value(20)).current;
  const { isLoading, isAuthenticated } = useAuth();

  // Prevents the redirect from firing more than once
  const hasNavigated = useRef(false);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 6,
        tension: 50,
        useNativeDriver: true,
      }),
      Animated.timing(slideUp, {
        toValue: 0,
        duration: 600,
        delay: 200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    // Don't run again after first navigation
    if (hasNavigated.current) return;
    if (isLoading) return;

    hasNavigated.current = true;

    const timer = setTimeout(() => {
      router.replace(isAuthenticated ? '/(app)/dashboard' : '/(auth)/login');
    }, 1800);

    return () => clearTimeout(timer);
  }, [isLoading, isAuthenticated]);

  return (
    <View className="flex-1 bg-white items-center justify-center">
      <View className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-orange-100 opacity-50" />
      <View className="absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-orange-50 opacity-60" />

      <Animated.View
        style={{
          opacity: fade,
          transform: [{ scale }],
        }}
        className="items-center"
      >
        <View
          className="w-24 h-24 rounded-3xl bg-orange-500 items-center justify-center mb-6"
          style={{
            shadowColor: '#f97316',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.3,
            shadowRadius: 16,
            elevation: 10,
          }}
        >
          <Text className="text-white text-4xl font-bold">S</Text>
        </View>
      </Animated.View>

      <Animated.View
        style={{
          opacity: fade,
          transform: [{ translateY: slideUp }],
        }}
        className="items-center"
      >
        <Text className="text-3xl font-bold text-gray-900 tracking-tight">
          Stringer
        </Text>
        <Text className="text-sm text-gray-500 mt-1.5">
          OTV reporter portal
        </Text>
      </Animated.View>

      <View className="absolute bottom-12 items-center">
        <View className="w-8 h-0.5 bg-orange-500 rounded-full mb-3" />
        <Text className="text-xs text-gray-400 tracking-wider uppercase">
          Stories. Anywhere.
        </Text>
      </View>
    </View>
  );
}