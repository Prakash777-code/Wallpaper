import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import toast from "react-hot-toast";
import { getWallpapers } from "@/services/Wallpapers/pexelsWallpaper";
import { saveToFavourite } from "@/services/Wallpapers/saveFavourites";
import { getUserProfile } from "@/services/profile/fetchProfile";
import WallpaperCard from "@/components/Cards/WallpaperCard";
import AuthPopup from "@/components/Ui/AuthPopup";
import { UserProfile } from "@/types/profile";
import { fetchCommunityWallpapers } from "@/services/Wallpapers/communityWallpapers";
import { CommunityWallpapers } from "@/types/community";
import { Wallpapers } from "@/types/pexels";
import { AddToFavourite } from "@/types/addToFavourite";
import { getFavouriteIds } from "@/services/Wallpapers/getFavouriteIds";
import { unfavouriteWallpaper } from "@/services/Wallpapers/unfavourite";
import { Bell, LayoutDashboard } from "lucide-react";

export default function Home() {
  const [wallpaper, setWallpaper] = useState<Wallpapers[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("cars");
  const [favouriteLoading, setFavouriteLoading] = useState(false);
  const [userName, setUserName] = useState("");
  const [page, setPage] = useState(1);
  const [communityPage, setCommunityPage] = useState(1);
  const [communityLoading, setCommunityLoading] = useState(false);
  const [showAuthPopup, setShowAuthPopup] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef<HTMLDivElement>(null);
  const [profile, setProfile] = useState<UserProfile>();
  const [isVisible, setIsVisible] = useState(false);
  const [upgradePopup, setUpgradePopup] = useState(false);
  const [communityWallpapers, setCommunityWallpapers] = useState<
    CommunityWallpapers[]
  >([]);
  const [wallpaperSource, setWallpaperSource] = useState<
    "pexels" | "wallverse"
  >("pexels");
  const [favouriteIds, setFavouriteIds] = useState<number[]>([]);
  const [communityHasMore, setCommunityHasMore] = useState(true);
  const [communityFavouriteIds, setCommunityFavouriteIds] = useState<number[]>(
    [],
  );
  const router = useRouter();
  /*  const userRole =
    typeof router.query.role === "string" ? router.query.role : ""; */

  const loader = wallpaperSource === "pexels" ? loading : communityLoading;

  const hasNext = wallpaperSource === "pexels" ? hasMore : communityHasMore;

  const [userRole, setUserRole] = useState("");

  useEffect(() => {
    setUserRole(localStorage.getItem("role") || "");
  }, []);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 900) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const savedQuery = localStorage.getItem("query");
    if (savedQuery) {
      setQuery(savedQuery);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("query", query);
  }, [query]);

  useEffect(() => {
    fetchUserName();
  }, []);

  const fetchUserName = async () => {
    const { ok, status, data } = await getUserProfile();
    if (!ok) {
      return;
    }
    setUserName(data.data.name);
  };

  useEffect(() => {
    setPage(1);
    setCommunityPage(1);

    setWallpaper([]);
    setCommunityWallpapers([]);

    setHasMore(true);
    setCommunityHasMore(true);

    setFavouriteIds([]);
    setCommunityFavouriteIds([]);
  }, [query, wallpaperSource]);

  useEffect(() => {
    if (wallpaperSource !== "wallverse") return;

    getCommunityWallpapers();
  }, [communityPage, wallpaperSource]);
  useEffect(() => {
    if (wallpaperSource !== "pexels") return;

    if (!query.trim()) {
      setWallpaper([]);
      setHasMore(false);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        setLoading(true);

        const { ok, data } = await getWallpapers(
          query,
          page,
          controller.signal,
        );

        if (!ok) {
          toast.error(data.message);
          return;
        }

        const newWallpapers = data.data.data;

        setWallpaper((prev) =>
          page === 1 ? newWallpapers : [...prev, ...newWallpapers],
        );

        setHasMore(newWallpapers.length === 16);

        const ids = newWallpapers.map((post: Wallpapers) => post.wallpaperId);

        const favRes = await getFavouriteIds(ids);

        if (favRes.ok) {
          setFavouriteIds((prev) => [
            ...new Set([...prev, ...favRes.data.data.map(Number)]),
          ]);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.log(error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, page, wallpaperSource]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;

        if (wallpaperSource === "pexels") {
          if (!loading && hasMore) {
            setPage((prev) => prev + 1);
          }
        } else {
          if (!communityLoading && communityHasMore) {
            setCommunityPage((prev) => prev + 1);
          }
        }
      },
      {
        threshold: 0,
        rootMargin: "200px",
      },
    );

    const element = observerRef.current;

    if (element) observer.observe(element);

    return () => observer.disconnect();
  }, [wallpaperSource, loading, communityLoading, hasMore, communityHasMore]);

  const handleFavourites = async (wallpaper: AddToFavourite) => {
    const isFavourite =
      wallpaperSource === "pexels"
        ? favouriteIds.includes(wallpaper.wallpaperId)
        : communityFavouriteIds.includes(wallpaper.wallpaperId);

    try {
      setFavouriteLoading(true);

      const { ok, data } = isFavourite
        ? await unfavouriteWallpaper(wallpaper.wallpaperId.toString())
        : await saveToFavourite(wallpaper);

      if (!ok) {
        toast.error(data.message || "Something went wrong");
        return;
      }

      const updateFavouriteIds =
        wallpaperSource === "pexels"
          ? setFavouriteIds
          : setCommunityFavouriteIds;

      updateFavouriteIds((prev) =>
        isFavourite
          ? prev.filter((id) => id !== wallpaper.wallpaperId)
          : [...prev, wallpaper.wallpaperId],
      );
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong");
    } finally {
      setFavouriteLoading(false);
    }
  };
  const openAuthPopup = () => {
    setShowAuthPopup(true);
  };
  const getCommunityWallpapers = async () => {
    try {
      setCommunityLoading(true);

      const { ok, data } = await fetchCommunityWallpapers(communityPage);

      if (!ok) return;

      const newWallpapers = data.data;

      setCommunityWallpapers((prev) =>
        communityPage === 1 ? newWallpapers : [...prev, ...newWallpapers],
      );

      setCommunityHasMore(newWallpapers.length === 16);

      const postIds = newWallpapers.map((post: CommunityWallpapers) => post.id);

      const favRes = await getFavouriteIds(postIds);

      if (favRes.ok) {
        setCommunityFavouriteIds((prev) => [
          ...new Set([...prev, ...favRes.data.data.map(Number)]),
        ]);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setCommunityLoading(false);
    }
  };
  console.log("WALLPAPER:", wallpaper);
  console.log("FIRST ITEM:", wallpaper[0]);
  return (
    <main className="min-h-screen bg-black text-white">
      <div className="flex min-h-screen">
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-40 flex h-20 items-center gap-4 border-b border-zinc-900 bg-black/90 px-5 backdrop-blur-xl md:px-8">
            <div className="relative w-full max-w-2xl">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-zinc-500">
                ⌕
              </span>

              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search wallpapers..."
                className="w-full rounded-full border border-zinc-800 bg-zinc-900/70 py-3 pl-12 pr-5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-purple-600"
              />
            </div>

            <div className="ml-auto flex shrink-0 items-center gap-4">
              {userRole === "ADMIN" && (
                <button
                  onClick={() => router.push("/admin")}
                  className="flex items-center gap-2 rounded-full bg-purple-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-purple-700 cursor-pointer"
                  title="Dashboard"
                >
                  <LayoutDashboard className="h-5 w-5" />
                  Dashboard
                </button>
              )}

              <button
                onClick={() => router.push("/notification")}
                className="relative flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900 text-zinc-300 transition hover:bg-zinc-800 hover:text-white cursor-pointer"
                title="Notifications"
              >
                <Bell className="h-5 w-5" />
              </button>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500 text-sm font-bold">
                {userName ? userName.charAt(0).toUpperCase() : "❤️"}
              </div>
            </div>
          </header>

          <section className="px-5 py-8 md:px-8 lg:px-10">
            <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <p className="mb-2 text-sm font-medium text-purple-500">
                  Welcome back{userName ? `, ${userName}` : ""}
                </p>

                <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
                  Discover Amazing{" "}
                  <span className="text-purple-500">Wallpapers</span>
                </h2>

                <p className="mt-2 text-zinc-500">
                  Explore. Download. Personalize.
                </p>
              </div>

              <select
                value={query}
                onChange={(e) => {
                  setWallpaperSource("pexels");
                  setQuery(e.target.value);
                  setPage(1);
                }}
                className="w-fit rounded-xl border border-zinc-800 bg-black px-5 py-3 text-sm text-zinc-300 outline-none"
              >
                <option value="latest">Latest</option>
                <option value="popular">Popular</option>
                <option value="most-downloaded">Most Downloaded</option>
              </select>
            </div>

            <div className="mb-8 flex gap-3 overflow-x-auto pb-2">
              <button
                onClick={() => {
                  setWallpaperSource("wallverse");
                  getCommunityWallpapers();
                }}
                className={`relative shrink-0 cursor-pointer rounded-full px-6 py-2.5 text-sm font-medium transition ${
                  wallpaperSource === "wallverse"
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20"
                    : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                }`}
              >
                Wallverse
                <span className="ml-1.5 rounded-full bg-red-500 px-1.5 py-0.5 align-middle text-[8px] font-extrabold tracking-wider text-white shadow-sm shadow-red-500/30">
                  NEW
                </span>
              </button>

              <button
                onClick={() => {
                  setWallpaperSource("pexels");
                  setQuery("nature");
                  setPage(1);
                }}
                className={`shrink-0 cursor-pointer rounded-full px-6 py-2.5 text-sm font-medium transition ${
                  query === "nature"
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20"
                    : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                }`}
              >
                Nature
              </button>

              <button
                onClick={() => {
                  setWallpaperSource("pexels");
                  setQuery("cars");
                  setPage(1);
                }}
                className={`shrink-0 cursor-pointer rounded-full px-6 py-2.5 text-sm font-medium transition ${
                  query === "cars"
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20"
                    : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                }`}
              >
                Cars
              </button>

              <button
                onClick={() => {
                  setWallpaperSource("pexels");
                  setQuery("anime");
                  setPage(1);
                }}
                className={`shrink-0 cursor-pointer rounded-full px-6 py-2.5 text-sm font-medium transition ${
                  query === "anime"
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20"
                    : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                }`}
              >
                Anime
              </button>

              <button
                onClick={() => {
                  setWallpaperSource("pexels");
                  setQuery("minimal");
                  setPage(1);
                }}
                className={`shrink-0 cursor-pointer rounded-full px-6 py-2.5 text-sm font-medium transition ${
                  query === "minimal"
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20"
                    : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                }`}
              >
                Minimal
              </button>

              <button
                onClick={() => {
                  setWallpaperSource("pexels");
                  setQuery("space");
                  setPage(1);
                }}
                className={`shrink-0 cursor-pointer rounded-full px-6 py-2.5 text-sm font-medium transition ${
                  query === "space"
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20"
                    : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                }`}
              >
                Space
              </button>

              <button
                onClick={() => {
                  setWallpaperSource("pexels");
                  setQuery("city");
                  setPage(1);
                }}
                className={`shrink-0 cursor-pointer rounded-full px-6 py-2.5 text-sm font-medium transition ${
                  query === "city"
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20"
                    : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                }`}
              >
                City
              </button>

              <button
                onClick={() => {
                  setWallpaperSource("pexels");
                  setQuery("abstract");
                  setPage(1);
                }}
                className={`shrink-0 cursor-pointer rounded-full px-6 py-2.5 text-sm font-medium transition ${
                  query === "abstract"
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20"
                    : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                }`}
              >
                Abstract
              </button>
            </div>

            {loading && (
              <div className="mb-8 flex items-center justify-center gap-3 text-zinc-400">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-700 border-t-purple-500" />

                <span>Loading wallpapers...</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {wallpaperSource === "pexels" &&
                Array.isArray(wallpaper) &&
                wallpaper.map((photo) => (
                  <WallpaperCard
                    key={photo.wallpaperId}
                    photo={photo}
                    favouriteLoading={favouriteLoading}
                    isFavourite={favouriteIds.includes(photo.wallpaperId)}
                    handleFavourites={handleFavourites}
                    openAuthPopup={() => setShowAuthPopup(true)}
                  />
                ))}

              {wallpaperSource === "wallverse" &&
                Array.isArray(communityWallpapers) &&
                communityWallpapers.map((photo) => (
                  <WallpaperCard
                    key={photo.id}
                    photo={{
                      wallpaperId: photo.id,
                      imageUrl: photo.imageUrl,
                      photographer: photo.userName,
                    }}
                    favouriteLoading={favouriteLoading}
                    isFavourite={communityFavouriteIds.includes(photo.id)}
                    handleFavourites={handleFavourites}
                    openAuthPopup={() => setShowAuthPopup(true)}
                  />
                ))}
            </div>
            {!loading &&
              (wallpaperSource === "pexels"
                ? wallpaper.length === 0
                : communityWallpapers.length === 0) && (
                <div className="flex min-h-[300px] items-center justify-center">
                  <div className="text-center">
                    <div className="mb-4 text-5xl">🔍</div>
                    <h3 className="text-xl font-semibold">
                      No wallpapers found
                    </h3>
                    <p className="mt-2 text-zinc-500">
                      Try searching for something else.
                    </p>
                  </div>
                </div>
              )}

            <div ref={observerRef} className="mt-12 flex justify-center py-6">
              {loading && (
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-600 border-t-transparent" />
              )}

              {!loader &&
                !hasNext &&
                (wallpaperSource === "pexels"
                  ? wallpaper.length > 0
                  : communityWallpapers.length > 0) && (
                  <p className="text-gray-500">No more wallpapers</p>
                )}
            </div>
          </section>
        </div>
      </div>

      <AuthPopup open={showAuthPopup} close={() => setShowAuthPopup(false)} />

      {isVisible && (
        <button
          onClick={scrollToTop}
          className="cursor-pointer fixed bottom-6 right-6 z-[1000] flex h-14 w-14 items-center justify-center rounded-full border border-purple-500/30 bg-purple-600 text-2xl text-white shadow-lg shadow-purple-600/30 transition hover:-translate-y-1 hover:bg-purple-500"
          aria-label="Scroll to top"
        >
          ↑
        </button>
      )}
    </main>
  );
}
