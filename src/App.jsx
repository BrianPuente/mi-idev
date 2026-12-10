import { Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import RutaProtegida from './components/RutaProtegida.jsx'
import Feed from './pages/Feed.jsx'
import Login from './pages/Login.jsx'
import Registro from './pages/Registro.jsx'
import NoEncontrado from './pages/NoEncontrado.jsx'
import NuevaIdea from './pages/NuevaIdea.jsx'
import MisIdeas from './pages/MisIdeas.jsx'
import Unirse from './pages/Unirse.jsx'
import IdeaDetalle from './pages/IdeaDetalle.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Feed />} />
        <Route path="login" element={<Login />} />
        <Route path="registro" element={<Registro />} />
        <Route path="idea/:id" element={<IdeaDetalle />} />
        <Route element={<RutaProtegida />}>
          <Route path="nueva" element={<NuevaIdea />} />
          <Route path="mis-ideas" element={<MisIdeas />} />
          <Route path="unirse/:codigo" element={<Unirse />} />
        </Route>
        <Route path="*" element={<NoEncontrado />} />
      </Route>
    </Routes>
  )
}
