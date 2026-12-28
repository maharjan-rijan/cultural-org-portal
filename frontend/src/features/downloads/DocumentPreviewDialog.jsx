import { useEffect, useState } from "react";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import { api } from "@/api/axios";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";

/**
 * Look at a PDF before downloading it. The file is fetched by the app and shown from memory (a blob), so it
 * does not matter how the server sends it (download or inline) or which address it comes from.
 */
export default function DocumentPreviewDialog({ doc, onClose }) {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!doc) return undefined;
    let objectUrl;
    let cancelled = false;
    setUrl(null);
    setFailed(false);
    api
      .get(`/downloads/${doc.id}/file`, {
        params: { inline: 1 },
        responseType: "blob",
      })
      .then((r) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(
          new Blob([r.data], { type: "application/pdf" }),
        );
        setUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [doc]);

  if (!doc) return null;

  return (
    <Dialog open onClose={onClose} className="relative z-50">
      <DialogBackdrop className="fixed inset-0 bg-black/60" />
      <div className="fixed inset-0 grid place-items-center p-3 sm:p-6">
        <DialogPanel className="flex h-[90vh] w-full max-w-[960px] flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-xl sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <DialogTitle className="font-head text-xl font-bold">
              {doc.title}
            </DialogTitle>
            <div className="flex gap-2">
              <a
                href={doc.href}
                download
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 font-bold text-on-primary"
              >
                <Icon name="download" size={18} strokeWidth={2} /> Download
              </a>
              <Button size="md" variant="outline" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-hidden rounded-xl border border-line bg-soft">
            {failed ? (
              <p role="alert" className="p-6 font-semibold text-link">
                The preview could not be loaded. Please use Download.
              </p>
            ) : !url ? (
              <p role="status" className="p-6 text-muted">
                Loading preview...
              </p>
            ) : (
              <iframe
                src={url}
                title={`Preview of ${doc.title}`}
                className="h-full w-full bg-white"
              />
            )}
          </div>
          {url && (
            <p className="text-sm text-muted">
              Preview not showing?{" "}
              <a
                className="font-semibold text-link underline"
                href={url}
                target="_blank"
                rel="noreferrer"
              >
                Open it in a new tab
              </a>
              .
            </p>
          )}
        </DialogPanel>
      </div>
    </Dialog>
  );
}
