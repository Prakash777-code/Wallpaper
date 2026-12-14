import { GetFavourites } from "@/types/getFavourites";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import toast from "react-hot-toast";
import { unfavouriteWallpaper } from "@/services/Wallpapers/unfavourite";
import { fetchFavouriteWallpaper } from "@/services/Wallpapers/fetchFavoutites";
import FavouriteWallpaperCard from "@/components/Cards/FavouriteCard";
import AuthPopup from "@/components/Ui/AuthPopup";
import { getUserStatus } from "@/services/profile/status";

export default function Favourites() {
  const [favourites, setFavourites] = useState<GetFavourites[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [deleteLoader, setDeleteLoader] = useState(false);
  const [showAuthPopup, setShowAuthPopup] = useState(false);
  const [totalFavourites, setTotalFavourites] = useState(0);

  const observerRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);
  const router = useRouter();

  const openAuthPopup = () => {
    setShowAuthPopup(true);
  };

  useEffect(() => {
    const userState = async () => {
      try {
        const { ok, status } = await getUserStatus();
        if (!ok && status === 401) {
          openAuthPopup();
          return;
        }
        if (ok) {
          fetchFavourites(1);
        }
      } catch (error) {
        console.error(error);
        toast.error("Something went wrong");
      }
    };
    userState();
  }, []);

  const fetchFavourites = async (page: number) => {
    if (loadingRef.current) return;
    try {
      loadingRef.current = true;
      setLoading(true);
      const { ok, status, data } = await fetchFavouriteWallpaper(page);
      if (!ok) {
        if (status === 401) {
          openAuthPopup();
          return;
        }
        toast.error(data.message);
        return;
      }
      const newFavourites = data.data ?? [];
      console.log("FAVOURITES DATA ", data, ok, status);
      console.log("TOTAL FAVOURITES ", data.totalFavourites);
      setTotalFavourites(data.totalFavourites);
      if (page === 1) {
        setFavourites(newFavourites);
      } else {
        setFavourites((prev) => [...prev, ...newFavourites]);
      }
      setHasMore(page * 10 < data.totalFavourites);
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          !loadingRef.current &&
          !loading &&
          hasMore
        ) {
          const nextPage = page + 1;
          if (favourites.length < page * 10) return;
          setPage(nextPage);
          fetchFavourites(nextPage);
        }
      },
      {
        threshold: 0,
        rootMargin: "200px",
      },
    );
    const element = observerRef.current;
    if (element) {
      observer.observe(element);
    }
    return () => observer.disconnect();
  }, [loading, hasMore, page]);

  const unfavourite = async (wallpaperId: string) => {
    try {
      setDeleteLoader(true);
      const { ok, status, data } = await unfavouriteWallpaper(wallpaperId);
      if (status === 401) {
        openAuthPopup();
        return;
      }
      if (status === 429) {
        toast.error("Too many requests. Please try again later");
        return;
      }
      setFavourites((prev) =>
        prev.filter((item) => item.wallpaperId.toString() !== wallpaperId),
      );
    } catch (error) {
      console.error(error);
      toast.error("Failed to remove wallpaper");
    } finally {
      setDeleteLoader(false);
    }
  };

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-7xl px-5 py-8 md:px-8 lg:px-10">
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-medium text-purple-500">
              Your Collection
            </p>

            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              Your <span className="text-purple-500">Favourites</span>
            </h1>

            <p className="mt-2 text-zinc-500">
              {totalFavourites} saved wallpapers
            </p>
          </div>

          <button
            onClick={() => router.push("/")}
            className="w-fit rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-3 text-sm font-medium text-zinc-300 transition hover:border-purple-600 hover:bg-purple-600 hover:text-white"
          >
            Explore Wallpapers
          </button>
        </div>

        <AuthPopup open={showAuthPopup} close={() => setShowAuthPopup(false)} />

        {loading && favourites.length === 0 ? (
          <div className="flex min-h-[60vh] items-center justify-center">
            <div className="h-12 w-12 animate-spin rounded-full border-2 border-zinc-800 border-t-purple-500" />
          </div>
        ) : favourites.length === 0 ? (
          <div className="flex min-h-[55vh] flex-col items-center justify-center text-center">
            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950">
              <span className="text-4xl text-zinc-600">♡</span>
            </div>

            <h2 className="text-2xl font-bold md:text-3xl">
              No favourites yet
            </h2>

            <p className="mt-2 max-w-md text-zinc-500">
              Save wallpapers you love and they will appear here.
            </p>

            <button
              onClick={() => router.push("/")}
              className="mt-7 cursor-pointer rounded-xl bg-purple-600 px-7 py-3 font-semibold"
            >
              Explore Wallpapers
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {favourites.map((wallpaper) => (
              <FavouriteWallpaperCard
                key={wallpaper.id}
                wallpaper={wallpaper}
                unfavourite={unfavourite}
              />
            ))}
          </div>
        )}

        <div ref={observerRef} className="mt-12 flex justify-center py-6">
          {loading && favourites.length > 0 && (
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-600 border-t-transparent" />
          )}

          {!loading && !hasMore && favourites.length > 0 && (
            <p className="text-gray-500">No more wallpapers</p>
          )}
        </div>
      </div>
    </main>
  );
}
