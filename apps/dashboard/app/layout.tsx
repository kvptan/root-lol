import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from 'react-hot-toast'

export const metadata: Metadata = {
  title: 'Dashboard - root.lol',
  description: 'Customize your terminal portfolio',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster 
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1a1a',
              color: '#00ff00',
              border: '1px solid #00ff00',
              fontFamily: 'JetBrains Mono, monospace',
            },
          }}
        />
      </body>
    </html>
  )
}