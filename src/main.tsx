import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Route, Routes } from 'react-router-dom'
import '@fontsource/silkscreen/latin-400.css'
import '@fontsource-variable/space-grotesk'
import { Layout, NotFound } from './ui.tsx'
import { Home } from './home.tsx'
import { Register } from './register.tsx'
import { Explore, GameDetails } from './gallery.tsx'
import { MotionProvider } from './preview.tsx'
import './styles.css'
import './gamebrew.css'
import './studio.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionProvider>
      <HashRouter useTransitions={false}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="register" element={<Register />} />
            <Route path="explore" element={<Explore />} />
            <Route path="games/:id" element={<GameDetails />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </HashRouter>
    </MotionProvider>
  </StrictMode>,
)
