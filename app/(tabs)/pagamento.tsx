import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { LoadingText, PurpleButton, colors } from '@/components/min-closet-ui';
import { money, type CartItem } from '@/constants/cart';
import { apiRequest } from '@/services/api';
import { clearLocalCart, createLocalOrderFromCart, getLocalCart, mergeCartItems, saveApiCartLocally } from '@/services/cartStore';
import { getCurrentUser } from '@/services/session';

const formas = [
  { id: 'pix', label: 'Pix', icon: 'qrcode' },
  { id: 'cartao', label: 'Cartão de crédito / débito', icon: 'credit-card-outline' },
  { id: 'carteira', label: 'Carteira digital', icon: 'wallet-outline' },
] as const;

type CarrinhoResponse = {
  items?: CartItem[];
  total: number;
};

export default function Pagamento() {
  const [selecionado, setSelecionado] = useState<(typeof formas)[number]['id']>('pix');
  const [total, setTotal] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [confirmando, setConfirmando] = useState(false);
  const usuario = getCurrentUser();

  useEffect(() => {
    async function carregarTotal() {
      if (!usuario) {
        setCarregando(false);
        return;
      }

      const carrinhoLocal = getLocalCart(usuario.id);
      setTotal(carrinhoLocal.total);

      try {
        const dados = await apiRequest<CarrinhoResponse>(`/carrinho/${usuario.id}`);
        const carrinhoFinal = mergeCartItems(dados.items || [], carrinhoLocal.items);

        if (dados.items?.length) {
          saveApiCartLocally(usuario.id, carrinhoFinal.items);
        }

        setTotal(carrinhoFinal.total);
      } catch (error) {
        if (carrinhoLocal.items.length === 0) {
          Alert.alert('Pagamento', error instanceof Error ? error.message : 'Erro ao carregar total.');
        }
      } finally {
        setCarregando(false);
      }
    }

    carregarTotal();
  }, [usuario]);

  async function confirmar() {
    if (!usuario) {
      Alert.alert('Login', 'Entre na sua conta para confirmar o pedido.');
      router.replace('/login');
      return;
    }

    if (total <= 0) {
      Alert.alert('Carrinho vazio', 'Adicione produtos antes de confirmar o pedido.');
      router.push('/(tabs)/home' as Href);
      return;
    }

    try {
      setConfirmando(true);
      await apiRequest('/pedidos', {
        method: 'POST',
        body: { idUsuario: usuario.id, formaPagamento: selecionado },
      });
      clearLocalCart(usuario.id);
      Alert.alert('Pedido confirmado', 'Seu pedido foi enviado com sucesso.');
      router.replace('/(tabs)/pedidos' as Href);
    } catch (error) {
      const carrinhoLocal = getLocalCart(usuario.id);

      if (carrinhoLocal.items.length > 0) {
        createLocalOrderFromCart(usuario, selecionado);
        Alert.alert('Pedido confirmado', 'Seu pedido foi salvo no modo local.');
        router.replace('/(tabs)/pedidos' as Href);
        return;
      }

      Alert.alert('Pagamento', error instanceof Error ? error.message : 'Erro ao confirmar pedido.');
    } finally {
      setConfirmando(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={40} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Forma de pagamento</Text>
      </View>

      {formas.map((forma) => (
        <TouchableOpacity key={forma.id} style={styles.option} onPress={() => setSelecionado(forma.id)} activeOpacity={0.82}>
          <MaterialCommunityIcons name={forma.icon} size={25} color={colors.text} />
          <Text style={styles.optionText}>{forma.label}</Text>
          {selecionado === forma.id ? <Ionicons name="checkbox-outline" size={34} color="#7A5895" /> : null}
        </TouchableOpacity>
      ))}

      <View style={styles.bottom}>
        {carregando ? <LoadingText /> : null}
        <View style={styles.totalBox}>
          <Text style={styles.total}>Total: {money(total)}</Text>
        </View>
        <PurpleButton label={confirmando ? 'Confirmando...' : 'Confirmar pedido'} onPress={confirmar} disabled={confirmando || carregando} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#EDEDED', flex: 1, paddingHorizontal: 26, paddingTop: 72 },
  header: { alignItems: 'center', flexDirection: 'row', gap: 18, marginBottom: 48 },
  title: { color: colors.text, fontSize: 23, fontWeight: '800' },
  option: { alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 8, flexDirection: 'row', minHeight: 48, marginBottom: 32, paddingHorizontal: 12, paddingVertical: 8 },
  optionText: { color: colors.text, flex: 1, fontSize: 20, fontWeight: '800', marginLeft: 13 },
  bottom: { bottom: 58, left: 55, position: 'absolute', right: 55 },
  totalBox: { alignSelf: 'center', backgroundColor: '#FFFFFF', borderRadius: 9, marginBottom: 36, paddingHorizontal: 14, paddingVertical: 10 },
  total: { color: colors.purple, fontSize: 28, fontWeight: '800' },
});
