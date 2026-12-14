import Image from "next/image";
import { getUserStatus } from "@/services/profile/status";
import { AddToFavourite } from "@/types/addToFavourite";
import { Bookmark } from "lucide-react";
import { Wallpapers } from "@/types/pexels";
import { downloadWallpaper } from "@/services/Wallpapers/donwload";

type WallpaperCardProps = {
  photo: Wallpapers;
  favouriteLoading: boolean;
  isFavourite: boolean;
  handleFavourites: (photo: AddToFavourite) => void;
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

export default function WallpaperCard({
  photo,
  favouriteLoading,
  isFavourite,
  handleFavourites,
  openAuthPopup,
}: WallpaperCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-xl transition-all duration-500 hover:-translate-y-3 hover:shadow-cyan-500/20">
      <div className="relative h-[260px] overflow-hidden rounded-xl sm:h-[340px] lg:h-[400px]">
        <div
          onClick={() => window.open(photo.imageUrl, "_blank")}
          className="absolute inset-0 cursor-pointer"
        >
          <Image
            src={photo.imageUrl}
            alt={photo.photographer}
            fill
            className="object-cover transition duration-700 group-hover:scale-110"
          />
        </div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent opacity-70 transition group-hover:opacity-100" />

        <button
          onClick={async (e) => {
            e.stopPropagation();

            const authenticated = await checkAuthenticated(openAuthPopup);

            if (!authenticated) return;

            handleFavourites(photo);
          }}
          disabled={favouriteLoading}
          className="absolute right-4 top-4 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/20 text-lg backdrop-blur-lg transition hover:scale-110 hover:bg-red-500"
        >
          <Bookmark
            size={22}
            strokeWidth={2}
            fill={isFavourite ? "currentColor" : "none"}
            className={isFavourite ? "text-red-500" : "text-white"}
          />
        </button>
        <button
          onClick={async (e) => {
            e.stopPropagation();

            const authenticated = await checkAuthenticated(openAuthPopup);
            if (!authenticated) return;

            try {
              await downloadWallpaper(
                photo.imageUrl,
                String(photo.wallpaperId),
                photo.photographer,
              );
            } catch (error) {
              console.log("Download failed:", error);
            }
          }}
          className="absolute bottom-4 right-4 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-lg transition hover:scale-110 hover:bg-purple-600"
        >
          ↓
        </button>

        <div className="absolute bottom-0 left-0 z-10 w-full p-5">
          <h2 className="text-lg font-bold text-white">{photo.photographer}</h2>
        </div>
      </div>
    </div>
  );
}
