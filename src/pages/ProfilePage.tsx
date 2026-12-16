import { useEffect, useRef, useState, type FormEvent } from "react";
import type { AppUser } from "../types";

interface ProfilePageProps {
  currentUser: AppUser;
  isSaving: boolean;
  onSaveProfile: (
    displayName: string,
    avatarFile: File | null,
    removeAvatar: boolean,
  ) => Promise<boolean>;
}

export function ProfilePage({ currentUser, isSaving, onSaveProfile }: ProfilePageProps) {
  const [displayName, setDisplayName] = useState(currentUser.name);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentUser.avatarUrl);
  const [fileError, setFileError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const hasChanges = displayName.trim() !== currentUser.name || avatarFile !== null || removeAvatar;

  useEffect(() => {
    if (!avatarFile) {
      setPreviewUrl(removeAvatar ? null : currentUser.avatarUrl);
      return;
    }
    const objectUrl = URL.createObjectURL(avatarFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [avatarFile, currentUser.avatarUrl, removeAvatar]);

  function handleFileChange(file: File | undefined) {
    setFileError("");
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFileError("Elige una imagen JPG, PNG o WebP.");
      if (fileInput.current) fileInput.current.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFileError("La imagen no puede superar los 5 MB.");
      if (fileInput.current) fileInput.current.value = "";
      return;
    }
    setAvatarFile(file);
    setRemoveAvatar(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hasChanges || isSaving) return;
    const saved = await onSaveProfile(displayName, avatarFile, removeAvatar);
    if (!saved) return;
    setDisplayName(displayName.trim());
    setAvatarFile(null);
    setRemoveAvatar(false);
    setFileError("");
    if (fileInput.current) fileInput.current.value = "";
  }

  return (
    <main id="main-content" className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10">
      <header>
        <p className="text-sm font-medium text-slate-500">Espacio de trabajo</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-univ-blue sm:text-4xl">
          Mi perfil
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Actualiza el nombre y la imagen asociados a tus casos y respuestas.
        </p>
      </header>

      <section className="mt-8 max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <form className="space-y-7" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-2xl font-semibold text-blue-900 ring-1 ring-blue-100">
              {previewUrl ? (
                <img src={previewUrl} alt="" className="size-full object-cover" />
              ) : (
                currentUser.initials
              )}
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-800">Foto de perfil</h2>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Opcional. Usa una imagen JPG, PNG o WebP de hasta 5 MB.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <label className="cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                  {avatarFile || currentUser.avatarUrl ? "Cambiar imagen" : "Subir imagen"}
                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(event) => handleFileChange(event.target.files?.[0])}
                  />
                </label>
                {(currentUser.avatarUrl || avatarFile) && !removeAvatar && (
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarFile(null);
                      setRemoveAvatar(currentUser.avatarUrl !== null);
                      if (fileInput.current) fileInput.current.value = "";
                    }}
                    className="rounded-lg px-3 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100"
                  >
                    Quitar imagen
                  </button>
                )}
              </div>
              {fileError && (
                <p className="mt-2 text-xs text-red-700" role="alert">
                  {fileError}
                </p>
              )}
            </div>
          </div>

          <label className="block text-sm font-medium text-slate-700">
            Nombre y apellido
            <input
              autoComplete="name"
              maxLength={80}
              minLength={2}
              required
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal outline-none transition focus:border-univ-blue"
              placeholder="Escribe tu nombre real"
            />
            <span className="mt-1.5 block text-xs font-normal text-slate-400">
              Este nombre se mostrará como autor de tus casos y respuestas.
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
            <p className="text-xs text-slate-400">Rol: {currentUser.roleLabel}</p>
            <button
              type="submit"
              disabled={!hasChanges || isSaving}
              className="rounded-lg bg-univ-blue px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
