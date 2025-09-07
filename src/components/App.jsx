//libraries
import { useEffect, useRef, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import ReactModal from "react-modal";

//components
import ErrorMessage from "./ErrorMessage";
import ImageGallery from "./ImageGallery";
import ImageModal from "./ImageModal";
import Loader from "./Loader";
import LoadMoreBtn from "./LoadMoreBtn";
import SearchBar from "./SearchBar";

//api
import { ApiComponent } from "../axios";

//styles
import "./App.css";

function App() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [loadMore, setLoadMore] = useState(false);
  const [modalIsOpen, setIsOpen] = useState(false);
  const [valuesForModal, setValuesForModal] = useState({});
  const [query, setQuery] = useState("nature");
  const [page, setPage] = useState(1);

  ReactModal.setAppElement("#root");

  const apiRef = useRef(new ApiComponent()).current;

  useEffect(() => {
    if (!query || query.trim() === "") {
      toast.error("Please enter a search query");
      return;
    }

    async function fetchData() {
      try {
        setLoading(true);
        setError(false);
        setLoadMore(false);

        if (page === 1) {
          setPhotos([]);
        }

        const data = await apiRef.fetchPhotos(query.trim(), page);
        const totalHits = data.total;
        const totalPages = Math.ceil(totalHits / apiRef.limit);

        setPhotos((prev) => {
          if (page === 1) return data.results;
          const existingIds = new Set(prev.map((p) => p.id));
          const newUnique = data.results.filter((p) => !existingIds.has(p.id));
          return [...prev, ...newUnique];
        });

        setLoadMore(page < totalPages);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [query, apiRef, page]);

  const modalHandleClick = (e) => {
    const { id } = e.target;
    const img = photos.find((photo) => photo.id == id);
    setValuesForModal(img);
    setIsOpen(true);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const inputValue = e.target[0].value;
    if (!inputValue) {
      toast.error("Write something!");
      return;
    }
    setPhotos([]);
    setPage(1);
    setQuery(inputValue.trim());
  };

  const handleLoadMore = async () => {
    setPage((prev) => prev + 1);
  };

  return (
    <>
      <SearchBar onSubmit={onSubmit} />
      <div className="gallery-loader-container">
        {photos.length > 0 && (
          <ImageGallery onClick={modalHandleClick} photos={photos} />
        )}
        {loading && <Loader />}
        {error && <ErrorMessage />}
        <Toaster position="top-left" />
      </div>
      {loadMore && <LoadMoreBtn onClick={handleLoadMore} />}

      <ImageModal
        isOpen={modalIsOpen}
        closeModal={() => setIsOpen(false)}
        valuesForModal={valuesForModal}
      />
    </>
  );
}

export default App;
