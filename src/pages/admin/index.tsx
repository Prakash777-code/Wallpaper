import { getDashBoard } from "@/services/admin/getDashBoard";
import { Flag, Clock, Users, Image, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function AdminDashboard() {
  const [totalReports, setTotalReports] = useState(0);
  const [pendingReports, setPendingReports] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalWallpapers, setTotalWallpapers] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchDashBoard = async () => {
    try {
      setLoading(true);
      const { ok, data } = await getDashBoard();
      if (!ok) {
        toast.error("Something went wrong");
        return;
      }
      setTotalReports(data.totalReports);
      setPendingReports(data.totalPendingReport);
      setTotalUsers(data.totalUsers);
      setTotalWallpapers(data.totalUploadedWallpapers);
    } catch (e) {
      console.log("ERROR IN GET DASHBOARD", e);
      toast.error("Cannot load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashBoard();
  }, []);

  const stats = [
    {
      title: "Total Reports",
      value: totalReports,
      description: "Reports submitted",
      icon: Flag,
      bg: "bg-purple-500/10",
      color: "text-purple-400",
    },
    {
      title: "Pending Reports",
      value: pendingReports,
      description: "Awaiting review",
      icon: Clock,
      bg: "bg-yellow-500/10",
      color: "text-yellow-400",
    },
    {
      title: "Total Users",
      value: totalUsers,
      description: "Registered users",
      icon: Users,
      bg: "bg-blue-500/10",
      color: "text-blue-400",
    },
    {
      title: "Total Wallpapers",
      value: totalWallpapers,
      description: "Uploaded wallpapers",
      icon: Image,
      bg: "bg-green-500/10",
      color: "text-green-400",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-2 text-sm text-zinc-500">
          <span>Admin</span>
          <span>/</span>
          <span className="text-purple-400">Dashboard</span>
        </div>

        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Dashboard Overview
        </h1>

        <p className="mt-2 text-sm text-zinc-400">
          Manage your WallVerse platform
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-zinc-800 bg-[#18181B] p-6 transition hover:border-purple-500/40"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg}`}
                >
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>

                <TrendingUp className="h-4 w-4 text-zinc-600" />
              </div>

              <h2 className="mt-5 text-3xl font-bold text-white">
                {loading ? "..." : stat.value}
              </h2>

              <p className="mt-1 text-sm font-medium text-zinc-300">
                {stat.title}
              </p>

              <p className="mt-2 text-xs text-zinc-500">{stat.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
