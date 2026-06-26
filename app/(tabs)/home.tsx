import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  CategoryCard,
  ClosetLogo,
  ClothesFooter,
  LoadingText,
  ProductCard,
  SearchPill,
  colors,
} from '@/components/min-closet-ui';
import type { Product } from '@/constants/products';
import { apiRequest } from '@/services/api';

export default function Home() {
  const [promocoes, setPromocoes] = useState<Product[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregarPromocoes() {
      try {
        const dados = await apiRequest<Product[]>('/produtos/promocoes/listar');
        setPromocoes(dados);
      } catch (error) {
        Alert.alert('Produtos', error instanceof Error ? error.message : 'Erro ao carregar promoções.');
      } finally {
        setCarregando(false);
      }
    }

    carregarPromocoes();
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ClosetLogo small />
      <SearchPill />

      <View style={styles.categories}>
        <CategoryCard label="Blusas" icon="tshirt-crew-outline" href="/(tabs)/blusas" />
        <CategoryCard label="Vestidos" icon="human-female" href="/(tabs)/vestidos" />
        <CategoryCard label="Calças" icon="hanger" href="/(tabs)/calcas" />
      </View>

      <View style={styles.promoBox}>
        <Text style={styles.title}>Promoções</Text>
        {carregando ? <LoadingText /> : null}
        {!carregando && promocoes.length === 0 ? <Text style={styles.empty}>Nenhuma promoção encontrada.</Text> : null}
        <View style={styles.products}>
          {promocoes.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </View>
      </View>

      <ClothesFooter />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.page,
    flex: 1,
  },
  content: {
    paddingBottom: 8,
  },
  categories: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginBottom: 5,
    paddingHorizontal: 12,
  },
  promoBox: {
    backgroundColor: colors.softPurple,
    borderRadius: 18,
    paddingBottom: 14,
    paddingHorizontal: 22,
    paddingTop: 3,
  },
  title: {
    color: colors.purple,
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 4,
  },
  products: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    justifyContent: 'space-between',
  },
  empty: {
    color: colors.muted,
    fontSize: 16,
    marginVertical: 16,
    textAlign: 'center',
  },
});
