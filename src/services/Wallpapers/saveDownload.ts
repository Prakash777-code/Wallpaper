export const saveDownload = async (
  wallpaperId: number,
  imageUrl: string,
  photographer: string,
) => {
  let res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/wallpaper/save-download`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        wallpaperId: wallpaperId,
        imageUrl: imageUrl,
        photographer: photographer,
      }),
    },
  );
  if (res.status === 401) {
    const postRes = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
      {
        method: "POST",
        credentials: "include",
      },
    );
    if (postRes.status === 401) {
      return {
        ok: false,
        status: postRes.status,
        data: {
          message: "Unauthorized",
        },
      };
    }
    if (!postRes.ok) {
      const data = await postRes.json();
      return {
        ok: false,
        status: postRes.status,
        data,
      };
    }
    res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/wallpaper/save-download`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          wallpaperId: wallpaperId,
          imageUrl: imageUrl,
          photographer: photographer,
        }),
      },
    );
  }
  const data = await res.json();
  return {
    ok: res.ok,
    status: res.status,
    data,
  };
};
