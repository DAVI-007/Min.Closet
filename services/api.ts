import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { mockApiRequest } from './mockApi';

function descobrirHostDaApi() {
  if (Platform.OS === 'web') {
    return 'localhost';
  }

  const constantes = Constants as typeof Constants & {
    expoGoConfig?: { debuggerHost?: string };
    manifest2?: { extra?: { expoClient?: { hostUri?: string } } };
  };
  const expoConfig = constantes.expoConfig as { hostUri?: string } | null;
  const expoGoConfig = constantes.expoGoConfig || null;
  const manifest = constantes.manifest as { debuggerHost?: string } | null;
  const manifest2 = constantes.manifest2 || null;
  const hostUri = expoConfig?.hostUri || manifest2?.extra?.expoClient?.hostUri || expoGoConfig?.debuggerHost || manifest?.debuggerHost;

  if (hostUri) {
    return hostUri.split(':')[0];
  }

  return Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
}

export const API_URL = `http://${descobrirHostDaApi()}:3000`;
const REQUEST_TIMEOUT_MS = 4500;

type ApiOptions = Omit<RequestInit, 'body'> & {
  body?: BodyInit | object | null;
};

export async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');

  let body = options.body;
  if (body && typeof body === 'object' && !(typeof FormData !== 'undefined' && body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
    body = JSON.stringify(body);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
      body: body as BodyInit | null | undefined,
      signal: controller.signal,
    });

    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    if (!response.ok) {
      if (response.status >= 500) {
        return mockApiRequest<T>(path, options);
      }

      throw new Error(data?.mensagem || 'Erro ao conectar com a API.');
    }

    return data as T;
  } catch (error) {
    const mensagem = error instanceof Error ? error.message.toLowerCase() : '';
    const nomeDoErro = error instanceof Error ? error.name.toLowerCase() : '';
    const erroDeConexao =
      nomeDoErro.includes('abort') ||
      nomeDoErro.includes('syntax') ||
      mensagem.includes('network') ||
      mensagem.includes('abort') ||
      mensagem.includes('failed to fetch');

    if (erroDeConexao) {
      return mockApiRequest<T>(path, options);
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
