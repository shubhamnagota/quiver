import type { ToolManifest } from '../types';

export default {
  id: 'address-gen',
  name: 'Crypto address generator',
  description: 'Test addresses with real checksums for EVM, TRON, Bitcoin, Solana and more',
  category: 'testdata',
  keywords: ['ethereum', 'eth', 'evm', 'tron', 'usdt', 'bitcoin', 'btc', 'solana', 'xrp', 'ripple', 'stellar', 'litecoin', 'dogecoin', 'wallet', 'random', 'fake', 'mock', 'sandbox'],
  component: () => import('./AddressGenTool'),
} satisfies ToolManifest;
