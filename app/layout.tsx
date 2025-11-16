import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Analyse orange - Excel Data Analysis',
  description: 'Analysez vos données de visite utilisateurs en important votre fichier Excel',
  icons: {
    icon: [
      {
        url: '/logo_orange_1.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/logo_orange.svg',
        media: '(prefers-color-scheme: dark)',
      },
    ],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr">
      <body className="font-sans antialiased" style={{ 
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
      }}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}