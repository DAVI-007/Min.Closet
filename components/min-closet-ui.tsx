import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { router } from 'expo-router';
import type React from 'react';
import { useState } from 'react';
import {
  Alert,
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { money, type CartItem } from '@/constants/cart';
import { getProductImage, type Product } from '@/constants/products';
import { apiRequest } from '@/services/api';
import { addProductToLocalCart, saveApiCartLocally } from '@/services/cartStore';
import { getCurrentUser } from '@/services/session';

export const colors = {
  purple: '#8E5CC2',
  softPurple: '#F7F0FA',
  page: '#F1F1F1',
  text: '#111111',
  muted: '#777777',
};

export function ClosetLogo({ small = false }: { small?: boolean }) {
  return (
    <View style={[styles.logoWrap, small && styles.logoWrapSmall]}>
      <Image source={require('../assets/images/logo.png')} style={[styles.logo, small && styles.logoSmall]} />
      {!small ? <Text style={styles.brand}>min•closet</Text> : <Text style={styles.brandSmall}>MC•closet</Text>}
    </View>
  );
}

export function AuthScreen({ children }: { children: React.ReactNode }) {
  return (
    <ImageBackground source={require('../assets/images/fundo.jpeg')} style={styles.authBg} resizeMode="cover">
      <View style={styles.authOverlay}>{children}</View>
    </ImageBackground>
  );
}

export function InputPill({
  icon,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType = 'default',
}: {
  icon: keyof typeof Ionicons.glyphMap;
  placeholder: string;
  value: string;
  onChangeText: (value: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'number-pad';
}) {
  return (
    <View style={styles.inputPill}>
      <Ionicons name={icon} size={21} color={colors.text} />
      <TextInput
        style={styles.input}
        value={value}
        placeholder={placeholder}
        placeholderTextColor={colors.purple}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === 'email-address' ? 'none' : 'sentences'}
        onChangeText={onChangeText}
      />
    </View>
  );
}

export function PurpleButton({ label, onPress, disabled = false }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <TouchableOpacity style={[styles.purpleButton, disabled && styles.buttonDisabled]} activeOpacity={0.86} onPress={onPress} disabled={disabled}>
      <Text style={styles.purpleButtonText}>{label}</Text>
    </TouchableOpacity>
  );
}

