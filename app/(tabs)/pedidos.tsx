import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { ClosetLogo, ClothesFooter, LoadingText, PurpleButton, colors } from '@/components/min-closet-ui';
import { money } from '@/constants/cart';
import { apiRequest } from '@/services/api';
import { getLocalOrders } from '@/services/cartStore';
import { getCurrentUser } from '@/services/session';

type Pedido = {
  idPedido: number;
  cliente: string;
  total: number;
  formaPagamento: string;
  status: string;
  itens: { nome: string; quantidade: number; preco: number }[];
};

export default function Pedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [carregando, setCarregando] = useState(true);
  const usuario = getCurrentUser();

  useEffect(() => {
    async function carregar() {
      if (!usuario) {
        setCarregando(false);
        return;
      }

      const pedidosLocais = getLocalOrders(usuario.id);
      setPedidos(pedidosLocais);

      try {
        const dados = await apiRequest<Pedido[]>(`/pedidos/${usuario.id}`);
        const idsLocais = new Set(pedidosLocais.map((pedido) => pedido.idPedido));
        setPedidos([...pedidosLocais, ...dados.filter((pedido) => !idsLocais.has(pedido.idPedido))]);
      } catch (error) {
        if (pedidosLocais.length === 0) {
          Alert.alert('Pedidos', error instanceof Error ? error.message : 'Erro ao carregar pedidos.');
        }
      } finally {
        setCarregando(false);
      }
    }

    carregar();
  }, [usuario]);

  if (!usuario) {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>Entre na sua conta para ver seus pedidos.</Text>
        <PurpleButton label="Ir para login" onPress={() => router.replace('/login')} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ClosetLogo small />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={40} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Meus pedidos</Text>
      </View>

      {carregando ? <LoadingText /> : null}

      {!carregando && pedidos.length === 0 ? <Text style={styles.empty}>Você ainda não confirmou nenhum pedido.</Text> : null}

      {pedidos.map((pedido) => (
        <View key={pedido.idPedido} style={styles.card}>
          <View style={styles.cardTop}>
            <View>
              <Text style={styles.order}>Pedido #{String(pedido.idPedido).padStart(4, '0')}</Text>
              <Text style={styles.client}>Cliente {pedido.cliente}</Text>
              <Text style={styles.total}>Total: {money(pedido.total)}</Text>
              <Text style={styles.payment}>Pagamento: {pedido.formaPagamento}</Text>
            </View>
            <Text style={styles.status}>{pedido.status}</Text>
          </View>
          {pedido.itens.map((item) => (
            <Text key={`${pedido.idPedido}-${item.nome}`} style={styles.itemLine}>
              {item.quantidade}x {item.nome}
            </Text>
          ))}
        </View>
      ))}
      <View style={styles.footer}><ClothesFooter /></View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.page, flex: 1 },
  content: { paddingBottom: 180, paddingHorizontal: 30 },
  center: { alignItems: 'center', backgroundColor: colors.page, flex: 1, gap: 18, justifyContent: 'center', paddingHorizontal: 28 },
  header: { alignItems: 'center', flexDirection: 'row', marginBottom: 38, marginLeft: -24, marginTop: -8 },
  title: { color: colors.purple, fontSize: 31, fontWeight: '800' },
  card: { backgroundColor: '#FFFFFF', borderRadius: 8, marginBottom: 27, paddingHorizontal: 22, paddingVertical: 18 },
  cardTop: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  order: { color: colors.purple, fontSize: 24, fontWeight: '800' },
  client: { color: colors.purple, fontSize: 20, fontWeight: '700' },
  total: { color: colors.text, fontSize: 16, fontWeight: '700', marginTop: 4 },
  payment: { color: colors.muted, fontSize: 14, marginTop: 3 },
  status: { backgroundColor: '#C4A0DD', borderRadius: 7, color: '#775194', fontSize: 14, fontWeight: '800', overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 8 },
  itemLine: { color: colors.muted, fontSize: 15, marginTop: 6 },
  empty: { color: colors.purple, fontSize: 18, textAlign: 'center' },
  footer: { bottom: 0, left: 0, position: 'absolute', right: 0 },
});
