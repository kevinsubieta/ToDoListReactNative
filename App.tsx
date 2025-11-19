import React, { useEffect, useState } from 'react';
import { StatusBar, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as eva from '@eva-design/eva';
import { ApplicationProvider, IconRegistry, Layout, Spinner, Text } from '@ui-kitten/components';
import { EvaIconsPack } from '@ui-kitten/eva-icons';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import TodoScreen from './src/screens/TodoScreen';
import { useAuthStore } from './src/store/auth';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <IconRegistry icons={EvaIconsPack} />
      <ApplicationProvider {...eva} theme={isDarkMode ? eva.dark : eva.light}>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <AppContent />
      </ApplicationProvider>
    </SafeAreaProvider>
  );
}

function AppContent() {
  const { session, init, loading } = useAuthStore();
  const [route, setRoute] = useState<'login' | 'register'>('login');

  useEffect(() => {
    init();
  }, [init]);

  if (loading) {
    return (
      <Layout style={styles.center}>
        <Spinner />
        <Text appearance="hint" style={{ marginTop: 8 }}>Cargando...</Text>
      </Layout>
    );
  }

  if (!session) {
    return route === 'login' ? (
      <LoginScreen onGoRegister={() => setRoute('register')} />
    ) : (
      <RegisterScreen onGoLogin={() => setRoute('login')} />
    );
  }

  return <TodoScreen />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default App;
