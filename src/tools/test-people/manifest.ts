import type { ToolManifest } from '../types';

export default {
  id: 'test-people',
  name: 'Test people',
  description: 'Fake names, emails, phones and birthdays that cannot reach a real person',
  category: 'testdata',
  keywords: ['name', 'person', 'user', 'customer', 'beneficiary', 'email', 'phone', 'birthday', 'random', 'fake', 'mock', 'faker', 'seed', 'kyc'],
  component: () => import('./TestPeopleTool'),
} satisfies ToolManifest;
