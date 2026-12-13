// pembungkus halaman, tingginya sepenuh layar
import OfflineBanner from './OfflineBanner';

// children adalah semua elemen yang diletakkan di dalam <Page>...</Page>.
// class app-page diatur dalam ionic-like.css untuk layout setinggi layar.
const Page = ({ children }) => (
  <div className="app-page">
    <OfflineBanner />
    {children}
  </div>
);

export default Page;
