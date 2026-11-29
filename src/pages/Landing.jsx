import Menu from '../components/Menu.jsx'
import TrackPlayer from '../components/TrackPlayer.jsx'
import '../styles/landing.css'

export default function Landing() {
  return (
    <main className="page page--landing">
      <h1 className="sr-only">About me</h1>
      <Menu />
      <TrackPlayer />
    </main>
  )
}
