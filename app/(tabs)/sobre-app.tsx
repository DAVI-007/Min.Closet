import { Ionicons } from '@expo/vector-icons';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { BackButton, ClosetLogo, colors } from '@/components/min-closet-ui';

function InfoCard({ icon, title, text }: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string }) {
  return (
    <View style={styles.card}>
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={25} color={colors.purple} />
      </View>
      <View style={styles.cardText}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardDescription}>{text}</Text>
      </View>
    </View>
  );
}

export default function SobreApp() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.top}>
        <BackButton />
        <Text style={styles.title}>Sobre o app</Text>
      </View>

      <View style={styles.hero}>
        <ClosetLogo small />
        <Text style={styles.appName}>Min Closet</Text>
        <Text style={styles.version}>Versão 1.0.0</Text>
        <Text style={styles.description}>
          Um app de moda feito para comprar roupas, acompanhar promoções, organizar pedidos, escolher endereços e finalizar pagamentos de forma simples.
        </Text>
      </View>

      <InfoCard
        icon="shirt-outline"
        title="Produtos"
        text="Blusas, vestidos e calças separados por categorias, com preço, imagem e opção de adicionar ao carrinho."
      />

      <InfoCard
        icon="cart-outline"
        title="Carrinho e pagamento"
        text="Os produtos adicionados aparecem no carrinho e podem seguir para a tela de pagamento."
      />

      <InfoCard
        icon="person-outline"
        title="Perfil"
        text="Área para ver dados da conta, endereços, pedidos, configurações e informações do aplicativo."
      />

      <InfoCard
        icon="shield-checkmark-outline"
        title="Projeto escolar"
        text="Aplicativo desenvolvido como projeto de loja online, com front-end em React Native/Expo e integração com back-end."
      />

      <TouchableOpacity style={styles.contactButton} activeOpacity={0.82} onPress={() => Linking.openURL('mailto:suporte@mincloset.com')}>
        <Ionicons name="mail-outline" size={24} color="#FFFFFF" />
        <Text style={styles.contactText}>Entrar em contato</Text>
      </TouchableOpacity>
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
    marginBottom: 22,
  },
  title: {
    color: colors.purple,
    fontSize: 30,
    fontWeight: '800',
  },
  hero: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    marginBottom: 20,
    padding: 20,
  },
  appName: {
    color: colors.purple,
    fontSize: 28,
    fontWeight: '900',
    marginTop: -5,
  },
  version: {
    color: colors.muted,
    fontSize: 15,
    marginBottom: 12,
    marginTop: 4,
  },
  description: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  card: {
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 13,
    padding: 15,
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
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
  contactButton: {
    alignItems: 'center',
    backgroundColor: colors.purple,
    borderRadius: 25,
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
    paddingVertical: 14,
  },
  contactText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    marginLeft: 9,
  },
});
