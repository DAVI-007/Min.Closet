import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { AuthScreen, ClosetLogo, InputPill, PurpleButton, TextAction } from '@/components/min-closet-ui';
import { apiRequest } from '@/services/api';
import { getRecoveryData, setRecoveryData } from '@/services/session';

export default function Codigo() {
  const [codigo, setCodigo] = useState(getRecoveryData().codigo);
  const [carregando, setCarregando] = useState(false);

  async function confirmar() {
    const dados = getRecoveryData();
    if (!dados.email) {
      Alert.alert('Recuperação', 'Volte e informe seu e-mail primeiro.');
      router.replace('/recuperar');
      return;
    }

    if (codigo.trim().length !== 6) {
      Alert.alert('Código', 'Digite o código de 6 números.');
      return;
    }

    try {
      setCarregando(true);
      await apiRequest('/usuarios/verificar-codigo', {
        method: 'POST',
        body: { email: dados.email, codigo },
      });
      setRecoveryData(dados.email, codigo);
      router.push('/nova-senha');
    } catch (error) {
      Alert.alert('Código', error instanceof Error ? error.message : 'Código inválido.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <AuthScreen>
      <ClosetLogo />
      <View style={styles.spacer} />
      <InputPill icon="keypad-outline" placeholder="Código de 6 números" value={codigo} keyboardType="number-pad" onChangeText={setCodigo} />
      <View style={styles.row}>
        <View style={styles.cancel}>
          <TextAction label="Cancelar" onPress={() => router.back()} />
        </View>
        <View style={styles.button}>
          <PurpleButton label={carregando ? 'Confirmando...' : 'Confirmar'} onPress={confirmar} disabled={carregando} />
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
    marginTop: 32,
    width: '100%',
  },
  cancel: {
    width: '42%',
  },
  button: {
    width: '54%',
  },
});
