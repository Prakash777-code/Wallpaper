import { AddToFavourite } from "@/types/addToFavourite";

export const saveToFavourite = async (wallpaper: AddToFavourite) => {
  const request = () =>
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/wallpaper`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(wallpaper),
    });
  let res = await request();
  if (res.status === 401) {
    const refreshRes = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
      {
        method: "POST",
        credentials: "include",
      },
    );
    if (!refreshRes.ok) {
      return {
        ok: false,
        status: refreshRes.status,
        data: { message: "Unauthorized" },
      };
    }
    res = await request();
  }
  const data = await res.json();
  return {
    ok: res.ok,
    status: res.status,
    data,
  };
};
