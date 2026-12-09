"use client";
import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { Icon } from "@iconify/react";
import { toast } from "react-toastify";
import { getNewsfeedById, updateNewsfeed } from "@/services/newsfeedService";

const EditNewsfeedPage = () => {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;

  const [feedTitle, setFeedTitle] = useState("");
  const [feedDetail, setFeedDetail] = useState("");
  const [feedVideo, setFeedVideo] = useState("");
  const [feedImage, setFeedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    const loadFeed = async () => {
      try {
        setLoading(true);
        const feed = await getNewsfeedById(id);
        if (!feed) {
          toast.error("Newsfeed not found");
          router.push("/newsfeeds");
          return;
        }
        setFeedTitle(feed.feed_title || "");
        setFeedDetail(feed.feed_detail || "");
        setFeedVideo(feed.feed_video || "");
        setImagePreview(feed.feed_image || "");
      } catch (error) {
        console.error("Failed to load newsfeed:", error);
        toast.error("Failed to load newsfeed");
      } finally {
        setLoading(false);
      }
    };
    loadFeed();
  }, [id, router]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedImage(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(typeof reader.result === "string" ? reader.result : "");
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!feedTitle.trim()) {
      toast.error("Feed title is required");
      return;
    }
    if (!feedDetail.trim()) {
      toast.error("Feed detail is required");
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append("feed_title", feedTitle.trim());
      formData.append("feed_detail", feedDetail.trim());
      if (feedVideo.trim()) {
        formData.append("feed_video", feedVideo.trim());
      }
      if (feedImage) {
        formData.append("feed_image", feedImage);
      }

      await updateNewsfeed(id, formData);
      toast.success("Newsfeed updated successfully");
      router.push("/newsfeeds");
    } catch (error) {
      console.error("Failed to update newsfeed:", error);
      toast.error(error?.data?.message || "Failed to update newsfeed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/newsfeeds")}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Back to Newsfeed"
          >
            <Icon icon="heroicons-outline:arrow-left" className="w-5 h-5" />
          </button>
          <div>
            <h4 className="text-xl font-semibold text-slate-900 dark:text-white">
              Update Newsfeed
            </h4>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Edit newsfeed #{id}
            </p>
          </div>
        </div>
      </div>

      <Card>
        {loading ? (
          <div className="py-8 text-center text-slate-500">
            Loading newsfeed details...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 max-w-2xl">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Feed Title <span className="text-danger-500">*</span>
              </label>
              <input
                type="text"
                value={feedTitle}
                onChange={(e) => setFeedTitle(e.target.value)}
                placeholder="Enter feed title"
                className="form-control py-2 w-full"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Feed Detail <span className="text-danger-500">*</span>
              </label>
              <textarea
                rows={5}
                value={feedDetail}
                onChange={(e) => setFeedDetail(e.target.value)}
                placeholder="Enter feed detail"
                className="form-control py-2 w-full"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Feed Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="form-control py-2 w-full"
              />
              {imagePreview && (
                <div className="mt-3">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="h-36 w-auto rounded-md object-cover border border-slate-200 dark:border-slate-700"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Feed Video (Optional)
              </label>
              <input
                type="text"
                value={feedVideo}
                onChange={(e) => setFeedVideo(e.target.value)}
                placeholder="Enter video URL or path"
                className="form-control py-2 w-full"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button
                type="submit"
                text={submitting ? "Updating..." : "Update Newsfeed"}
                className="btn-primary"
                disabled={submitting}
              />
              <Button
                type="button"
                text="Cancel"
                className="btn-outline-dark"
                disabled={submitting}
                onClick={() => router.push("/newsfeeds")}
              />
            </div>
          </form>
        )}
      </Card>
    </div>
  );
};

export default EditNewsfeedPage;
