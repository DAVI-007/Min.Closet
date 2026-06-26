import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AuthScreen, ClosetLogo, InputPill, PurpleButton, TextAction, colors } from '@/components/min-closet-ui';
import { apiRequest } from '@/services/api';

export default function Cadastro() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function cadastrar() {
    if (!nome.trim() || !email.trim() || !senha.trim()) {
      Alert.alert('Cadastro', 'Preencha nome, e-mail e senha.');
      return;
    }

    try {
      setCarregando(true);
      await apiRequest('/usuarios/cadastro', {
        method: 'POST',
        body: { nome, email, senha },
      });
      Alert.alert('Cadastro', 'Conta criada com sucesso. Agora faça login.');
      router.replace('/login');
    } catch (error) {
      Alert.alert('Cadastro', error instanceof Error ? error.message : 'Erro ao cadastrar.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <AuthScreen>
      <ClosetLogo />
      <Text style={styles.subtitle}>Crie sua conta</Text>

      <View style={styles.form}>
        <InputPill icon="person-circle-outline" placeholder="Nome" value={nome} onChangeText={setNome} />
        <InputPill icon="mail-outline" placeholder="E-mail" value={email} keyboardType="email-address" onChangeText={setEmail} />
        <InputPill icon="lock-closed-outline" placeholder="Senha" value={senha} secureTextEntry onChangeText={setSenha} />
        <View style={styles.buttonSpace}>
          <PurpleButton label={carregando ? 'Cadastrando...' : 'Cadastrar'} onPress={cadastrar} disabled={carregando} />
        </View>
      </View>

      <TextAction label="Entrar" onPress={() => router.push('/login')} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  subtitle: {
    color: colors.purple,
    fontSize: 24,
    marginBottom: 65,
  },
  form: {
    width: '100%',
  },
  buttonSpace: {
    marginTop: 38,
  },
});
