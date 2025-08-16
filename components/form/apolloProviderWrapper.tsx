'use client';

import { ApolloProvider } from '@apollo/client';
import { client } from '@/lib/apolloClient';
import React from 'react';

interface ApolloProviderWrapperProps {
  children: React.ReactNode;
}

/**
 * Компонент-обертка для ApolloProvider, предназначенный для использования в клиентских компонентах Next.js.
 * Обеспечивает доступ к функциональности Apollo Client для дочерних компонентов.
 */
export function ApolloProviderWrapper({ children }: ApolloProviderWrapperProps) {
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}
