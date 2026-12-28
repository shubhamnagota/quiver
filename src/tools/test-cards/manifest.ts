import type { ToolManifest } from '../types';

export default {
  id: 'test-cards',
  name: 'Test cards',
  description: 'Published Stripe test cards by outcome: success, declines, 3D Secure, disputes',
  category: 'testdata',
  keywords: ['card', 'credit card', 'stripe', 'visa', 'mastercard', 'amex', '3ds', 'decline', 'pan', 'luhn', 'fake', 'mock', 'sandbox'],
  component: () => import('./TestCardsTool'),
} satisfies ToolManifest;
