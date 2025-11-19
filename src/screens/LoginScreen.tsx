import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { Button, Input, Layout, Text } from '@ui-kitten/components';
import { useAuthStore } from '../store/auth';

export default function LoginScreen({ onGoRegister }: { onGoRegister: () => void }) {
  const { login, loading, error } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const onLogin = async () => {
    await login(email.trim(), password);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <Layout style={{ flex: 1, padding: 24, justifyContent: 'center' }}>
        <Text category="h4" style={{ marginBottom: 16 }}>
          Bienvenido de nuevo
        </Text>
        <Input
          placeholder="Correo electrónico"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          style={{ marginBottom: 12 }}
        />
        <Input
          placeholder="Contraseña"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={{ marginBottom: 12 }}
        />
        {error ? (
          <Text status="danger" style={{ marginBottom: 12 }}>
            {error}
          </Text>
        ) : null}
        <Button onPress={onLogin} disabled={loading} style={{ marginBottom: 12 }}>
          {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
        </Button>
        <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
          <Text appearance="hint">¿No tienes una cuenta? </Text>
          <Text status="primary" onPress={onGoRegister}>
            Regístrate
          </Text>
        </View>
      </Layout>
    </KeyboardAvoidingView>
  );
}
