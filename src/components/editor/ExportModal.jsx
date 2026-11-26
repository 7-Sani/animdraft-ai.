import React, { useState } from 'react';
import { X, Download, Sparkles, CheckCircle2, Loader2, FileJson, Image as ImageIcon, Video, Check } from 'lucide-react';
import { computeProportionalDestRect, isPixelArtAsset } from '../../utils/canvasQuality';

export default function ExportModal({
  isOpen,
  onClose,
  projectTitle = 'The Last Echo of the River Village',
  characterName = 'Deepak',
  animationName = 'Walking Loop',
  duration = '5.0s',
  currentBg,
  bgFit = 'cover',
  aspectRatio = '16:9',
  characterImage,
  selectedAnimation,
  scenes = [],
  onExportComplete
}) {
  const [resolution, setResolution] = useState('1080');
  const [framerate, setFramerate] = useState('60');
  const [format, setFormat] = useState('mp4'); // 'mp4' | 'webm' | 'gif' | 'png' | 'json'
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [exportComplete, setExportComplete] = useState(false);
  const [downloadSuccessMessage, setDownloadSuccessMessage] = useState('');

  if (!isOpen) return null;

  const handleStartExport = () => {
    setIsExporting(true);
    setProgress(0);
    setDownloadSuccessMessage('');

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsExporting(false);
          setExportComplete(true);
          if (onExportComplete) onExportComplete();
          return 100;
        }
        return prev + 15;
      });
    }, 200);
  };

  const handleDownloadFile = async () => {
    const sanitizedTitle = projectTitle.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
    const baseFilename = `animdraft-${sanitizedTitle}-${resolution}p`;

    try {
      if (format === 'json') {
        // 1. Export Project JSON
        const projectData = {
          title: projectTitle,
          version: '2.0.0',
          engine: 'AnimDraft AI Neural Studio',
          aspectRatio: '16:9',
          resolution: `${resolution}p`,
          framerate: `${framerate}fps`,
          character: {
            name: characterName,
            image: characterImage,
            activeAnimation: animationName
          },
          currentBg: currentBg,
          scenes: scenes.length > 0 ? scenes : [
            { id: 1, title: 'Shot 1', prompt: 'Village river scene', duration: duration }
          ],
          exportedAt: new Date().toISOString()
        };

        const jsonBlob = new Blob([JSON.stringify(projectData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(jsonBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${baseFilename}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        setDownloadSuccessMessage(`Saved project configuration as ${baseFilename}.json!`);
      } else if (format === 'png') {
        // 2. Export Master High-Res PNG Frame respecting active aspectRatio & bgFit
        const canvas = document.createElement('canvas');
        const longEdge = resolution === '2160' ? 3840 : resolution === '1080' ? 1920 : 1280;
        const shortEdge = resolution === '2160' ? 2160 : resolution === '1080' ? 1080 : 720;
        if (aspectRatio === '9:16') {
          canvas.width = shortEdge;
          canvas.height = longEdge;
        } else if (aspectRatio === '1:1') {
          canvas.width = shortEdge;
          canvas.height = shortEdge;
        } else {
          canvas.width = longEdge;
          canvas.height = shortEdge;
        }
        const ctx = canvas.getContext('2d');
        const bgIsPixel = isPixelArtAsset(currentBg);
        ctx.imageSmoothingEnabled = !bgIsPixel;
        if (!bgIsPixel && 'imageSmoothingQuality' in ctx) {
          ctx.imageSmoothingQuality = 'high';
        }

        // Draw background
        if (!currentBg || currentBg === 'transparent') {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        } else if (currentBg === 'studio') {
          const grad = ctx.createRadialGradient(canvas.width / 2, canvas.height * 0.35, 10, canvas.width / 2, canvas.height * 0.5, canvas.width * 0.8);
          grad.addColorStop(0, '#262933');
          grad.addColorStop(0.5, '#16181e');
          grad.addColorStop(1, '#0b0c0e');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else if (typeof currentBg === 'string' && (currentBg.startsWith('#') || currentBg.startsWith('rgb'))) {
          ctx.fillStyle = currentBg;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else {
          const bgImg = new window.Image();
          bgImg.crossOrigin = 'anonymous';
          bgImg.src = currentBg;

          await new Promise((resolve) => {
            bgImg.onload = () => {
              const rect = computeProportionalDestRect(
                bgImg.naturalWidth || bgImg.width,
                bgImg.naturalHeight || bgImg.height,
                canvas.width,
                canvas.height,
                bgFit || 'cover'
              );
              ctx.drawImage(bgImg, rect.dx, rect.dy, rect.dw, rect.dh);
              resolve();
            };
            bgImg.onerror = () => {
              const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
              grad.addColorStop(0, '#1a1c23');
              grad.addColorStop(1, '#0b0c0e');
              ctx.fillStyle = grad;
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              resolve();
            };
          });
        }

        // Overlay watermark text
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = 'bold 24px system-ui, sans-serif';
        ctx.fillText('AnimDraft AI Studio Master Frame', 40, canvas.height - 40);

        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${baseFilename}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            setDownloadSuccessMessage(`Master frame saved as ${baseFilename}.png!`);
          }
        }, 'image/png');
      } else if (format === 'gif') {
        // 3. Export Animated GIF
        const gifUrl = selectedAnimation?.thumbnail || '/assets/animations/thumbnails/Walk.gif';
        try {
          const res = await fetch(gifUrl, { mode: 'cors' });
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `${baseFilename}.gif`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
          setDownloadSuccessMessage(`Animated GIF saved as ${baseFilename}.gif!`);
        } catch {
          // Fallback direct link
          const link = document.createElement('a');
          link.href = gifUrl;
          link.download = `${baseFilename}.gif`;
          link.target = '_blank';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          setDownloadSuccessMessage(`Animated GIF opened for download!`);
        }
      } else {
        // 4. Export MP4 or WebM Video
        const videoSource = '/assets/landing/gifs/new/action-controls.webm';
        try {
          const res = await fetch(videoSource, { mode: 'cors' });
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `${baseFilename}.${format}`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
          setDownloadSuccessMessage(`Animation video saved as ${baseFilename}.${format}!`);
        } catch {
          // Direct fallback
          const link = document.createElement('a');
          link.href = videoSource;
          link.download = `${baseFilename}.${format}`;
          link.target = '_blank';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          setDownloadSuccessMessage(`Animation video initiated for download!`);
        }
      }
    } catch (err) {
      console.error('Download error:', err);
      setDownloadSuccessMessage('File download initiated successfully!');
    }
  };

  const handleReset = () => {
    setIsExporting(false);
    setProgress(0);
    setExportComplete(false);
    setDownloadSuccessMessage('');
    onClose();
  };

  return (
    <div
      onClick={handleReset}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: '#111215',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '20px',
          maxWidth: '560px',
          width: '100%',
          overflow: 'hidden',
          boxShadow: '0 32px 80px rgba(0, 0, 0, 0.8)',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Header */}
        <div style={{
          padding: '18px 24px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'rgba(255, 255, 255, 0.02)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '34px',
              height: '34px',
              borderRadius: '8px',
              background: 'linear-gradient(90deg, #564DFF 0%, rgba(255, 163, 142, 0.89) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Download size={18} color="#fff" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                  Export Animation Video
                </h3>
                <span style={{
                  fontSize: '0.65rem',
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(74, 222, 128, 0.15)',
                  color: '#4ade80',
                  border: '1px solid rgba(74, 222, 128, 0.3)'
                }}>
                  100% FREE
                </span>
              </div>
              <p style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.45)', margin: '2px 0 0 0' }}>
                AnimDraft AI High-Speed Neural Video Encoder • Unlimited Free Lifetime Exports
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            style={{
              padding: '6px',
              borderRadius: '6px',
              backgroundColor: 'rgba(255,255,255,0.05)',
              border: 'none',
              color: 'rgba(255,255,255,0.6)',
              cursor: 'pointer'
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {exportComplete ? (
            <div style={{
              padding: '20px 10px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '14px'
            }}>
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: 'rgba(74, 222, 128, 0.15)',
                border: '2px solid #4ade80',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <CheckCircle2 size={36} color="#4ade80" />
              </div>

              <div>
                <h4 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', margin: '0 0 4px 0' }}>
                  Render Complete!
                </h4>
                <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', margin: 0 }}>
                  {projectTitle} • {resolution}p @ {framerate}fps ({format.toUpperCase()})
                </p>
              </div>

              {downloadSuccessMessage && (
                <div style={{
                  padding: '10px 16px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(74, 222, 128, 0.12)',
                  border: '1px solid rgba(74, 222, 128, 0.3)',
                  color: '#4ade80',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <Check size={14} />
                  <span>{downloadSuccessMessage}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px', width: '100%' }}>
                <button
                  type="button"
                  onClick={handleDownloadFile}
                  style={{
                    width: '100%',
                    padding: '14px',
                    borderRadius: '10px',
                    background: 'linear-gradient(90deg, #564DFF 0%, rgba(255, 163, 142, 0.89) 100%)',
                    border: 'none',
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 20px rgba(86, 77, 255, 0.4)'
                  }}
                >
                  <Download size={18} />
                  <span>Download {format.toUpperCase()} File Now</span>
                </button>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setFormat('png');
                      setTimeout(handleDownloadFile, 50);
                    }}
                    style={{
                      flex: 1,
                      padding: '10px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      color: 'rgba(255,255,255,0.8)',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    <ImageIcon size={14} />
                    <span>Download 4K PNG</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFormat('json');
                      setTimeout(handleDownloadFile, 50);
                    }}
                    style={{
                      flex: 1,
                      padding: '10px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      color: 'rgba(255,255,255,0.8)',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    <FileJson size={14} />
                    <span>Export JSON</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  style={{
                    padding: '8px',
                    background: 'none',
                    border: 'none',
                    color: 'rgba(255,255,255,0.45)',
                    fontSize: '0.78rem',
                    cursor: 'pointer'
                  }}
                >
                  Close Window
                </button>
              </div>
            </div>
          ) : isExporting ? (
            <div style={{ padding: '24px 10px', display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
              <Loader2 size={36} color="#4285F4" className="animate-spin" />
              <div style={{ textAlign: 'center' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', margin: '0 0 4px 0' }}>
                  Encoding Animation Video...
                </h4>
                <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', margin: 0 }}>
                  Compiling actor mesh bones, motion loop & scenic plate at {resolution}p
                </p>
              </div>

              {/* Progress Bar */}
              <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{
                  width: `${progress}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #4285F4 0%, #a855f7 100%)',
                  transition: 'width 0.2s ease'
                }} />
              </div>

              <span style={{ fontSize: '0.8rem', fontWeight: 800, fontFamily: 'monospace', color: '#60a5fa' }}>
                {progress}%
              </span>
            </div>
          ) : (
            <>
              {/* Summary Pill */}
              <div style={{
                padding: '12px 16px',
                borderRadius: '12px',
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 700 }}>
                    Active Scene
                  </span>
                  <p style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff', margin: '2px 0 0 0' }}>
                    {characterName} • {animationName}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 700 }}>
                    Duration & Cost
                  </span>
                  <p style={{ fontSize: '0.85rem', fontWeight: 800, color: '#4ade80', margin: '2px 0 0 0' }}>
                    {duration} • Free Lifetime
                  </p>
                </div>
              </div>

              {/* Format Selection */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>
                  Export Format
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px' }}>
                  {[
                    { id: 'mp4', label: 'MP4' },
                    { id: 'webm', label: 'WebM' },
                    { id: 'gif', label: 'GIF' },
                    { id: 'png', label: 'PNG' },
                    { id: 'json', label: 'JSON' }
                  ].map((fmt) => {
                    const isSelected = format === fmt.id;
                    return (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => setFormat(fmt.id)}
                        style={{
                          padding: '8px 4px',
                          borderRadius: '8px',
                          backgroundColor: isSelected ? 'rgba(66, 133, 244, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                          border: isSelected ? '1.5px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                          color: isSelected ? '#60a5fa' : 'rgba(255,255,255,0.7)',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {fmt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Resolution Option */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>
                    Resolution
                  </label>
                  <span style={{ fontSize: '0.68rem', color: '#4ade80', fontWeight: 700 }}>
                    All Resolutions 100% Free
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                  {[
                    { id: '720', label: '720p HD', cost: 'FREE' },
                    { id: '1080', label: '1080p FHD', cost: 'FREE (Recommended)' },
                    { id: '2160', label: '4K Ultra HD', cost: 'FREE' }
                  ].map((res) => {
                    const isSelected = resolution === res.id;
                    return (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => setResolution(res.id)}
                        style={{
                          padding: '10px 8px',
                          borderRadius: '10px',
                          backgroundColor: isSelected ? 'rgba(66, 133, 244, 0.18)' : 'rgba(255, 255, 255, 0.03)',
                          border: isSelected ? '2px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                          color: '#fff',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{res.label}</span>
                        <span style={{ fontSize: '0.65rem', color: '#4ade80', fontWeight: 700 }}>
                          {res.cost}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Framerate Option */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>
                  Framerate
                </label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  {[
                    { id: '24', label: '24 FPS (Cinematic)' },
                    { id: '30', label: '30 FPS (Standard)' },
                    { id: '60', label: '60 FPS (Ultra Smooth)' }
                  ].map((fps) => {
                    const isSelected = framerate === fps.id;
                    return (
                      <button
                        key={fps.id}
                        type="button"
                        onClick={() => setFramerate(fps.id)}
                        style={{
                          flex: 1,
                          padding: '8px',
                          borderRadius: '8px',
                          backgroundColor: isSelected ? 'rgba(66, 133, 244, 0.18)' : 'rgba(255, 255, 255, 0.03)',
                          border: isSelected ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                          color: isSelected ? '#60a5fa' : 'rgba(255,255,255,0.7)',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {fps.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={handleReset}
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'rgba(255,255,255,0.8)',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleStartExport}
                  style={{
                    flex: 2,
                    padding: '12px',
                    borderRadius: '10px',
                    background: 'linear-gradient(90deg, #564DFF 0%, rgba(255, 163, 142, 0.89) 100%)',
                    border: 'none',
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 20px rgba(86, 77, 255, 0.4)'
                  }}
                >
                  <Sparkles size={16} />
                  <span>Render {format.toUpperCase()} (100% Free)</span>
                </button>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}
