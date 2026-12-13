"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";

interface TipTapEditorProps {
  value: string;
  onChange: (html: string) => void;
  onError?: (msg: string) => void;
}

export function TipTapEditor({ value, onChange, onError }: TipTapEditorProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const uploadAndInsert = async (file: File) => {
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "blogs");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = (await res.json()) as {
        ok?: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.url) {
        throw new Error(json.error || "Inline image upload failed.");
      }
      editor?.chain().focus().setImage({ src: json.url, alt: file.name }).run();
    } catch (err) {
      onError?.(
        err instanceof Error ? err.message : "Inline image upload failed."
      );
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Image.configure({
        HTMLAttributes: {
          class: "rounded-xl border border-light-outline-variant",
        },
      }),
      Link.configure({
        openOnClick: false,
      }),
      Placeholder.configure({
        placeholder:
          "Write your article here... Use headings, bullet lists, or drag & drop images directly into the content.",
      }),
    ],
    content: value,
    onUpdate: ({ editor: instance }) => {
      onChange(instance.getHTML());
    },
    editorProps: {
      attributes: {
        class: "blog-prose min-h-[340px] px-gutter-lg py-gutter-md",
      },
      handleDrop: (_view, event) => {
        const files = event.dataTransfer?.files;
        if (files && files.length > 0 && files[0].type.startsWith("image/")) {
          event.preventDefault();
          void uploadAndInsert(files[0]);
          return true;
        }
        return false;
      },
    },
  });

  if (!editor) {
    return (
      <div className="border border-light-outline-variant rounded-xl p-gutter-lg bg-light-surface-container-low font-body text-body-sm text-light-on-surface-variant">
        Loading rich text editor...
      </div>
    );
  }

  const setLink = () => {
    const previous = editor.getAttributes("link").href || "";
    const url = window.prompt("Enter link URL:", previous);
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  };

  const btnClass = (active: boolean) =>
    active
      ? "px-2.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md leading-none"
      : "px-2.5 py-1.5 rounded bg-light-surface text-light-on-surface border border-light-outline-variant hover:border-light-primary font-label text-label-md leading-none";

  return (
    <div className="border border-light-outline-variant rounded-xl overflow-hidden bg-light-surface">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void uploadAndInsert(f);
        }}
      />

      {/* Toolbar */}
      <div className="px-gutter-md py-2.5 bg-light-surface-container-low border-b border-light-outline-variant flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={btnClass(editor.isActive("heading", { level: 2 }))}
        >
          H2
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={btnClass(editor.isActive("heading", { level: 3 }))}
        >
          H3
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={btnClass(editor.isActive("bold"))}
        >
          B
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={btnClass(editor.isActive("italic"))}
        >
          <em>I</em>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={btnClass(editor.isActive("bulletList"))}
          title="Bullet list"
        >
          <span className="material-symbols-outlined text-[16px]">
            format_list_bulleted
          </span>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={btnClass(editor.isActive("orderedList"))}
          title="Numbered list"
        >
          <span className="material-symbols-outlined text-[16px]">
            format_list_numbered
          </span>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={btnClass(editor.isActive("blockquote"))}
          title="Blockquote"
        >
          <span className="material-symbols-outlined text-[16px]">
            format_quote
          </span>
        </button>
        <button
          type="button"
          onClick={setLink}
          className={btnClass(editor.isActive("link"))}
          title="Insert link"
        >
          <span className="material-symbols-outlined text-[16px]">link</span>
        </button>
        <button
          type="button"
          disabled={uploadingImage}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-light-surface text-light-primary border border-light-primary hover:bg-light-primary-container font-label text-label-md leading-none"
          title="Upload inline image (WebP)"
        >
          <span className="material-symbols-outlined text-[16px]">
            add_photo_alternate
          </span>
          <span>{uploadingImage ? "Uploading..." : "Image"}</span>
        </button>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            className="px-2 py-1.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface disabled:opacity-30"
            title="Undo"
          >
            <span className="material-symbols-outlined text-[16px]">undo</span>
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            className="px-2 py-1.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface disabled:opacity-30"
            title="Redo"
          >
            <span className="material-symbols-outlined text-[16px]">redo</span>
          </button>
        </div>
      </div>

      {/* Rich Content Surface */}
      <EditorContent editor={editor} />
    </div>
  );
}
