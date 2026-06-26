import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { LoadingText, colors } from '@/components/min-closet-ui';
import { apiRequest } from '@/services/api';
import { clearCurrentUser, getCurrentUser, setCurrentUser, type Usuario } from '@/services/session';

function MenuItem({
  icon,
  label,
  danger,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  danger?: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.item} activeOpacity={0.82} onPress={onPress}>
      <Ionicons name={icon} size={27} color={danger ? '#FF0000' : colors.purple} />
      <Text style={[styles.itemText, danger && styles.itemDanger]}>{label}</Text>
      <Ionicons name="chevron-forward" size={30} color={colors.text} />
    </TouchableOpacity>
  );
}

export default function Perfil() {
  const [usuario, setUsuario] = useState<Usuario | null>(getCurrentUser());
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregarPerfil() {
      const atual = getCurrentUser();
      if (!atual) {
        setCarregando(false);
        return;
      }

      try {
        const perfil = await apiRequest<Usuario>(`/perfil/${atual.id}`);
        setUsuario(perfil);
        setCurrentUser(perfil);
      } catch (error) {
        Alert.alert('Perfil', error instanceof Error ? error.message : 'Erro ao carregar perfil.');
      } finally {
        setCarregando(false);
      }
    }

    carregarPerfil();
  }, []);

  function sair() {
    clearCurrentUser();
    router.replace('/login');
  }

  if (!usuario) {
    return (
      <View style={styles.center}>
        <Ionicons name="person-circle-outline" size={80} color={colors.purple} />
        <Text style={styles.empty}>Entre na sua conta para acessar o perfil.</Text>
        <MenuItem icon="log-in-outline" label="Ir para login" onPress={() => router.replace('/login')} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={40} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Perfil</Text>
      </View>

      {carregando ? <LoadingText /> : null}

      <View style={styles.user}>
        <Ionicons name="person-circle-outline" size={74} color={colors.purple} />
        <View>
          <Text style={styles.name}>{usuario.nome}</Text>
          <Text style={styles.email}>{usuario.email}</Text>
        </View>
      </View>

      <MenuItem icon="briefcase-outline" label="Meus pedidos" onPress={() => router.push('/(tabs)/pedidos' as Href)} />
      <MenuItem icon="location-outline" label="Endereços" onPress={() => router.push('/(tabs)/enderecos' as Href)} />
      <MenuItem icon="settings-outline" label="Configurações" onPress={() => router.push('/(tabs)/configuracoes' as Href)} />
      <MenuItem icon="help-outline" label="Sobre o app" onPress={() => router.push('/(tabs)/sobre-app' as Href)} />
      <MenuItem icon="log-out-outline" label="Sair da conta" danger onPress={sair} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.page,
    flex: 1,
    paddingHorizontal: 32,
    paddingTop: 47,
  },
  center: {
    backgroundColor: colors.page,
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  top: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 66,
  },
  back: {
    left: -22,
    position: 'absolute',
  },
  title: {
    color: colors.purple,
    fontSize: 32,
    fontWeight: '800',
  },
  user: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    marginBottom: 35,
  },
  name: {
    color: colors.purple,
    fontSize: 24,
    fontWeight: '700',
  },
  email: {
    borderBottomColor: colors.muted,
    borderBottomWidth: 1,
    color: colors.muted,
    fontSize: 16,
  },
  item: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    flexDirection: 'row',
    minHeight: 46,
    marginBottom: 35,
    paddingLeft: 15,
    paddingRight: 8,
    paddingVertical: 8,
  },
  itemText: {
    color: colors.purple,
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
    marginLeft: 13,
  },
  itemDanger: {
    color: '#FF0000',
  },
  empty: {
    color: colors.purple,
    fontSize: 18,
    marginBottom: 24,
    textAlign: 'center',
  },
});
