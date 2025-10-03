import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from 'react-hot-toast'

export const metadata: Metadata = {
  title: 'Admin Panel - root.lol',
  description: 'root.lol administration',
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
              color: '#ff0000',
              border: '1px solid #ff0000',
              fontFamily: 'JetBrains Mono, monospace',
            },
          }}
        />
      </body>
    </html>
  )
}