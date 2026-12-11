import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { profileApi } from "@/api/profile";
import { useAuth } from "@/store/AuthContext";
import { applyServerErrors } from "@/utils/apiErrors";
import Avatar from "@/components/common/Avatar";
import ImageCropperDialog from "@/components/common/ImageCropperDialog";
import Button from "@/components/ui/Button";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 10; // the pop-up shrinks the photo to 512 x 512 before it is uploaded

/** Shows the photo (or the first letter of the name). Choosing a file opens the adjust pop-up. */
export default function AvatarUploader() {
  const { user, updateUser } = useAuth();
  const input = useRef(null);
  const [file, setFile] = useState(null); // photo being adjusted; the pop-up is open while this is set
  const [dialogError, setDialogError] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });

  const messageFrom = (err, fallback) => {
    let text = fallback;
    applyServerErrors(err, (_field, e) => {
      text = e.message;
    });
    return text;
  };

  const close = () => {
    setFile(null);
    setDialogError("");
    if (input.current) input.current.value = ""; // lets the same file be chosen again
  };

  const upload = useMutation({
    mutationFn: profileApi.uploadAvatar,
    onSuccess: (data) => {
      updateUser(data.user);
      close();
      setMessage({ type: "ok", text: "Your photo was updated." });
    },
    onError: (err) =>
      setDialogError(
        messageFrom(err, "Could not save the photo. Please try again."),
      ),
  });

  const remove = useMutation({
    mutationFn: profileApi.deleteAvatar,
    onSuccess: (data) => {
      updateUser(data.user);
      setMessage({ type: "ok", text: "Your photo was removed." });
    },
    onError: (err) =>
      setMessage({
        type: "error",
        text: messageFrom(err, "Could not remove the photo."),
      }),
  });

  const choose = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!TYPES.includes(f.type)) {
      e.target.value = "";
      return setMessage({
        type: "error",
        text: "Choose a JPG, PNG or WebP image.",
      });
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      e.target.value = "";
      return setMessage({
        type: "error",
        text: `The photo must be smaller than ${MAX_MB} MB.`,
      });
    }
    setMessage({ type: "", text: "" });
    setDialogError("");
    setFile(f);
  };

  return (
    <div className="flex flex-wrap items-center gap-6">
      <Avatar
        src={user?.avatar_url}
        name={user?.name}
        size={104}
        className="border border-line"
      />

      <div className="flex min-w-0 flex-col gap-3">
        <input
          ref={input}
          id="avatar-input"
          type="file"
          accept={TYPES.join(",")}
          onChange={choose}
          className="sr-only"
        />

        <div className="flex flex-wrap gap-2">
          <label
            htmlFor="avatar-input"
            className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-line bg-surface px-5 font-bold focus-within:outline-2 hover:text-link"
          >
            {user?.avatar_url ? "Change photo" : "Upload photo"}
          </label>
          {user?.avatar_url && (
            <Button
              size="md"
              variant="outline"
              disabled={remove.isPending}
              onClick={() => remove.mutate()}
            >
              {remove.isPending ? "Removing..." : "Remove"}
            </Button>
          )}
        </div>

        <p className="text-sm text-muted">
          JPG, PNG or WebP. You can move and zoom the photo before saving.
        </p>
        <p
          role="status"
          aria-live="polite"
          className={
            message.type === "error"
              ? "text-[13px] font-semibold text-link"
              : "text-[13px] font-semibold"
          }
        >
          {message.text}
        </p>
      </div>

      <ImageCropperDialog
        file={file}
        saving={upload.isPending}
        error={dialogError}
        onCancel={close}
        onSave={(cropped) => upload.mutate(cropped)}
      />
    </div>
  );
}
