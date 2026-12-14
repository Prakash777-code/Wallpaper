export const handleUserLogin = async (email: string, password: string) => {
  console.log("REACHED LOGIN FUNCTION");
  try {
    const loginRes = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      },
    );
    const data = await loginRes.json();
    return {
      status: loginRes.status,
      ok: loginRes.ok,
      data,
    };
  } catch (e) {
    console.log(e);
    throw e;
  }
};
