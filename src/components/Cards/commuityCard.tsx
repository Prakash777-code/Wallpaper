import Image from "next/image";
import { getUserStatus } from "@/services/profile/status";
import { AddToFavourite } from "@/types/addToFavourite";
import { Bookmark, Flag, Heart } from "lucide-react";
import { downloadWallpaper } from "@/services/Wallpapers/donwload";
import { useRouter } from "next/router";
import toast from "react-hot-toast";
import { saveDownload } from "@/services/Wallpapers/saveDownload";

type CommunityWallpaperCardProps = {
  photo: {
    id: number;
    userId: number;
    imageUrl: string;
    userName: string;
    _count: {
      likes: number;
    };
    isLiked?: boolean;
  };
  favouriteLoading: boolean;
  isFavourite: boolean;
  likeLoading: boolean;
  handleFavourites: (photo: AddToFavourite) => void;
  handleLike: (wallpaperId: number) => void;
  openAuthPopup: () => void;
};

const checkAuthenticated = async (openAuthPopup: () => void) => {
  const { ok, status } = await getUserStatus();

  if (!ok && status === 401) {
    openAuthPopup();
    return false;
  }
  return ok;
};

export default function CommunityWallpaperCard({
  photo,
  favouriteLoading,
  likeLoading,
  handleFavourites,
  handleLike,
  isFavourite,
  openAuthPopup,
}: CommunityWallpaperCardProps) {
  const router = useRouter();
  return (
    <div className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-xl transition-all duration-500 hover:-translate-y-3 hover:shadow-cyan-500/20">
      <div className="relative h-[260px] overflow-hidden rounded-xl sm:h-[340px] lg:h-[400px]">
        <div
          onClick={() => window.open(photo.imageUrl, "_blank")}
          className="absolute inset-0 cursor-pointer"
        >
          <Image
            src={photo.imageUrl}
            alt={photo.userName}
            fill
            className="object-cover transition duration-700 group-hover:scale-110"
          />
        </div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent opacity-70 transition group-hover:opacity-100" />

        <h2 className="absolute left-4 top-4 z-20 text-lg font-bold text-white drop-shadow-lg">
          {photo.userName}
        </h2>

        <div className="absolute right-4 top-4 z-20 flex items-center gap-2">
          <button
            onClick={async (e) => {
              e.stopPropagation();

              const authenticated = await checkAuthenticated(openAuthPopup);
              if (!authenticated) return;

              router.push(
                `/report?wallpaperId=${photo.id}&imageUrl=${encodeURIComponent(photo.imageUrl)}`,
              );
            }}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md transition hover:scale-110 hover:bg-red-500"
          >
            <Flag size={19} />
          </button>

          <button
            onClick={async (e) => {
              e.stopPropagation();

              const authenticated = await checkAuthenticated(openAuthPopup);
              if (!authenticated) return;

              handleFavourites({
                wallpaperId: photo.id,
                imageUrl: photo.imageUrl,
                photographer: photo.userName,
              });
            }}
            disabled={favouriteLoading}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 backdrop-blur-md transition hover:scale-110 hover:bg-red-500 disabled:opacity-50"
          >
            <Bookmark
              size={21}
              strokeWidth={2}
              fill={isFavourite ? "currentColor" : "none"}
              className={isFavourite ? "text-red-500" : "text-white"}
            />
          </button>
        </div>

        <button
          onClick={async (e) => {
            e.stopPropagation();

            const authenticated = await checkAuthenticated(openAuthPopup);
            if (!authenticated) return;

            try {
              const res = await downloadWallpaper(
                photo.imageUrl,
                String(photo.id),
                photo.userName,
              );
              if (!res.ok) {
                toast.error("Failed to download image");
                return;
              }
              await saveDownload(photo.id, photo.imageUrl, photo.userName);
            } catch (e) {
              console.log("DOWNLOAD ERROR ", e);
            }
          }}
          className="absolute bottom-4 right-4 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-lg transition hover:scale-110 hover:bg-purple-600"
        >
          ↓
        </button>

        <button
          onClick={async (e) => {
            e.stopPropagation();

            const authenticated = await checkAuthenticated(openAuthPopup);
            if (!authenticated) return;

            handleLike(photo.id);
          }}
          disabled={likeLoading}
          className="absolute bottom-4 left-4 z-20 flex cursor-pointer items-center gap-2 bg-transparent transition hover:scale-110 disabled:opacity-50"
        >
          <Heart
            size={26}
            strokeWidth={2.5}
            className={
              photo.isLiked
                ? "fill-red-500 text-red-500"
                : "fill-transparent text-white"
            }
          />

          <span className="text-sm font-medium text-white drop-shadow-lg">
            {photo._count?.likes ?? 0}
          </span>
        </button>
      </div>
    </div>
  );
}
