export const downloadWallpaper = async (
  imageUrl: string,
  wallpaperId: string,
  photographer: string,
) => {
  try {
    const response = await fetch(imageUrl);

    if (!response.ok) {
      throw new Error("Download failed");
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `${photographer}-${wallpaperId}.jpg`;
    link.click();

    URL.revokeObjectURL(url);

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/wallpaper/save-download`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          wallpaperId: Number(wallpaperId),
          imageUrl,
          photographer,
        }),
      },
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Failed to save download");
    }

    return { ok: true, data };
  } catch (error) {
    console.log("DOWNLOAD ERROR ", error);

    return {
      ok: false,
      data: {
        message: error instanceof Error ? error.message : "Download failed",
      },
    };
  }
};
