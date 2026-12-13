// Membungkus isi halaman di elemen main (area konten utama).
// children menerima isi halaman; app-content mengatur area fleksibel dan scroll.
const Content = ({ children }) => (
  <main className="app-content">
    {children}
  </main>
);

export default Content;