import { lazy, Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import HomePage from './pages/HomePage'
import CatalogPage from './pages/CatalogPage'
import AdminPage from './pages/AdminPage'
const EstudosPage = lazy(() => import('./pages/EstudosPage'))

// Aberto pelo ícone da tela de início: os Estudos ocupam a tela toda, sem o topo e o rodapé do site
const ehApp = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true)

function Moldura({ children }) {
  const { pathname } = useLocation()
  const semMoldura = pathname.startsWith('/estudos') && ehApp()
  return (
    <div className="flex flex-col min-h-screen">
      {!semMoldura && <Header />}
      <main className="flex-1 w-full flex items-center justify-center">{children}</main>
      {!semMoldura && <Footer />}
    </div>
  )
}

function App() {
  return (
    <Router>
      <Moldura>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/loja" element={<CatalogPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/estudos/*" element={<Suspense fallback={null}><EstudosPage /></Suspense>} />
        </Routes>
      </Moldura>
    </Router>
  )
}

export default App
