import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import { configFaltante } from './lib/supabase.js'
import { AuthProvider } from './context/AuthContext.jsx'
import App from './App.jsx'

function FaltaConfig() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-4 px-4">
      <h1 className="text-2xl font-bold">Falta configurar Supabase</h1>
      <p className="text-zinc-400">
        Crea un archivo <code className="font-mono text-violet-300">.env</code> en la raíz del
        proyecto (junto a <code className="font-mono">package.json</code>) con:
      </p>
      <pre className="overflow-x-auto rounded-xl bg-zinc-900 p-4 font-mono text-sm text-emerald-300 ring-1 ring-zinc-800">
{`VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...`}
      </pre>
      <p className="text-sm text-zinc-500">
        Luego reinicia <code className="font-mono">npm run dev</code>. En Vercel, agrega las
        variables y haz Redeploy.
      </p>
    </div>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {configFaltante ? (
      <FaltaConfig />
    ) : (
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    )}
  </StrictMode>,
)
