'use client';
import { MyButton } from '@/components/UI/myButton';
import { usePathname, useSearchParams } from 'next/navigation';
import './dashboards.scss';
import { ButtonGroup } from '@mui/material';
import { Suspense } from 'react';

/**
 * Выносим ButtonGroup в отдельный компонент,
 * что бы обернуть его в Suspense для работы с асинхронностью
 */
function Switcher() {
  const path = usePathname();
  const modeMonthly = useSearchParams().get('mode') === 'MONTHLY';
  return (
    <ButtonGroup className="button-group">
      <MyButton disabled={modeMonthly} text="Месяц" path={path + '?mode=MONTHLY'}></MyButton>
      <MyButton disabled={!modeMonthly} text="Неделя" path={path + '?mode=WEEKLY'}></MyButton>
    </ButtonGroup>
  );
}

/**
 * Layout для страниц dashboard
 * @param children
 * @return {Promise<React.JSX.Element>}
 */
function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dashboard">
      <Suspense fallback={null}>
        <Switcher />
      </Suspense>
      {children}
    </div>
  );
}

export default DashboardLayout;
