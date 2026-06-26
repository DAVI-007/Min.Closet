import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { PurpleButton, colors } from '@/components/min-closet-ui';
import { apiRequest } from '@/services/api';
import { getCurrentUser } from '@/services/session';

type Mensagem = {
  id_mensagem: number;
  remetente: 'usuario' | 'loja';
  mensagem: string;
};

export default function Chat() {
  const [message, setMessage] = useState('');
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const usuario = getCurrentUser();

  useEffect(() => {
    async function carregar() {
      if (!usuario) return;
      try {
        const dados = await apiRequest<Mensagem[]>(`/chat/${usuario.id}`);
        setMensagens(dados);
      } catch (error) {
        Alert.alert('Chat', error instanceof Error ? error.message : 'Erro ao carregar chat.');
      }
    }

    carregar();
  }, [usuario]);

  async function send() {
    if (!usuario) {
      Alert.alert('Login', 'Entre na sua conta para usar o chat.');
      router.replace('/login');
      return;
    }

    if (!message.trim()) {
      Alert.alert('Chat', 'Digite uma mensagem.');
      return;
    }

    try {
      const resposta = await apiRequest<{ mensagens: Mensagem[] }>('/chat/enviar', {
        method: 'POST',
        body: { idUsuario: usuario.id, mensagem: message },
      });
      setMensagens(resposta.mensagens);
      setMessage('');
    } catch (error) {
      Alert.alert('Chat', error instanceof Error ? error.message : 'Erro ao enviar mensagem.');
    }
  }

  if (!usuario) {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>Entre na sua conta para abrir o chat.</Text>
        <PurpleButton label="Ir para login" onPress={() => router.replace('/login')} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chat</Text>
      <FlatList
        data={mensagens}
        keyExtractor={(item, index) => `${item.id_mensagem}-${index}`}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.remetente === 'usuario' ? styles.userBubble : styles.storeBubble]}>
            <Text style={styles.bubbleText}>{item.mensagem}</Text>
          </View>
        )}
      />
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={message}
          placeholder="Digite aqui..."
          placeholderTextColor={colors.muted}
          onChangeText={setMessage}
        />
        <TouchableOpacity style={styles.send} onPress={send}>
          <Ionicons name="send" size={21} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.page,
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 58,
  },
  center: { alignItems: 'center', backgroundColor: colors.page, flex: 1, gap: 18, justifyContent: 'center', paddingHorizontal: 28 },
  title: {
    color: colors.purple,
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 18,
    textAlign: 'center',
  },
  list: {
    paddingBottom: 88,
  },
  bubble: {
    borderRadius: 16,
    marginBottom: 12,
    maxWidth: '86%',
    padding: 16,
  },
  storeBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#E3D0F0',
  },
  bubbleText: {
    color: colors.text,
    fontSize: 17,
  },
  inputRow: {
    alignItems: 'center',
    bottom: 28,
    flexDirection: 'row',
    gap: 10,
    left: 24,
    position: 'absolute',
    right: 24,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    color: colors.text,
    flex: 1,
    fontSize: 16,
    height: 48,
    paddingHorizontal: 18,
  },
  send: {
    alignItems: 'center',
    backgroundColor: colors.purple,
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  empty: { color: colors.purple, fontSize: 18, textAlign: 'center' },
});
