import Header from './components/Header'
import Hero from './components/Hero'
import Leaderboard from './components/Leaderboard'
import Footer from './components/Footer'
import { ShareButton } from './components/ShareScorecard'
import { ScoreProvider } from './context/ScoreContext'

export default function App() {
  return (
    <ScoreProvider>
      <div className="ambient-bg min-h-screen">
        <Header />
        <main>
          <Hero />
          <div className="flex justify-center py-4">
            <ShareButton />
          </div>
          <Leaderboard />
        </main>
        <Footer />
      </div>
    </ScoreProvider>
  )
}
