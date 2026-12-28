import type { ToolManifest } from '../types';

export default {
  id: 'iban-gen',
  name: 'IBAN generator',
  description: 'Test IBANs for 60+ countries with correct structure and check digits',
  category: 'testdata',
  keywords: ['iban', 'bank account', 'bban', 'sepa', 'payout', 'random', 'fake', 'mock', 'sandbox', 'test'],
  component: () => import('./IbanGenTool'),
} satisfies ToolManifest;
