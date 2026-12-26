import { API_URL } from "../config";

/** Saves only the fields passed in and returns the updated user. */
export const saveProfile = async (details, photo) => {
  const body = new FormData();
  body.append("userDetails", JSON.stringify(details));
  if (photo) body.append("image", photo);

  const response = await fetch(`${API_URL}/api/user/editprofile`, { method: "POST", body, credentials: "include" });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "The server did not accept the changes.");
  return data.updatedData;
};
