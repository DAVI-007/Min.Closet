import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

import { BackButton, PurpleButton, colors } from '@/components/min-closet-ui';
import { getAppSettings, setAppSettings } from '@/services/settingsStore';
import { getCurrentUser } from '@/services/session';

function SettingSwitch({
  icon,
  title,
  description,
  value,
  onValueChange,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={24} color={colors.purple} />
      </View>
      <View style={styles.cardText}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardDescription}>{description}</Text>
      </View>
      <Switch value={value} onValueChange={onValueChange} thumbColor="#FFFFFF" trackColor={{ false: '#D7D7D7', true: colors.purple }} />
    </View>
  );
}

export default function Configuracoes() {
  const usuario = getCurrentUser();
  const [config, setConfig] = useState(getAppSettings());

  function atualizarConfig(chave: keyof typeof config, valor: boolean) {
    setConfig((atual) => ({ ...atual, [chave]: valor }));
  }

  function salvar() {
    setAppSettings(config);
    Alert.alert('Configurações', 'Suas configurações foram salvas.');
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.top}>
        <BackButton />
        <Text style={styles.title}>Configurações</Text>
      </View>

      <View style={styles.profileCard}>
        <Ionicons name="person-circle-outline" size={62} color={colors.purple} />
        <View style={styles.profileText}>
          <Text style={styles.profileName}>{usuario?.nome ?? 'Usuário'}</Text>
          <Text style={styles.profileEmail}>{usuario?.email ?? 'Conta local'}</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Preferências</Text>

      <SettingSwitch
        icon="notifications-outline"
        title="Notificações de pedidos"
        description="Avisos sobre pagamento, confirmação e entrega."
        value={config.notificacoesPedidos}
        onValueChange={(valor) => atualizarConfig('notificacoesPedidos', valor)}
      />

      <SettingSwitch
        icon="pricetag-outline"
        title="Receber promoções"
        description="Novidades, cupons e ofertas do Min Closet."
        value={config.receberPromocoes}
        onValueChange={(valor) => atualizarConfig('receberPromocoes', valor)}
      />

      <SettingSwitch
        icon="cart-outline"
        title="Salvar carrinho automaticamente"
        description="Mantém seus produtos no carrinho durante o uso do app."
        value={config.salvarCarrinho}
        onValueChange={(valor) => atualizarConfig('salvarCarrinho', valor)}
      />

      <TouchableOpacity style={styles.linkCard} activeOpacity={0.82} onPress={() => router.push('/(tabs)/sobre-app' as Href)}>
        <Ionicons name="information-circle-outline" size={28} color={colors.purple} />
        <Text style={styles.linkText}>Sobre o app</Text>
        <Ionicons name="chevron-forward" size={26} color={colors.text} />
      </TouchableOpacity>

      <PurpleButton label="Salvar configurações" onPress={salvar} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.page,
    flex: 1,
  },
  content: {
    paddingBottom: 35,
    paddingHorizontal: 28,
    paddingTop: 45,
  },
  top: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 28,
  },
  title: {
    color: colors.purple,
    fontSize: 30,
    fontWeight: '800',
  },
  profileCard: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 28,
    padding: 16,
  },
  profileText: {
    flex: 1,
  },
  profileName: {
    color: colors.purple,
    fontSize: 21,
    fontWeight: '800',
  },
  profileEmail: {
    color: colors.muted,
    fontSize: 15,
    marginTop: 4,
  },
  sectionTitle: {
    color: colors.purple,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 14,
  },
  card: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
    padding: 14,
  },
  iconBox: {
    alignItems: 'center',
    backgroundColor: colors.softPurple,
    borderRadius: 12,
    height: 45,
    justifyContent: 'center',
    width: 45,
  },
  cardText: {
    flex: 1,
  },
  cardTitle: {
    color: colors.purple,
    fontSize: 17,
    fontWeight: '800',
  },
  cardDescription: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },
  linkCard: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    flexDirection: 'row',
    marginBottom: 25,
    marginTop: 8,
    paddingHorizontal: 15,
    paddingVertical: 16,
  },
  linkText: {
    color: colors.purple,
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    marginLeft: 12,
  },
});
