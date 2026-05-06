import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import useAuth from '@/hooks/useAuth';

export function withAuth<P extends object>(Component: React.ComponentType<P>) {
  return function ProtectedComponent(props: P) {
    const { user, isLoading, isAuthenticated } = useAuth();

    if (isLoading || !user) {
      if (!isLoading && !isAuthenticated) {
        return <Redirect href="/(auth)/login" />;
      }
      return (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
          <ActivityIndicator size="large" color="#f97316" />
        </View>
      );
    }

    return <Component {...props} />;
  };
}

export default withAuth;