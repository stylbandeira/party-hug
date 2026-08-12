"use client";

import { Button } from "@/components/ui";
import { useEffect, useRef, useState } from "react";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/svg+xml"];

type EventImagePickerProps = {
  label: string;
  description: string;
  aspect: number;
  outputWidth: number;
  onChange: (file: File | undefined) => void;
  disabled?: boolean;
};

export function EventImagePicker({ label, description, aspect, outputWidth, onChange, disabled = false }: EventImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<string>();
  const [preview, setPreview] = useState<string>();
  const [filename, setFilename] = useState("event-image");
  const [zoom, setZoom] = useState(1);
  const [error, setError] = useState<string>();

  useEffect(() => () => {
    if (source) URL.revokeObjectURL(source);
    if (preview) URL.revokeObjectURL(preview);
  }, [source, preview]);

  const selectImage = (file?: File) => {
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_SIZE) {
      setError("Escolha uma imagem PNG, JPEG ou SVG de até 10 MB.");
      return;
    }
    setError(undefined);
    setFilename(file.name.replace(/\.[^.]+$/, ""));
    setZoom(1);
    setSource(URL.createObjectURL(file));
  };

  const applyCrop = async () => {
    if (!source) return;
    const image = new Image();
    image.src = source;
    await image.decode();

    const sourceAspect = image.naturalWidth / image.naturalHeight;
    let cropWidth = image.naturalWidth;
    let cropHeight = image.naturalHeight;
    if (sourceAspect > aspect) cropWidth = cropHeight * aspect;
    else cropHeight = cropWidth / aspect;
    cropWidth /= zoom;
    cropHeight /= zoom;

    const canvas = document.createElement("canvas");
    canvas.width = outputWidth;
    canvas.height = Math.round(outputWidth / aspect);
    canvas.getContext("2d")?.drawImage(
      image,
      (image.naturalWidth - cropWidth) / 2,
      (image.naturalHeight - cropHeight) / 2,
      cropWidth,
      cropHeight,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
    if (!blob) {
      setError("Não foi possível recortar esta imagem.");
      return;
    }
    const croppedFile = new File([blob], `${filename}.jpg`, { type: "image/jpeg" });
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(croppedFile));
    onChange(croppedFile);
    setSource(undefined);
    if (inputRef.current) inputRef.current.value = "";
  };

  const removeImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(undefined);
    onChange(undefined);
  };

  return (
    <div className="event-image-picker">
      <div className="event-image-picker__heading"><strong>{label}</strong><span>{description}</span></div>
      <button className="event-image-picker__preview" data-empty={!preview} style={preview ? { backgroundImage: `url(${JSON.stringify(preview)})`, aspectRatio: String(aspect) } : { aspectRatio: String(aspect) }} type="button" disabled={disabled} onClick={() => inputRef.current?.click()}>
        {!preview && <><span aria-hidden="true">＋</span><strong>Selecionar imagem</strong></>}
      </button>
      <input ref={inputRef} className="event-image-picker__input" type="file" accept="image/png,image/jpeg,image/svg+xml,.svg" disabled={disabled} onChange={(event) => selectImage(event.target.files?.[0])} />
      <div className="event-image-picker__actions">
        <Button type="button" variant="secondary" size="sm" disabled={disabled} onClick={() => inputRef.current?.click()}>{preview ? "Trocar imagem" : "Escolher imagem"}</Button>
        {preview && <Button type="button" variant="ghost" size="sm" disabled={disabled} onClick={removeImage}>Remover</Button>}
      </div>
      {error && <span className="ui-field__error" role="alert">{error}</span>}

      {source && <div className="image-crop-modal" role="dialog" aria-modal="true" aria-labelledby="image-crop-title">
        <div className="image-crop-modal__panel">
          <div className="image-crop-modal__header"><div><h2 id="image-crop-title">Recortar imagem</h2><p>Ajuste o zoom. O recorte será centralizado na área destacada.</p></div><button type="button" aria-label="Fechar recorte" onClick={() => setSource(undefined)}>×</button></div>
          <div className="image-crop-modal__stage" style={{ aspectRatio: String(aspect) }}>
            {/* A URL local precisa preservar as dimensões naturais usadas pelo canvas de recorte. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={source} alt="Prévia para recorte" style={{ transform: `scale(${zoom})` }} />
          </div>
          <label className="image-crop-modal__zoom">Zoom<input type="range" min="1" max="3" step="0.05" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} /></label>
          <div className="image-crop-modal__actions"><Button type="button" variant="ghost" onClick={() => setSource(undefined)}>Cancelar</Button><Button type="button" onClick={() => void applyCrop()}>Aplicar recorte</Button></div>
        </div>
      </div>}
    </div>
  );
}
