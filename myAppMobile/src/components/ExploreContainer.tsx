import './ExploreContainer.css';

// Tipe props mewajibkan pemanggil memberikan name berupa teks.
interface ContainerProps {
  name: string;
}

// Komponen contoh bawaan Ionic; name ditampilkan sebagai judul di tengah kontainer.
const ExploreContainer: React.FC<ContainerProps> = ({ name }) => {
  return (
    <div className="container">
      <strong>{name}</strong>
      <p>Explore <a target="_blank" rel="noopener noreferrer" href="https://ionicframework.com/docs/components">UI Components</a></p>
    </div>
  );
};

export default ExploreContainer;
