import React from 'react';
import { Stack } from 'expo-router';
import withAuth from '@/hoc/withAuth';

function AppLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}

export default withAuth(AppLayout);