import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { ClosetLogo, ClothesFooter, LoadingText, PurpleButton, colors } from '@/components/min-closet-ui';
import { apiRequest } from '@/services/api';
import { getCurrentUser } from '@/services/session';

type Endereco = {
  id_endereco: number;
  apelido: string;
  rua: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
};

export default function Enderecos() {
  const usuario = getCurrentUser();
  const [enderecos, setEnderecos] = useState<Endereco[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [apelido, setApelido] = useState('Casa');
  const [rua, setRua] = useState('');
  const [numero, setNumero] = useState('');
  const [complemento, setComplemento] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('CE');
  const [cep, setCep] = useState('');

  const carregar = useCallback(async () => {
    if (!usuario) {
      setCarregando(false);
      return;
    }

    try {
      const dados = await apiRequest<Endereco[]>(`/enderecos/${usuario.id}`);
      setEnderecos(dados);
    } catch (error) {
      Alert.alert('Endereços', error instanceof Error ? error.message : 'Erro ao carregar endereços.');
    } finally {
      setCarregando(false);
    }
  }, [usuario]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function salvar() {
    if (!usuario) {
      Alert.alert('Login', 'Entre na sua conta para salvar endereço.');
      router.replace('/login');
      return;
    }

    if (!apelido || !rua || !numero || !bairro || !cidade || !estado || !cep) {
      Alert.alert('Endereços', 'Preencha apelido, rua, número, bairro, cidade, estado e CEP.');
      return;
    }

    try {
      setSalvando(true);
      await apiRequest('/enderecos', {
        method: 'POST',
        body: { idUsuario: usuario.id, apelido, rua, numero, complemento, bairro, cidade, estado, cep },
      });
      setRua('');
      setNumero('');
      setComplemento('');
      setBairro('');
      setCidade('');
      setCep('');
      await carregar();
      Alert.alert('Endereços', 'Endereço salvo com sucesso.');
    } catch (error) {
      Alert.alert('Endereços', error instanceof Error ? error.message : 'Erro ao salvar endereço.');
    } finally {
      setSalvando(false);
    }
  }

  async function remover(idEndereco: number) {
    try {
      await apiRequest(`/enderecos/${idEndereco}`, { method: 'DELETE' });
      await carregar();
    } catch (error) {
      Alert.alert('Endereços', error instanceof Error ? error.message : 'Erro ao remover endereço.');
    }
  }

  if (!usuario) {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>Entre na sua conta para ver os endereços.</Text>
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
        <Text style={styles.title}>Endereços</Text>
      </View>

      {carregando ? <LoadingText /> : null}

      {enderecos.map((endereco) => (
        <View key={endereco.id_endereco} style={styles.card}>
          <View style={styles.cardInfo}>
            <Text style={styles.name}>{endereco.apelido}</Text>
            <Text style={styles.line}>{endereco.rua}, {endereco.numero}</Text>
            {endereco.complemento ? <Text style={styles.line}>{endereco.complemento}</Text> : null}
            <Text style={styles.line}>{endereco.bairro}</Text>
            <Text style={styles.line}>{endereco.cidade}, {endereco.estado}, {endereco.cep}</Text>
          </View>
          <TouchableOpacity onPress={() => remover(endereco.id_endereco)}>
            <Ionicons name="trash-outline" size={24} color={colors.purple} />
          </TouchableOpacity>
        </View>
      ))}

      <View style={styles.form}>
        <Text style={styles.formTitle}>Adicionar novo endereço</Text>
        <TextInput style={styles.input} placeholder="Apelido" value={apelido} onChangeText={setApelido} placeholderTextColor={colors.muted} />
        <TextInput style={styles.input} placeholder="Rua" value={rua} onChangeText={setRua} placeholderTextColor={colors.muted} />
        <TextInput style={styles.input} placeholder="Número" value={numero} onChangeText={setNumero} placeholderTextColor={colors.muted} />
        <TextInput style={styles.input} placeholder="Complemento" value={complemento} onChangeText={setComplemento} placeholderTextColor={colors.muted} />
        <TextInput style={styles.input} placeholder="Bairro" value={bairro} onChangeText={setBairro} placeholderTextColor={colors.muted} />
        <TextInput style={styles.input} placeholder="Cidade" value={cidade} onChangeText={setCidade} placeholderTextColor={colors.muted} />
        <TextInput style={styles.input} placeholder="Estado" value={estado} onChangeText={setEstado} maxLength={2} placeholderTextColor={colors.muted} />
        <TextInput style={styles.input} placeholder="CEP" value={cep} onChangeText={setCep} placeholderTextColor={colors.muted} />
        <PurpleButton label={salvando ? 'Salvando...' : 'Salvar endereço'} onPress={salvar} disabled={salvando} />
      </View>

      <View style={styles.footer}><ClothesFooter /></View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.page, flex: 1 },
  content: { paddingBottom: 180, paddingHorizontal: 31 },
  center: { alignItems: 'center', backgroundColor: colors.page, flex: 1, gap: 18, justifyContent: 'center', paddingHorizontal: 28 },
  header: { alignItems: 'center', flexDirection: 'row', marginBottom: 28, marginLeft: -24, marginTop: -8 },
  title: { color: colors.purple, fontSize: 31, fontWeight: '800' },
  card: { alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 8, flexDirection: 'row', justifyContent: 'space-between', marginBottom: 18, padding: 18 },
  cardInfo: { flex: 1 },
  name: { color: colors.purple, fontSize: 24, fontWeight: '800' },
  line: { color: colors.purple, fontSize: 18, fontWeight: '700', marginTop: 2 },
  form: { backgroundColor: '#FFFFFF', borderRadius: 10, gap: 10, marginTop: 10, padding: 16 },
  formTitle: { color: colors.purple, fontSize: 22, fontWeight: '800', marginBottom: 6 },
  input: { backgroundColor: colors.page, borderRadius: 8, color: colors.text, fontSize: 16, minHeight: 44, paddingHorizontal: 12 },
  empty: { color: colors.purple, fontSize: 18, textAlign: 'center' },
  footer: { marginHorizontal: -31 },
});
