"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { Icon } from "@iconify/react";
import { toast } from "react-toastify";
import { getNewsfeeds, deleteNewsfeed } from "@/services/newsfeedService";

const NewsfeedsPage = () => {
  const router = useRouter();
  const [newsfeeds, setNewsfeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedFeed, setSelectedFeed] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchNewsfeeds = async () => {
    try {
      setLoading(true);
      const data = await getNewsfeeds();
      setNewsfeeds(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch newsfeeds:", error);
      toast.error("Failed to load newsfeeds");
      setNewsfeeds([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNewsfeeds();
  }, []);

  const handleDeleteClick = (feed) => {
    setSelectedFeed(feed);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedFeed) return;
    try {
      setDeleting(true);
      await deleteNewsfeed(selectedFeed.id);
      toast.success("Newsfeed deleted successfully");
      setDeleteModalOpen(false);
      setSelectedFeed(null);
      await fetchNewsfeeds();
    } catch (error) {
      console.error("Failed to delete newsfeed:", error);
      toast.error(error?.data?.message || "Failed to delete newsfeed");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-xl font-semibold text-slate-900 dark:text-white">
            Newsfeed
          </h4>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage newsfeed posts, images, and videos
          </p>
        </div>
        <Button
          text="Add Newsfeed"
          icon="heroicons-outline:plus"
          className="btn-primary"
          onClick={() => router.push("/newsfeeds/add")}
        />
      </div>

      <Card noborder>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 table-fixed dark:divide-slate-700">
            <thead className="bg-slate-200 dark:bg-slate-700">
              <tr>
                <th className="table-th text-left">ID</th>
                <th className="table-th text-left">Image</th>
                <th className="table-th text-left">Title</th>
                <th className="table-th text-left">Detail</th>
                <th className="table-th text-left">Video</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100 dark:bg-slate-800 dark:divide-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={6} className="table-td text-center py-8 text-slate-500">
                    Loading newsfeeds...
                  </td>
                </tr>
              ) : newsfeeds.length === 0 ? (
                <tr>
                  <td colSpan={6} className="table-td text-center py-8 text-slate-500">
                    No newsfeeds found. Click &quot;Add Newsfeed&quot; to create one.
                  </td>
                </tr>
              ) : (
                newsfeeds.map((feed) => (
                  <tr
                    key={feed.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                  >
                    <td className="table-td text-sm text-slate-600 dark:text-slate-300">
                      #{feed.id}
                    </td>
                    <td className="table-td">
                      {feed.feed_image ? (
                        <img
                          src={feed.feed_image}
                          alt={feed.feed_title || "Newsfeed"}
                          className="h-12 w-16 rounded object-cover border border-slate-200 dark:border-slate-600"
                        />
                      ) : (
                        <span className="text-xs text-slate-400">No image</span>
                      )}
                    </td>
                    <td className="table-td font-medium text-slate-900 dark:text-white max-w-[220px] truncate">
                      {feed.feed_title || "—"}
                    </td>
                    <td className="table-td text-sm text-slate-600 dark:text-slate-300 max-w-[300px] truncate">
                      {feed.feed_detail || "—"}
                    </td>
                    <td className="table-td text-sm">
                      {feed.feed_video ? (
                        <a
                          href={feed.feed_video}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary-500 hover:underline inline-flex items-center gap-1"
                        >
                          <Icon icon="heroicons-outline:video-camera" className="w-4 h-4" />
                          <span>View</span>
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="table-td text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => router.push(`/newsfeeds/edit/${feed.id}`)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-slate-200 transition-colors"
                          title="Update"
                        >
                          <Icon icon="heroicons-outline:pencil-square" className="w-4 h-4" />
                          <span>Update</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(feed)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded bg-danger-500/10 hover:bg-danger-500/20 text-danger-500 transition-colors"
                          title="Delete"
                        >
                          <Icon icon="heroicons-outline:trash" className="w-4 h-4" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        title="Confirm Delete"
        activeModal={deleteModalOpen}
        onClose={() => {
          if (!deleting) {
            setDeleteModalOpen(false);
            setSelectedFeed(null);
          }
        }}
        centered
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-slate-900 dark:text-white">
              {selectedFeed?.feed_title || "this newsfeed"}
            </span>
            ? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              text="Cancel"
              className="btn-outline-dark"
              disabled={deleting}
              onClick={() => {
                setDeleteModalOpen(false);
                setSelectedFeed(null);
              }}
            />
            <Button
              text={deleting ? "Deleting..." : "Delete"}
              className="btn-danger"
              disabled={deleting}
              onClick={handleDeleteConfirm}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default NewsfeedsPage;
