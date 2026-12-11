import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TaskFlow AI | Plan a calmer workday',
  description: 'A private task dashboard with due dates, search, and a rule-based focus planner.',
  icons: { icon: '/taskflow.svg' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
