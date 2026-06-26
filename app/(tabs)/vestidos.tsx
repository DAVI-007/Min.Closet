import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BackButton, ClosetLogo, ClothesFooter, LoadingText, ProductCard, SearchPill, colors } from '@/components/min-closet-ui';
import { CATEGORY_IDS, type Product } from '@/constants/products';
import { apiRequest } from '@/services/api';

export default function Vestidos() {
  const [items, setItems] = useState<Product[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregar() {
      try {
        const dados = await apiRequest<Product[]>(`/produtos/categoria/${CATEGORY_IDS.vestidos}`);
        setItems(dados);
      } catch (error) {
        Alert.alert('Vestidos', error instanceof Error ? error.message : 'Erro ao carregar produtos.');
      } finally {
        setCarregando(false);
      }
    }

    carregar();
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ClosetLogo small />
      <SearchPill />
      <BackButton />
      <Text style={styles.title}>Vestidos</Text>
      {carregando ? <LoadingText /> : null}
      <View style={styles.products}>
        {items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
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
  title: {
    color: colors.purple,
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
    marginLeft: 31,
    marginTop: 31,
  },
  products: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    justifyContent: 'space-between',
    paddingHorizontal: 22,
  },
});
