export const reportPost = async (
  postId: string,
  category: string,
  description: string,
) => {
  let res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/wallpaper/report`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({
      postId: postId,
      category: category,
      description: description,
    }),
  });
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
    res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/wallpaper/report`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        postId: postId,
        category: category,
        description: description,
      }),
    });
  }
  const data = await res.json();
  return {
    ok: res.ok,
    status: res.status,
    data,
  };
};
