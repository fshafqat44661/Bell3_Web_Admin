import { apiFetch, apiFetchForm } from "@/configs/api";

function unwrapList(res) {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.newsfeeds)) return res.newsfeeds;
  if (Array.isArray(res)) return res;
  return [];
}

function unwrapOne(res) {
  if (res?.data && !Array.isArray(res.data)) return res.data;
  if (res?.newsfeed) return res.newsfeed;
  return res || null;
}

export async function getNewsfeeds() {
  const res = await apiFetch("newsfeeds");
  return unwrapList(res);
}

export async function getNewsfeedById(id) {
  try {
    const res = await apiFetch(`newsfeeds/${id}`);
    const item = unwrapOne(res);
    if (item && item.id != null) return item;
  } catch {
    // Fallback to list lookup if single-item GET endpoint is unavailable
  }
  const list = await getNewsfeeds();
  return list.find((item) => String(item.id) === String(id)) || null;
}

export async function createNewsfeed(formData) {
  const res = await apiFetchForm("admin/newsfeeds", formData);
  return unwrapOne(res);
}

export async function updateNewsfeed(id, formData) {
  const res = await apiFetchForm(`admin/newsfeeds/${id}`, formData);
  return unwrapOne(res);
}

export async function deleteNewsfeed(id) {
  return apiFetch(`admin/newsfeeds/${id}`, {
    method: "DELETE",
  });
}
