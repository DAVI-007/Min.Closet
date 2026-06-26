import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { AuthScreen, ClosetLogo, InputPill, PurpleButton, TextAction } from '@/components/min-closet-ui';
import { apiRequest } from '@/services/api';
import { setRecoveryData } from '@/services/session';

type RecuperarResponse = {
  mensagem: string;
  codigo?: string;
};

export default function Recuperar() {
  const [email, setEmail] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function enviar() {
    if (!email.trim()) {
      Alert.alert('Recuperação', 'Insira seu e-mail.');
      return;
    }

    try {
      setCarregando(true);
      const resposta = await apiRequest<RecuperarResponse>('/usuarios/recuperar', {
        method: 'POST',
        body: { email },
      });
      setRecoveryData(email.trim().toLowerCase(), resposta.codigo || '');
      Alert.alert('Código de verificação', `Use este código para o projeto: ${resposta.codigo}`);
      router.push('/codigo');
    } catch (error) {
      Alert.alert('Recuperação', error instanceof Error ? error.message : 'Erro ao enviar código.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <AuthScreen>
      <ClosetLogo />
      <View style={styles.spacer} />
      <InputPill icon="mail-outline" placeholder="Insira seu e-mail" value={email} keyboardType="email-address" onChangeText={setEmail} />
      <View style={styles.row}>
        <View style={styles.cancel}>
          <TextAction label="Cancelar" onPress={() => router.back()} />
        </View>
        <View style={styles.button}>
          <PurpleButton label={carregando ? 'Enviando...' : 'Enviar'} onPress={enviar} disabled={carregando} />
        </View>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  spacer: {
    height: 112,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 98,
    width: '100%',
  },
  cancel: {
    width: '42%',
  },
  button: {
    width: '54%',
  },
});
