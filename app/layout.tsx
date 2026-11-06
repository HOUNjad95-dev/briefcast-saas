import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'BriefCast — Votre copilote IA de réunion', description: 'Transformez vos réunions en décisions, synthèses et actions concrètes.' };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="fr"><body>{children}</body></html>; }
