import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-black text-green-500 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold mb-4 animate-pulse">root.lol</h1>
          <p className="text-2xl text-green-400">Terminal-Style Portfolio Platform</p>
        </div>

        <div className="bg-gray-900 rounded-lg border-2 border-green-500 p-8 font-mono">
          <div className="mb-6">
            <span className="text-green-500">user@root.lol:~$</span>
            <span className="text-white ml-2">cat features.txt</span>
          </div>

          <div className="space-y-4 text-green-400">
            <div>✓ Discord OAuth Authentication</div>
            <div>✓ Customizable Terminal Interface</div>
            <div>✓ Real-time Discord Status (Lanyard)</div>
            <div>✓ Spotify Integration</div>
            <div>✓ Custom Commands</div>
            <div>✓ Premium Features & Verified Badges</div>
            <div>✓ Analytics & Custom Domains</div>
          </div>

          <div className="mt-8 flex gap-4">
            <Link 
              href="/api/auth/discord"
              className="bg-green-500 text-black px-6 py-3 rounded-lg font-bold hover:bg-green-400 transition-colors"
            >
              Get Started
            </Link>
            <Link 
              href="/kvptan"
              className="border-2 border-green-500 text-green-500 px-6 py-3 rounded-lg font-bold hover:bg-green-500 hover:text-black transition-colors"
            >
              View Demo
            </Link>
          </div>
        </div>

        <div className="mt-8 text-center text-gray-600 text-sm">
          <p>Built with Next.js, Express, PostgreSQL, Redis & Stripe</p>
        </div>
      </div>
    </div>
  )
}