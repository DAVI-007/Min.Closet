import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { AuthScreen, ClosetLogo, InputPill, PurpleButton } from '@/components/min-closet-ui';
import { apiRequest } from '@/services/api';
import { getRecoveryData, setRecoveryData } from '@/services/session';

export default function NovaSenha() {
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function confirmar() {
    const dados = getRecoveryData();
    if (!dados.email || !dados.codigo) {
      Alert.alert('Senha', 'Confirme o código antes de redefinir sua senha.');
      router.replace('/recuperar');
      return;
    }

    if (!senha || senha !== confirmacao) {
      Alert.alert('Senha', 'As senhas precisam ser iguais.');
      return;
    }

    try {
      setCarregando(true);
      await apiRequest('/usuarios/redefinir-senha', {
        method: 'POST',
        body: { email: dados.email, codigo: dados.codigo, novaSenha: senha },
      });
      setRecoveryData('', '');
      Alert.alert('Senha', 'Senha redefinida com sucesso.');
      router.replace('/login');
    } catch (error) {
      Alert.alert('Senha', error instanceof Error ? error.message : 'Erro ao redefinir senha.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <AuthScreen>
      <ClosetLogo />
      <View style={styles.spacer} />
      <InputPill icon="lock-closed-outline" placeholder="Nova senha" value={senha} secureTextEntry onChangeText={setSenha} />
      <InputPill icon="lock-closed-outline" placeholder="Confirmar senha" value={confirmacao} secureTextEntry onChangeText={setConfirmacao} />
      <View style={styles.buttonSpace}>
        <PurpleButton label={carregando ? 'Salvando...' : 'Confirmar'} onPress={confirmar} disabled={carregando} />
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  spacer: {
    height: 112,
  },
  buttonSpace: {
    marginTop: 42,
    width: '100%',
  },
});
