import { Navbar } from '../components/landing/Navbar';
import { Footer } from '../components/landing/Footer';

export function PublicLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#faf8f5] text-stone-900">
      <Navbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
