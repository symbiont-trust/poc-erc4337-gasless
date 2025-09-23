import { createConfig } from '@account-kit/core';
import { alchemy, polygonAmoy } from '@account-kit/infra';
import { QueryClient } from '@tanstack/react-query';

export const config = createConfig({
  transport: alchemy({
    apiKey: import.meta.env.VITE_ALCHEMY_API_KEY as string,
  }),
  chain: polygonAmoy,
  policyId: import.meta.env.VITE_POLICY_ID as string,
  ssr: false, // Not using server-side rendering
});

export const queryClient = new QueryClient();

