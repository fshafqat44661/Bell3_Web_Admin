import { apiFetch, apiFetchForm } from "@/configs/api";

function unwrapList(res) {
  // Laravel paginator: { data: { current_page, data: [...] } }
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.newsfeeds)) return res.newsfeeds;
  if (Array.isArray(res)) return res;
  return [];
}

function unwrapOne(res) {
  // Prefer a single feed object; skip paginator shells
  if (res?.data && !Array.isArray(res.data) && res.data.id != null) {
    return res.data;
  }
  if (res?.data?.data && !Array.isArray(res.data.data) && res.data.data.id != null) {
    return res.data.data;
  }
  if (res?.newsfeed) return res.newsfeed;
  if (res?.id != null) return res;
  return null;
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
  // Same admin prefix as create/update — public newsfeeds/{id} has no DELETE route
  return apiFetch(`admin/newsfeeds/${id}`, {
    method: "DELETE",
  });
}
