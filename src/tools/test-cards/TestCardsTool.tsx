import { useState } from 'react';
import { CopyButton } from '@/components/CopyButton';
import { Panel, selectClass } from '@/components/tool/Panel';
import { useToolInput } from '@/components/tool/useToolInput';
import { filterCards, formatCard, GROUPS, type CardGroup } from './lib';

export default function TestCardsTool() {
  const [query, setQuery] = useToolInput('test-cards');
  const [group, setGroup] = useState<CardGroup | 'all'>('all');
  const cards = filterCards(query, group);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        These work in <strong className="text-foreground">Stripe test mode</strong> only, with any future expiry date and any CVC (4 digits for American
        Express). Other providers publish their own lists. Source:{' '}
        <a href="https://docs.stripe.com/testing" target="_blank" rel="noreferrer" className="underline">docs.stripe.com/testing</a>.
      </p>
      <div className="flex flex-wrap gap-2">
        <input
          type="search"
          aria-label="Search test cards"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="insufficient funds, amex, 3D Secure…"
          className="min-w-0 flex-1 rounded-md border border-border bg-transparent px-3 py-2 text-sm"
        />
        <select aria-label="Outcome" value={group} onChange={(e) => setGroup(e.target.value as CardGroup | 'all')} className={selectClass}>
          <option value="all">All outcomes</option>
          {Object.entries(GROUPS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </div>
      <Panel title={`${cards.length} card${cards.length === 1 ? '' : 's'}`}>
        {cards.length === 0 && <p className="text-sm text-muted-foreground">No test card matches that search.</p>}
        <ul className="divide-y divide-border">
          {cards.map((c) => (
            <li key={c.number} className="flex items-center gap-3 py-2">
              <div className="min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-4">
                <span className="block font-mono text-sm sm:w-56 sm:shrink-0">{formatCard(c.number)}</span>
                <span className="text-sm text-muted-foreground">{c.brand} · {c.outcome}</span>
              </div>
              <CopyButton value={c.number} className="shrink-0" />
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
