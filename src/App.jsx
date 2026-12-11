import Header from './common/Header.jsx'
import Footer from './common/Footer.jsx'
import ChatWidget from './features/chat/ChatWidgetContainer.jsx'
import AppRoutes from './router/AppRoutes.jsx'
import AuthSync from './common/AuthSync.jsx'
import ToastHost from './common/ToastHost.jsx'

function App() {
  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300">
      <AuthSync />
      <Header />
      <main className="flex-1">
        <AppRoutes />
      </main>
      <Footer />
      <ChatWidget />
      <ToastHost />
    </div>
  )
}

export default App
