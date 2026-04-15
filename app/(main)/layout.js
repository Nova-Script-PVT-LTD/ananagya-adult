import Navbar from '@/components/Navbar';

export default function MainLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="pt-14 min-h-screen bg-red-50/40">
        {children}
      </main>
    </>
  );
}
