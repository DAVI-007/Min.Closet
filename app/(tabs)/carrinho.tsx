import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Image, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { ClosetLogo, LoadingText, PurpleButton, colors } from '@/components/min-closet-ui';
import { money, type CartItem } from '@/constants/cart';
import { getProductImage } from '@/constants/products';
import { apiRequest } from '@/services/api';
import { getLocalCart, mergeCartItems, removeProductFromLocalCart, saveApiCartLocally } from '@/services/cartStore';
import { getCurrentUser } from '@/services/session';

type CarrinhoResponse = {
  items: CartItem[];
  total: number;
};

export default function Carrinho() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [total, setTotal] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const usuario = getCurrentUser();

  const carregar = useCallback(async () => {
    if (!usuario) {
      setCarregando(false);
      return;
    }

    const carrinhoLocal = getLocalCart(usuario.id);
    setItems(carrinhoLocal.items);
    setTotal(carrinhoLocal.total);

    try {
      const dados = await apiRequest<CarrinhoResponse>(`/carrinho/${usuario.id}`);
      const carrinhoFinal = mergeCartItems(dados.items || [], carrinhoLocal.items);

      if (dados.items?.length) {
        saveApiCartLocally(usuario.id, carrinhoFinal.items);
      }

      setItems(carrinhoFinal.items);
      setTotal(carrinhoFinal.total);
    } catch (error) {
      if (carrinhoLocal.items.length === 0) {
        Alert.alert('Carrinho', error instanceof Error ? error.message : 'Erro ao carregar carrinho.');
      }
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, [usuario]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function remover(item: CartItem) {
    if (!usuario) return;

    removeProductFromLocalCart(usuario.id, item.id);

    try {
      if (item.idItem > 0) {
        await apiRequest(`/carrinho/remover/${item.idItem}`, { method: 'DELETE' });
      }
      await carregar();
    } catch (error) {
      await carregar();
      Alert.alert('Carrinho', error instanceof Error ? error.message : 'Erro ao remover item.');
    }
  }

  if (!usuario) {
    return (
      <View style={styles.containerCenter}>
        <Ionicons name="person-circle-outline" size={80} color={colors.purple} />
        <Text style={styles.emptyText}>Entre na sua conta para ver o carrinho.</Text>
        <PurpleButton label="Ir para login" onPress={() => router.replace('/login')} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={atualizando} onRefresh={() => { setAtualizando(true); carregar(); }} />}
    >
      <ClosetLogo small />
      <Text style={styles.title}>Carrinho</Text>

      {carregando ? <LoadingText /> : null}

      {!carregando && items.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="cart-outline" size={80} color={colors.purple} />
          <Text style={styles.emptyText}>Nenhum produto adicionado ainda.</Text>
          <PurpleButton label="Ver produtos" onPress={() => router.push('/(tabs)/home')} />
        </View>
      ) : null}

      {items.length > 0 ? (
        <>
          {items.map((item) => (
            <View key={item.idItem} style={styles.card}>
              <Image source={getProductImage(item.image)} style={styles.image} />
              <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.price}>{money(item.price)}</Text>
                <Text style={styles.qty}>Quantidade: {item.quantity}</Text>
              </View>
              <TouchableOpacity onPress={() => remover(item)}>
                <Ionicons name="trash-outline" size={24} color={colors.purple} />
              </TouchableOpacity>
            </View>
          ))}

          <View style={styles.totalBox}>
            <Text style={styles.total}>Total: {money(total)}</Text>
          </View>
          <PurpleButton label="Ir para pagamento" onPress={() => router.push('/(tabs)/pagamento' as Href)} />
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.page, flex: 1 },
  containerCenter: { alignItems: 'center', backgroundColor: colors.page, flex: 1, gap: 18, justifyContent: 'center', paddingHorizontal: 28 },
  content: { paddingHorizontal: 26, paddingBottom: 30 },
  title: { color: colors.purple, fontSize: 32, fontWeight: '800', marginBottom: 22 },
  empty: { alignItems: 'center', gap: 18, marginTop: 80 },
  emptyText: { color: colors.purple, fontSize: 18, textAlign: 'center' },
  card: { alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 10, flexDirection: 'row', marginBottom: 14, padding: 12 },
  image: { backgroundColor: '#FFF5FE', borderRadius: 8, height: 85, resizeMode: 'contain', width: 70 },
  info: { flex: 1, marginLeft: 12 },
  name: { color: colors.purple, fontSize: 18, fontWeight: '800' },
  price: { color: colors.text, fontSize: 17, fontWeight: '700', marginTop: 4 },
  qty: { color: colors.muted, fontSize: 14, marginTop: 3 },
  totalBox: { alignSelf: 'center', backgroundColor: '#FFFFFF', borderRadius: 9, marginBottom: 36, marginTop: 26, paddingHorizontal: 18, paddingVertical: 10 },
  total: { color: colors.purple, fontSize: 28, fontWeight: '800' },
});
