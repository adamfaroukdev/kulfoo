import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { QuickActionModal } from '@/components/dashboard/QuickActionModal';
import { initialInventory } from '@/data/mockData';
import { DashboardPage } from '@/pages/DashboardPage';
import { PlaceholderPage } from '@/pages/PlaceholderPage';
import type { InventoryItem, QuickActionKind } from '@/types';

function App() {
  const [quickAction, setQuickAction] = useState<QuickActionKind | null>(null);
  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);

  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<DashboardPage inventory={inventory} onOpenQuickAction={setQuickAction} />} />
          <Route path="*" element={<PlaceholderPage />} />
        </Routes>
      </AppShell>
      <QuickActionModal kind={quickAction} onClose={() => setQuickAction(null)} onAddIngredient={(item) => setInventory((current) => [...current, item])} />
    </BrowserRouter>
  );
}

export default App;
