import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'root.lol - Terminal Portfolio',
  description: 'Create your own terminal-style portfolio',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}