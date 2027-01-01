"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { getImageUpload } from "../actions";
import { checkImageFile, IMAGE_TYPES } from "../schema";

type Props = {
  defaultId: string | null;
  defaultUrl: string | null;
  error?: string;
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
};

export function ImageField({ defaultId, defaultUrl, error, busy, onBusyChange }: Props) {
  const [image, setImage] = useState({ id: defaultId ?? "", url: defaultUrl });
  const [message, setMessage] = useState<string | null>(null);

  async function upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    const problem = checkImageFile(file);
    setMessage(problem);
    if (problem) {
      input.value = "";
      return;
    }

    onBusyChange(true);
    try {
      const { url, fields } = await getImageUpload();
      const body = new FormData();
      for (const [key, value] of Object.entries(fields)) body.set(key, value);
      body.set("file", file);
      const response = await fetch(url, { method: "POST", body });
      if (!response.ok) throw new Error(`Upload failed with status ${response.status}`);
      const result = await response.json();
      setImage({ id: result.public_id, url: result.secure_url });
    } catch (uploadError) {
      console.error(uploadError);
      setMessage("Upload failed. Please try again.");
    } finally {
      input.value = "";
      onBusyChange(false);
    }
  }

  const shown = message ?? error;
  return (
    <div>
      <label htmlFor="photo" className="mb-1 block text-sm font-medium">
        Photo (optional, JPG, PNG or WebP, up to 5 MB)
      </label>
      {/* Only the Cloudinary ID is sent with the form, never the file. */}
      <input type="hidden" name="image" value={image.id} />
      {image.url && (
        <div className="relative mb-2 aspect-[4/3] w-48 overflow-hidden rounded-lg border border-neutral-300 bg-white">
          <Image src={image.url} alt="Selected product photo" fill sizes="192px" className="object-contain" />
        </div>
      )}
      <input
        id="photo"
        type="file"
        accept={IMAGE_TYPES.join(",")}
        disabled={busy}
        onChange={(event) => upload(event.currentTarget)}
        aria-describedby={shown ? "photo-error" : undefined}
        className="block w-full text-sm file:mr-3 file:min-h-11 file:rounded-lg file:border file:border-neutral-400 file:bg-white file:px-4"
      />
      <p role="status" className="mt-1 text-sm text-neutral-700">
        {busy ? "Uploading..." : ""}
      </p>
      {shown && (
        <p id="photo-error" className="mt-1 text-sm text-red-700">
          {shown}
        </p>
      )}
      {image.id && !busy && (
        <Button type="button" variant="outline" className="mt-1" onClick={() => setImage({ id: "", url: null })}>
          Remove photo
        </Button>
      )}
    </div>
  );
}
