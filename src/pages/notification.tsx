import { getNotification } from "@/services/notification/getNotification";
import { GetNotification, NotificationList } from "@/types/getNotification";
import { Bell } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

export default function Notification() {
  const [notifications, setNotifications] = useState<NotificationList[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);
  const [totalNotifications, setTotalNotifications] = useState(0);

  useEffect(() => {
    fetchNotification(1);
  }, []);

  const fetchNotification = async (page: number) => {
    console.log("FETCH NOTIFICATION CALLED");
    if (isLoading) return;
    if (loadingRef.current) return;
    try {
      setIsLoading(true);
      loadingRef.current = true;
      const { ok, data } = await getNotification(page);
      if (!ok) {
        toast.error(data.message || "Something went wrong");
        return;
      }
      const newNotifications = data.data ?? [];
      console.log("GET NOTIFICATION ", data.data);
      setTotalNotifications(data.totalNotification);
      if (page === 1) {
        setNotifications(newNotifications);
      } else {
        setNotifications((prev) => [...prev, ...newNotifications]);
      }
      setHasMore(page * 10 < data.totalNotification);
    } catch (e) {
      console.log("FETCH NOTIFICATION ERROR ", e);
    } finally {
      setIsLoading(false);
      loadingRef.current = false;
    }
  };

  useEffect(() => {
    console.log("RUNNING USE EFFCT");
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          !loadingRef.current &&
          !isLoading &&
          hasMore
        ) {
          const nextPage = page + 1;
          if (notifications.length < page * 10) return;
          setPage(nextPage);
          fetchNotification(nextPage);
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
  }, [isLoading, hasMore, page, notifications.length]);

  return (
    <section className="mx-auto mt-10 w-full max-w-2xl overflow-hidden rounded-3xl border border-zinc-900 bg-zinc-950">
      <div className="border-b border-zinc-900 px-6 py-5">
        <h2 className="font-semibold text-white">Notifications</h2>
      </div>

      {!isLoading && notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-zinc-900">
            <Bell className="h-7 w-7 text-zinc-500" />
          </div>

          <h3 className="text-base font-semibold text-white">
            No notifications yet
          </h3>

          <p className="mt-2 text-sm text-zinc-500">
            When someone likes your post, you'll see it here.
          </p>
        </div>
      ) : (
        notifications.map((notification) => (
          <div
            key={notification.id}
            className="flex items-center gap-4 border-b border-zinc-900 px-6 py-5 transition hover:bg-zinc-900/60"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-zinc-800 font-semibold text-white">
              {notification.userName[0]?.toUpperCase()}
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-sm text-zinc-200">
                <span className="font-semibold text-white">
                  {notification.userName}
                </span>{" "}
                liked your post.
              </p>

              <p className="mt-1 text-xs text-zinc-500">
                {new Date(notification.createdAt).toLocaleString()}
              </p>
            </div>

            {notification.imageUrl && (
              <img
                src={notification.imageUrl}
                alt="Liked post"
                className="h-14 w-14 shrink-0 rounded-xl object-cover"
              />
            )}
          </div>
        ))
      )}

      <div ref={observerRef} className="h-4" />

      {isLoading && (
        <p className="py-4 text-center text-sm text-zinc-500">
          Loading notifications...
        </p>
      )}

      {!hasMore && notifications.length > 0 && (
        <p className="py-4 text-center text-xs text-zinc-600">
          No more notifications
        </p>
      )}
    </section>
  );
}