export function TextAction({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.textAction} activeOpacity={0.75} onPress={onPress}>
      <Text style={styles.textActionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

export function SearchPill() {
  return (
    <View style={styles.searchPill}>
      <TextInput style={styles.searchInput} placeholder="Buscar produtos..." placeholderTextColor="#FFFFFF" />
      <Ionicons name="search" size={25} color="#FFFFFF" />
    </View>
  );
}

export function CategoryCard({
  label,
  icon,
  href,
}: {
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  href: string;
}) {
  return (
    <TouchableOpacity style={styles.categoryCard} activeOpacity={0.84} onPress={() => router.push(href as Href)}>
      <MaterialCommunityIcons name={icon} size={55} color={colors.text} />
      <Text style={styles.categoryLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

type AddCartResponse = {
  mensagem?: string;
  items?: CartItem[];
  total?: number;
};

export function ProductCard({ product, onAdded }: { product: Product; onAdded?: () => void }) {
  const [adicionando, setAdicionando] = useState(false);

  async function addToCart() {
    if (adicionando) return;

    const usuario = getCurrentUser();
    if (!usuario) {
      Alert.alert('Login', 'Entre na sua conta para adicionar produtos ao carrinho.');
      router.replace('/login');
      return;
    }

    setAdicionando(true);

    // Primeiro salva no carrinho local. Assim o produto aparece mesmo se o banco/API falhar.
    addProductToLocalCart(usuario.id, product, 1);

    try {
      const resposta = await apiRequest<AddCartResponse>('/carrinho/adicionar', {
        method: 'POST',
        body: {
          idUsuario: usuario.id,
          idProduto: product.id,
          quantidade: 1,
        },
      });

      if (resposta?.items?.length) {
        saveApiCartLocally(usuario.id, resposta.items);
      }

      onAdded?.();
    } catch (error) {
      console.warn('Produto salvo somente no carrinho local:', error);
    } finally {
      setAdicionando(false);
      router.push('/(tabs)/carrinho' as Href);
    }
  }

  return (
    <View style={styles.productCard}>
      <Image source={getProductImage(product.image)} style={styles.productImage} />
      <View style={styles.productInfo}>
        <Text style={styles.productName}>{product.name}</Text>
        {product.oldPrice ? <Text style={styles.oldPrice}>{money(product.oldPrice)}</Text> : null}
        <Text style={styles.price}>{money(product.price)}</Text>
        <TouchableOpacity style={styles.cartIcon} onPress={addToCart} disabled={adicionando}>
          <Ionicons name={adicionando ? 'hourglass-outline' : 'cart-outline'} size={21} color={colors.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export function ClothesFooter() {
  return (
    <ImageBackground source={require('../assets/images/fundo.jpeg')} style={styles.clothesFooter} resizeMode="cover">
      <View style={styles.clothesOverlay} />
    </ImageBackground>
  );
}

export function BackButton() {
  return (
    <TouchableOpacity style={styles.backButton} activeOpacity={0.75} onPress={() => router.back()}>
      <Ionicons name="chevron-back" size={40} color={colors.text} />
    </TouchableOpacity>
  );
}

export function LoadingText({ label = 'Carregando...' }: { label?: string }) {
  return <Text style={styles.loading}>{label}</Text>;
}

const styles = StyleSheet.create({
  authBg: {
    flex: 1,
  },
  authOverlay: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'rgba(250,244,255,0.72)',
    paddingHorizontal: 31,
    paddingTop: 70,
  },
  logoWrap: {
    alignItems: 'center',
    marginBottom: 18,
  },
  logoWrapSmall: {
    marginTop: 44,
    marginBottom: 16,
  },
  logo: {
    width: 126,
    height: 88,
    resizeMode: 'contain',
  },
  logoSmall: {
    width: 118,
    height: 70,
  },
  brand: {
    color: colors.purple,
    fontSize: 32,
    fontWeight: '700',
    marginTop: -12,
  },
  brandSmall: {
    color: colors.purple,
    fontSize: 30,
    fontWeight: '800',
    marginTop: -14,
  },
  inputPill: {
    width: '100%',
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 17,
    marginBottom: 22,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  input: {
    flex: 1,
    color: colors.purple,
    fontSize: 16,
    marginLeft: 16,
  },
  purpleButton: {
    width: '100%',
    minHeight: 50,
    borderRadius: 17,
    backgroundColor: colors.purple,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  purpleButtonText: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
  },
  textAction: {
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  textActionLabel: {
    color: colors.purple,
    fontSize: 24,
    fontWeight: '600',
  },
  searchPill: {
    alignSelf: 'center',
    width: '78%',
    height: 49,
    borderRadius: 25,
    backgroundColor: colors.purple,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 21,
    marginBottom: 19,
  },
  searchInput: {
    color: '#FFFFFF',
    flex: 1,
    fontSize: 16,
  },
  categoryCard: {
    width: 112,
    height: 103,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  categoryLabel: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  productCard: {
    width: 151,
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
    marginBottom: 18,
  },
  productImage: {
    width: '100%',
    height: 216,
    resizeMode: 'contain',
    backgroundColor: '#FFF5FE',
  },
  productInfo: {
    minHeight: 78,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  productName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
  },
  oldPrice: {
    color: colors.text,
    fontSize: 16,
    textDecorationLine: 'line-through',
  },
  price: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  cartIcon: {
    alignItems: 'center',
    backgroundColor: '#F7F0FA',
    borderRadius: 16,
    bottom: 5,
    height: 32,
    justifyContent: 'center',
    position: 'absolute',
    right: 8,
    width: 32,
  },
  clothesFooter: {
    height: 146,
    marginTop: 20,
  },
  clothesOverlay: {
    flex: 1,
    backgroundColor: 'rgba(142,92,194,0.3)',
  },
  backButton: {
    alignSelf: 'flex-start',
    marginLeft: 14,
    marginTop: 4,
  },
  loading: {
    color: colors.purple,
    fontSize: 18,
    fontWeight: '700',
    padding: 20,
    textAlign: 'center',
  },
});
