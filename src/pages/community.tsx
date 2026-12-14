import CommunityWallpaperCard from "@/components/Cards/commuityCard";
import AuthPopup from "@/components/Ui/AuthPopup";
import { getUserStatus } from "@/services/profile/status";
import { fetchCommunityWallpapers } from "@/services/Wallpapers/communityWallpapers";
import { getFavouriteIds } from "@/services/Wallpapers/getFavouriteIds";
import { getLikedWallpaperIds } from "@/services/Wallpapers/getLikedIds";
import { likePost } from "@/services/Wallpapers/likePost";
import { saveToFavourite } from "@/services/Wallpapers/saveFavourites";
import { unfavouriteWallpaper } from "@/services/Wallpapers/unfavourite";
import { unlike } from "@/services/Wallpapers/unlike";
import { AddToFavourite } from "@/types/addToFavourite";
import { CommunityWallpapers } from "@/types/community";
import {} from "@/types/pexels";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

export default function Community() {
  const [communityWallpapers, setCommunityWallpapers] = useState<
    CommunityWallpapers[]
  >([]);
  const [loader, setLoader] = useState(false);
  const [favouriteLoader, setFavouriteLoader] = useState(false);
  const [showAuthPopup, setShowAuthPopup] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);
  const [isLiking, setIsLiking] = useState(false);
  const [likedIds, setLikedIds] = useState<number[]>();
  const [favouriteIds, setFavouriteIds] = useState<number[]>([]);
  const [totalResults, setTotalResults] = useState();
  const isFetchingNextPage = useRef(false);
  const requestedPageRef = useRef(0);

  useEffect(() => {
    getCommunityWallpapers(page);
  }, [page]);

  const getCommunityWallpapers = async (page: number) => {
    if (loadingRef.current || page <= requestedPageRef.current) return;
    try {
      loadingRef.current = true;
      setLoader(true);
      const { ok, status, data } = await fetchCommunityWallpapers(page);
      if (!ok) {
        toast.error("Something went wrong");
        return;
      }
      console.log("COMMUNITY WALLPAPERS :", data);
      const newPosts = data.data ?? [];
      const ids: number[] = (data.data ?? []).map(
        (post: { id: number }) => post.id,
      );
      const res = await getLikedWallpaperIds(ids);
      setLikedIds(res.data.data);
      const postIds = newPosts.map((post: CommunityWallpapers) => post.id);
      console.log("SENDING FAV", postIds);
      const favRes = await getFavouriteIds(postIds);
      console.log("GOT IN RETURN ", favRes.data);
      setFavouriteIds(favRes.data.data.map(Number));
      setTotalResults(data.totalPosts);
      if (page === 1) {
        setCommunityWallpapers(newPosts);
      } else {
        setCommunityWallpapers((prev) => [...prev, ...newPosts]);
      }
      setHasMore(page * 10 < data.totalPosts);
    } catch (error) {
      console.log(error);
    } finally {
      loadingRef.current = false;
      isFetchingNextPage.current = false;
      setLoader(false);
    }
  };
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          !loadingRef.current &&
          !isFetchingNextPage.current &&
          hasMore
        ) {
          isFetchingNextPage.current = true;
          setPage((prev) => prev + 1);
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
  }, [hasMore]);
  const openAuthPopup = () => {
    setShowAuthPopup(true);
  };

  const handleFavourite = async (wallpaper: AddToFavourite) => {
    const isFavourite = favouriteIds.includes(wallpaper.wallpaperId);
    try {
      setFavouriteLoader(true);

      const { ok, data } = isFavourite
        ? await unfavouriteWallpaper(wallpaper.wallpaperId.toString())
        : await saveToFavourite(wallpaper);

      if (!ok) {
        toast.error(data.message || "Something went wrong");
        return;
      }

      setFavouriteIds((prev) =>
        isFavourite
          ? prev.filter((id) => id !== wallpaper.wallpaperId)
          : [...prev, wallpaper.wallpaperId],
      );
    } catch (error) {
      console.log(error);
    } finally {
      setFavouriteLoader(false);
    }
  };

  const handleLike = async (postId: number) => {
    const isLiked = likedIds?.includes(postId) ?? false;
    try {
      setIsLiking(true);
      const { ok, data } = isLiked
        ? await unlike(postId)
        : await likePost(postId);
      if (!ok) {
        toast.error(data.message || "Something went wrong");
        return;
      }
      console.log("UNLIKE RESPONSE", isLiked, data);
      setLikedIds((prev) =>
        isLiked
          ? (prev ?? []).filter((id) => id !== postId)
          : [...(prev ?? []), postId],
      );
      setCommunityWallpapers((prev) =>
        prev.map((item) =>
          item.id === postId
            ? {
                ...item,
                _count: {
                  ...item._count,
                  likes: Math.max(0, item._count.likes + (isLiked ? -1 : 1)),
                },
              }
            : item,
        ),
      );
    } catch (e) {
      console.log(e);
      toast.error("Something went wrong");
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-black to-zinc-900 px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <p className="mb-2 text-sm font-medium uppercase tracking-[0.25em] text-purple-400">
            WallVerse Community
          </p>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Community Wallpapers
          </h1>

          <p className="mt-3 max-w-2xl text-zinc-400">
            Discover wallpapers shared by the WallVerse community.
          </p>
        </div>
        {loader && communityWallpapers.length === 0 ? (
          <div className="flex min-h-[400px] items-center justify-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-zinc-700 border-t-purple-500" />
          </div>
        ) : communityWallpapers.length === 0 ? (
          <div className="flex min-h-[400px] flex-col items-center justify-center rounded-3xl border border-zinc-800 bg-zinc-900/50 px-6 text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-zinc-800 text-2xl">
              🖼️
            </div>

            <h2 className="text-xl font-semibold">
              No community wallpapers yet
            </h2>

            <p className="mt-2 max-w-md text-sm text-zinc-500">
              Be the first person to share a wallpaper with the WallVerse
              community.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {communityWallpapers.map((photo) => (
              <CommunityWallpaperCard
                key={photo.id}
                photo={{
                  ...photo,
                  isLiked: likedIds?.includes(photo.id) ?? false,
                }}
                favouriteLoading={favouriteLoader}
                likeLoading={isLiking}
                handleFavourites={handleFavourite}
                handleLike={handleLike}
                openAuthPopup={openAuthPopup}
                isFavourite={favouriteIds.includes(photo.id)}
              />
            ))}
          </div>
        )}
        <div ref={observerRef} className="mt-12 flex justify-center py-6">
          {loader && communityWallpapers.length > 0 && (
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-600 border-t-transparent" />
          )}

          {!loader && !hasMore && communityWallpapers.length > 0 && (
            <p className="text-gray-500">No more wallpapers</p>
          )}
        </div>
      </div>

      <AuthPopup open={showAuthPopup} close={() => setShowAuthPopup(false)} />
    </div>
  );
}
