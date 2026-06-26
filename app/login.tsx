import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AuthScreen, ClosetLogo, InputPill, PurpleButton, TextAction, colors } from '@/components/min-closet-ui';
import { apiRequest } from '@/services/api';
import { setCurrentUser, type Usuario } from '@/services/session';

type LoginResponse = {
  mensagem: string;
  usuario: Usuario;
};

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function entrar() {
    if (!email.trim() || !senha.trim()) {
      Alert.alert('Login', 'Digite e-mail e senha.');
      return;
    }

    try {
      setCarregando(true);
      const resposta = await apiRequest<LoginResponse>('/usuarios/login', {
        method: 'POST',
        body: { email, senha },
      });
      setCurrentUser(resposta.usuario);
      router.replace('/(tabs)/home');
    } catch (error) {
      Alert.alert('Login', error instanceof Error ? error.message : 'Erro ao entrar.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <AuthScreen>
      <ClosetLogo />
      <Text style={styles.subtitle}>Seu estilo começa aqui!</Text>

      <View style={styles.form}>
        <InputPill icon="mail-outline" placeholder="E-mail" value={email} keyboardType="email-address" onChangeText={setEmail} />
        <InputPill icon="lock-closed-outline" placeholder="Senha" value={senha} secureTextEntry onChangeText={setSenha} />
        <View style={styles.buttonSpace}>
          <PurpleButton label={carregando ? 'Entrando...' : 'Entrar'} onPress={entrar} disabled={carregando} />
        </View>
      </View>

      <View style={styles.actions}>
        <TextAction label="Criar Conta" onPress={() => router.push('/cadastro')} />
        <TextAction label="Esqueceu Senha" onPress={() => router.push('/recuperar')} />
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  subtitle: {
    color: colors.purple,
    fontSize: 24,
    marginBottom: 92,
  },
  form: {
    width: '100%',
  },
  buttonSpace: {
    marginTop: 42,
  },
  actions: {
    alignItems: 'center',
    marginTop: 28,
  },
});
