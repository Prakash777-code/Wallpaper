import { reportPost } from "@/services/Wallpapers/reportPost";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/router";
import { useState } from "react";
import toast from "react-hot-toast";

export default function Report() {
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setIsLoading] = useState(false);
  const router = useRouter();
  const wallpaperId =
    typeof router.query.wallpaperId === "string"
      ? router.query.wallpaperId
      : "";

  let imageUrl =
    typeof router.query.imageUrl === "string" ? router.query.imageUrl : "";

  const reportWallpaper = async (
    postId: string,
    category: string,
    description: string,
  ) => {
    try {
      setIsLoading(true);
      const { ok, data } = await reportPost(postId, category, description);
      if (!ok) {
        toast.error(data.message || "Failed to report wallpaper");
        return;
      }
      toast.success(data.message || "Reported");
      setCategory("");
      imageUrl = "";
      setDescription("");
      router.push("/community");
    } catch (e) {
      console.log("REPORT ERROR ", e);
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-[#080808] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Report Post</h1>
          <p className="text-sm text-gray-400 mt-1">
            Help us keep the community safe by reporting inappropriate content.
          </p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Select a reason</label>
          <select
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-[#151515] border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-purple-500"
          >
            <option value="">Choose a category</option>
            <option value="INAPPROPRIATE_CONTENT">Inappropriate Content</option>
            <option value="COPYRIGHT_VIOLATION">Copyright Violation</option>
            <option value="LOW_QUALITY">Low Quality</option>
            <option value="MISLEADING">Misleading</option>
            <option value="SPAM">Spam</option>
            <option value="HATE_SPEECH">Hate Speech</option>
            <option value="OTHER">Other</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Reported Post</label>
          <div className="bg-[#151515] border border-white/10 rounded-xl p-4 flex justify-center">
            <div className="w-64 aspect-square rounded-lg overflow-hidden bg-[#222]">
              <img
                src={imageUrl!}
                alt="Reported post"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">
            Description <span className="text-gray-500">(Optional)</span>
          </label>
          <textarea
            rows={4}
            placeholder="Provide additional details about this report..."
            className="w-full bg-[#151515] border border-white/10 rounded-xl px-4 py-3 text-sm outline-none resize-none focus:border-purple-500 placeholder:text-gray-600"
          />
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            reportWallpaper(wallpaperId, category, description);
          }}
          className="w-full bg-purple-600 hover:bg-purple-700 transition-colors rounded-xl py-3 font-medium text-sm"
        >
          {loading ? "Reporting" : "Submit report"}
        </button>
      </div>
    </div>
  );
}
