import AuthPopup from "@/components/Ui/AuthPopup";
import { getDownload } from "@/services/Wallpapers/getDownloads";
import { GetDownloads } from "@/types/download";
import router from "next/router";
import { useEffect, useRef, useState } from "react";
export default function Downloads() {
  console.log("Entered download page");
  const [downloadedWallpapers, setDownloadedWallpapers] = useState<GetDownloads[]>(
    [],
  );
  const [favouriteLoading, setFavouriteLoading] = useState(false);
  const [showAuthPopup, setShowAuthPopup] = useState(false);

  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);

  const getDownloaded = async (page: number) => {
    if (loadingRef.current) return;
    try {
      loadingRef.current = true;
      setLoading(true);
      const { ok, status, data } = await getDownload(page);
      if (!ok) {
        console.log("Error in api");
        return;
      }
      const newPosts = data.data.downloads;
      if (page === 1) {
        setDownloadedWallpapers(newPosts);
      } else {
        setDownloadedWallpapers((prev) => [...prev, ...newPosts]);
      }
    } catch (error) {
      console.log(error);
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
          if (downloadedWallpapers.length < page * 10) return;
          setPage(nextPage);
          getDownload(nextPage);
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

  useEffect(() => {
    console.log("Downloads mounted");
    getDownloaded(page);
  }, [page]);

  return (
    <main className="min-h-screen bg-black px-5 py-8 text-white md:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <p className="mb-2 text-sm font-medium text-purple-500">
            Your Collection
          </p>

          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Your <span className="text-purple-500">Downloads</span>
          </h1>

          <p className="mt-2 text-zinc-500">
            Wallpapers you have downloaded recently.
          </p>
        </div>

        <AuthPopup open={showAuthPopup} close={() => setShowAuthPopup(false)} />

        {loading ? (
          <div className="flex min-h-[55vh] items-center justify-center">
            <div className="h-12 w-12 animate-spin rounded-full border-2 border-zinc-800 border-t-purple-500" />
          </div>
        ) : downloadedWallpapers.length === 0 ? (
          <div className="flex min-h-[55vh] flex-col items-center justify-center text-center">
            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950">
              <span className="text-4xl text-zinc-600">↓</span>
            </div>

            <h2 className="text-2xl font-bold md:text-3xl">No downloads yet</h2>

            <p className="mt-2 text-zinc-500">
              Download wallpapers and they will appear here.
            </p>

            <button
              onClick={() => router.push("/")}
              className="mt-7 rounded-xl bg-purple-600 px-7 py-3 font-semibold text-white transition hover:bg-purple-500"
            >
              Explore Wallpapers
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {downloadedWallpapers.map((wallpaper) => (
              <div
                key={wallpaper.id}
                className="group relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 transition duration-300 hover:-translate-y-1 hover:border-purple-500/40"
              >
                <div className="relative h-[420px] overflow-hidden">
                  <div
                    onClick={() => window.open(wallpaper.imageUrl, "_blank")}
                    className="absolute inset-0 cursor-pointer"
                  >
                    <img
                      src={wallpaper.imageUrl}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
