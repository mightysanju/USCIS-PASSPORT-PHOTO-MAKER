import React, { useRef, useState } from 'react';
import { Camera, Check, Upload, VideoOff } from 'lucide-react';
import { CameraController } from '../hooks/useCamera';
import { useLanguage } from '../i18n/LanguageContext';

interface CameraCaptureProps {
  camera: CameraController;
  onUploadFile: (file: File) => void;
  onTryDemo: () => void;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({
  camera,
  onUploadFile,
  onTryDemo,
}) => {
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUploadFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onUploadFile(file);
    }
  };

  return (
    <div className="space-y-4">
      {camera.cameraActive ? (
        <div className="rounded-xl border border-[#4cc38a]/25 bg-[#141415] p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-[#ededed]">{t.capture.activeTitle}</div>
              <div className="text-xs text-[#a1a1a6]">{t.capture.activeSubtitle}</div>
            </div>
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#4cc38a]" />
          </div>

          {camera.cameras.length > 0 && (
            <div className="space-y-1 text-left">
              <label
                htmlFor="capture-camera-select-active"
                className="block text-[11px] font-medium text-[#a1a1a6]"
              >
                {t.capture.selectCamera}
              </label>
              <select
                id="capture-camera-select-active"
                aria-label={t.capture.selectCamera}
                value={camera.selectedDeviceId}
                onChange={(e) => void camera.selectCamera(e.target.value)}
                className="graphite-select h-10 w-full rounded-lg border border-[#ededed]/12 bg-[#19191b] px-3 text-xs text-[#ededed] focus:border-[#ededed]/30 focus:outline-none"
              >
                {camera.selectedDeviceId === '' && (
                  <option value="">{t.capture.defaultCamera}</option>
                )}
                {camera.cameras.map((cam) => (
                  <option key={cam.deviceId} value={cam.deviceId}>
                    {cam.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={camera.handleShutterClick}
              disabled={camera.countdown !== null}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#ededed] px-4 text-sm font-medium text-[#0f0f10] hover:bg-white transition-colors duration-150 ease-unslop"
            >
              <Camera className="h-4 w-4" strokeWidth={1.5} />
              <span>
                {camera.countdown !== null
                  ? `${t.canvas.capturingIn} ${camera.countdown}`
                  : t.canvas.capturePhoto}
              </span>
            </button>

            <button
              type="button"
              onClick={camera.stopCamera}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#e5484d]/35 bg-[#232325] px-4 text-xs font-medium text-[#e5484d] hover:bg-[#2c2c2f] transition-colors duration-150 ease-unslop"
            >
              <VideoOff className="h-4 w-4" strokeWidth={1.5} />
              <span>{t.canvas.stop}</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`rounded-xl border border-dashed p-5 text-center transition-colors duration-150 ease-unslop ${
            dragOver ? 'border-[#3b82f6] bg-[#232325]' : 'border-[#ededed]/15 bg-[#141415]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic"
            onChange={handleFileChange}
            className="hidden"
          />

          <p className="text-sm font-medium text-[#ededed]">{t.capture.idleTitle}</p>
          <p className="mt-1 text-xs text-[#a1a1a6]">{t.capture.idleSubtitle}</p>

          {camera.cameraError && (
            <div className="mt-3 rounded-lg border border-[#e5484d]/35 bg-[#e5484d]/10 px-3 py-2 text-xs text-[#ededed]">
              {camera.cameraError}
            </div>
          )}

          <div className="mt-4 flex flex-col gap-2">
            {camera.cameras.length > 0 && (
              <div className="space-y-1 text-left">
                <label
                  htmlFor="capture-camera-select-idle"
                  className="block text-[11px] font-medium text-[#a1a1a6]"
                >
                  {t.capture.selectCamera}
                </label>
                <select
                  id="capture-camera-select-idle"
                  aria-label={t.capture.selectCamera}
                  value={camera.selectedDeviceId}
                  onChange={(e) => void camera.selectCamera(e.target.value)}
                  className="graphite-select h-10 w-full rounded-lg border border-[#ededed]/12 bg-[#19191b] px-3 text-xs text-[#ededed] focus:border-[#ededed]/30 focus:outline-none"
                >
                  {camera.selectedDeviceId === '' && (
                    <option value="">{t.capture.defaultCamera}</option>
                  )}
                  {camera.cameras.map((cam) => (
                    <option key={cam.deviceId} value={cam.deviceId}>
                      {cam.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={() => camera.startCamera()}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#ededed] px-4 text-sm font-medium text-[#0f0f10] hover:bg-white active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop"
            >
              <Camera className="h-4 w-4" strokeWidth={1.5} />
              <span>{t.capture.openLiveCamera}</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#ededed]/10 bg-[#232325] px-3 text-xs font-medium text-[#ededed] hover:bg-[#2c2c2f] transition-colors duration-150 ease-unslop"
              >
                <Upload className="h-4 w-4 text-[#a1a1a6]" strokeWidth={1.5} />
                <span>{t.capture.uploadImage}</span>
              </button>

              <button
                type="button"
                onClick={onTryDemo}
                className="inline-flex h-11 items-center justify-center rounded-lg border border-[#ededed]/10 bg-[#232325] px-3 text-xs font-medium text-[#ededed] hover:bg-[#2c2c2f] transition-colors duration-150 ease-unslop"
              >
                {t.capture.useDemo}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick USCIS Posing Guide */}
      <div className="rounded-xl border border-[#ededed]/8 bg-[#141415] p-3.5 space-y-2 text-xs text-[#a1a1a6]">
        <div className="font-medium text-[#ededed]">{t.capture.beforeYouCapture}</div>
        {t.capture.tips.map((tip) => (
          <div key={tip} className="flex items-start gap-2">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4cc38a]" strokeWidth={1.5} />
            <span>{tip}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
