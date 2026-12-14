import { useEffect, useRef, useState } from "react";
import { Shield, CheckCircle } from "lucide-react";
import { ReportsArray as ReportsType } from "@/types/getReports";
import toast from "react-hot-toast";
import { ReportsArray } from "@/types/getReports";
import { getReports } from "@/services/admin/getReports";

export default function Reports() {
  const [reports, setReports] = useState<ReportsArray[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);
  const [loader, setLoader] = useState(false);
  const requestedPageRef = useRef(0);
  const [totalReports, setTotalReports] = useState();
  const isFetchingNextPage = useRef(false);

  useEffect(() => {
    fetchReports(page);
  }, [page]);

  const fetchReports = async (page: number) => {
    if (loadingRef.current || page <= requestedPageRef.current) return;
    try {
      loadingRef.current = true;
      setLoader(true);
      const { ok, data } = await getReports(page);
      if (!ok) {
        toast.error("Cannot load reports");
        return;
      }
      const newReports = data.reports ?? [];
      console.log("REPORTS ", newReports);
      setTotalReports(data.totalReports);
      if (page === 1) {
        setReports(newReports);
      } else {
        setReports((prev) => [...prev, ...newReports]);
      }
      setHasMore(page * 10 < data.totalReports);
    } catch (e) {
      console.log("ERROR IN FETCH REPORTS", e);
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
    if (element) {
      observer.observe(element);
    }
    return () => observer.disconnect();
  }, [loader, hasMore, page]);
  return (
    <div className="min-h-screen bg-[#09090b] p-5 text-white sm:p-8">
      <div className="mb-8 flex items-center gap-4">
        <div className="rounded-xl bg-purple-600/15 p-3 text-purple-500">
          <Shield size={30} />
        </div>

        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Reported Wallpapers
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Review reported wallpapers and take action if needed.
          </p>
        </div>
      </div>

      {reports.length === 0 ? (
        <div className="rounded-xl border border-zinc-800 bg-[#18181b] py-16 text-center">
          <CheckCircle className="mx-auto mb-3 text-green-500" size={40} />
          <h2 className="text-lg font-semibold">No reported wallpapers</h2>
          <p className="mt-1 text-sm text-zinc-400">
            All reports have been handled.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {reports.map((report) => (
            <div
              key={report.id}
              className="overflow-hidden rounded-xl border border-zinc-800 bg-[#18181b] p-4 transition hover:border-purple-500/40"
            >
              <img
                src={report.post.imageUrl}
                alt={`Wallpaper ${report.id}`}
                className="h-48 w-full rounded-lg object-cover"
              />

              <div className="mt-4 space-y-2 text-sm">
                <h2 className="text-base font-semibold text-white">
                  Wallpaper ID: #{report.id}
                </h2>

                <p className="text-zinc-300">
                  <span className="font-medium text-purple-300">
                    Reported by:
                  </span>{" "}
                  {report.user.name}
                </p>

                <p className="text-zinc-300">
                  <span className="font-medium text-purple-300">Category:</span>{" "}
                  {report.category}
                </p>

                <p className="leading-relaxed text-zinc-300">
                  <span className="font-medium text-white">Description:</span>{" "}
                  {report.description ?? "No description"}
                </p>

                <p className="text-zinc-400">
                  <span className="text-purple-300">Date:</span>{" "}
                  {report.created_at}
                </p>
              </div>

              <button className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-purple-900/50 py-3 font-medium text-purple-300 transition hover:bg-purple-900/70">
                <Shield size={18} />
                Take Action
              </button>
            </div>
          ))}

          <div ref={observerRef} className="mt-12 flex justify-center py-6">
            {loader && reports.length > 0 && (
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-600 border-t-transparent" />
            )}

            {!loader && !hasMore && reports.length > 0 && (
              <p className="text-gray-500">No more wallpapers</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
