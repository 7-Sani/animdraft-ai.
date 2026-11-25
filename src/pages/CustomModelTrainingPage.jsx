import React, { useState } from 'react';
import { Upload, Sparkles, CheckCircle2, Trash2, Cpu, ArrowRight, Image as ImageIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function CustomModelTrainingPage() {
  const { loggedInState, credits, openAuthModal, showToast } = useAuth();
  const [modelType, setModelType] = useState('character');
  const [modelName, setModelName] = useState('');
  const [triggerWord, setTriggerWord] = useState('');
  const [files, setFiles] = useState([]);
  const [isTraining, setIsTraining] = useState(false);
  const [trainProgress, setTrainProgress] = useState(0);
  const [trainedModel, setTrainedModel] = useState(null);

  const handleLoadSampleDataset = () => {
    const sampleImages = [
      { name: 'character_pose_01.webp', size: '1.24 MB', preview: '/assets/Characters/00e6e97e-c45f-4574-8c01-862fa38e5112.webp' },
      { name: 'character_pose_02.webp', size: '1.18 MB', preview: '/assets/Characters/01551fac-fdb7-42f9-9749-9b16735e6597.webp' },
      { name: 'character_pose_03.webp', size: '1.32 MB', preview: '/assets/Characters/018d1ff9-c7ad-4b33-9e9a-d560ff1568c0.webp' },
      { name: 'character_pose_04.webp', size: '1.05 MB', preview: '/assets/Characters/02c425aa-8855-4d4f-acd3-e0fdf4726d87.webp' },
      { name: 'character_pose_05.webp', size: '1.41 MB', preview: '/assets/Characters/03950b97-d279-492a-99a7-7700a439e774.webp' },
      { name: 'character_pose_06.webp', size: '1.20 MB', preview: '/assets/Characters/05610a8b-d4af-4f41-8c2e-4f7ac190ad2c.webp' },
      { name: 'character_pose_07.webp', size: '1.15 MB', preview: '/assets/Characters/0574cb34-f11c-4d0c-ad7b-81f358ac6224.webp' },
      { name: 'character_pose_08.webp', size: '1.30 MB', preview: '/assets/Characters/072091c4-a95b-456d-99a5-2777b9bf4f1c.webp' },
      { name: 'character_pose_09.webp', size: '1.10 MB', preview: '/assets/Characters/07f74d05-7395-45da-8bb3-e6c449bb1dcd.webp' },
      { name: 'character_pose_10.webp', size: '1.25 MB', preview: '/assets/Characters/085ef665-acb7-4614-86b2-7b32fddbc8b2.webp' },
    ];
    setFiles(sampleImages);
    if (!modelName) setModelName('Deepak Animated Hero');
    if (!triggerWord) setTriggerWord('deepak_hero');
    if (showToast) showToast('Loaded 10 high-resolution character sample images!', 'success');
  };

  const handleFileChange = (e) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files).map(file => ({
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
        preview: URL.createObjectURL(file)
      }));
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const handleRemoveFile = (idx) => {
    setFiles(prev => prev.filter((_, i) => i !== idx));
  };

  const handleStartTraining = (e) => {
    e.preventDefault();
    if (!modelName.trim()) {
      if (showToast) showToast('Please enter a name for your custom model/character.', 'error');
      return;
    }
    if (files.length < 5) {
      if (showToast) showToast('Please upload or load at least 5 images for best LoRA quality.', 'error');
      return;
    }
    if (loggedInState !== 'LOGGED_IN') {
      if (openAuthModal) openAuthModal();
      return;
    }

    setIsTraining(true);
    setTrainProgress(5);

    const interval = setInterval(() => {
      setTrainProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsTraining(false);
          setTrainedModel({
            name: modelName,
            type: modelType,
            triggerWord: triggerWord || modelName.toLowerCase().replace(/\s+/g, '_'),
            date: new Date().toLocaleDateString()
          });
          return 100;
        }
        return prev + 15;
      });
    }, 600);
  };

  return (
    <div style={{ backgroundColor: '#0d0e12', color: '#fff', minHeight: '100vh', padding: '60px 24px 100px 24px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'rgba(66, 133, 244, 0.1)',
            border: '1px solid rgba(66, 133, 244, 0.3)',
            borderRadius: '100px',
            padding: '6px 16px',
            fontSize: '0.85rem',
            color: '#60a5fa',
            fontWeight: 700,
            marginBottom: '16px'
          }}>
            <Cpu size={15} />
            <span>Custom LoRA Model Training</span>
          </div>

          <h1 style={{ fontSize: 'clamp(2.4rem, 4vw, 3.2rem)', fontWeight: 700, margin: '0 0 12px 0', color: '#fff' }}>
            Train Your Own Character or Style Model
          </h1>

          <p style={{ color: '#9ca3af', fontSize: '1.05rem', maxWidth: '680px', margin: '0 auto', lineHeight: 1.6 }}>
            Teach AnimDraft AI your studio's unique character design or art style. All generations will follow your exact artistic identity consistently across hundreds of scenes.
          </p>
        </div>

        {trainedModel ? (
          <div style={{
            backgroundColor: '#16171b',
            border: '1px solid #4ade80',
            borderRadius: '24px',
            padding: '40px',
            textAlign: 'center',
            boxShadow: '0 20px 60px rgba(0,0,0,0.7)'
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'rgba(74, 222, 128, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px auto'
            }}>
              <CheckCircle2 size={36} color="#4ade80" />
            </div>

            <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#fff', margin: '0 0 8px 0' }}>
              Model "{trainedModel.name}" Trained Successfully!
            </h2>
            <p style={{ color: '#9ca3af', fontSize: '1rem', maxWidth: '520px', margin: '0 auto 24px auto' }}>
              Your custom LoRA model is now available in your Studio Character Library and Text-to-Image prompts using trigger keyword: <code style={{ color: '#60a5fa', backgroundColor: '#0d0e12', padding: '3px 8px', borderRadius: '4px' }}>{trainedModel.triggerWord}</code>
            </p>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => { setTrainedModel(null); setFiles([]); setModelName(''); }}
                style={{
                  padding: '12px 24px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.2)',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Train Another Model
              </button>
              <a
                href={`/studio?mode=cineprompt&prompt=${encodeURIComponent(`A cinematic hero shot of ${trainedModel.triggerWord}, dramatic studio lighting, 8k masterpiece`)}`}
                style={{
                  padding: '12px 24px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(66, 133, 244, 0.15)',
                  border: '1px solid #4285F4',
                  color: '#60a5fa',
                  fontWeight: 700,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Sparkles size={16} />
                <span>Generate with CinePrompt</span>
              </a>
              <a
                href={`/studio?mode=timeline&model=${encodeURIComponent(trainedModel.name)}`}
                style={{
                  padding: '12px 24px',
                  borderRadius: '10px',
                  backgroundColor: '#4285F4',
                  color: '#fff',
                  fontWeight: 700,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>Open in 2D Studio</span>
                <ArrowRight size={16} />
              </a>
            </div>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '32px'
          }}>
            {/* Left Form */}
            <div style={{
              backgroundColor: '#16171b',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '24px',
              padding: '36px',
              display: 'flex',
              flexDirection: 'column',
              gap: '24px'
            }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#fff' }}>
                1. Model Details
              </h3>

              {/* Model Type Selector */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#9ca3af' }}>Training Target</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                  {['character', 'style', 'object'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setModelType(type)}
                      style={{
                        padding: '10px',
                        borderRadius: '10px',
                        border: '1px solid',
                        borderColor: modelType === type ? '#4285F4' : 'rgba(255,255,255,0.1)',
                        backgroundColor: modelType === type ? 'rgba(66, 133, 244, 0.2)' : '#0d0e12',
                        color: modelType === type ? '#60a5fa' : '#9ca3af',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        textTransform: 'capitalize',
                        cursor: 'pointer'
                      }}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Model Name */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#9ca3af' }}>Character / Model Name *</label>
                <input
                  type="text"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  placeholder="e.g. Captain Nova or Anime Fantasy Style"
                  style={{
                    backgroundColor: '#0d0e12',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '10px',
                    padding: '12px 16px',
                    color: '#fff',
                    fontSize: '0.95rem',
                    outline: 'none'
                  }}
                />
              </div>

              {/* Trigger Word */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#9ca3af' }}>Trigger Word (Optional)</label>
                <input
                  type="text"
                  value={triggerWord}
                  onChange={(e) => setTriggerWord(e.target.value)}
                  placeholder="e.g. cpt_nova"
                  style={{
                    backgroundColor: '#0d0e12',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '10px',
                    padding: '12px 16px',
                    color: '#fff',
                    fontSize: '0.95rem',
                    outline: 'none'
                  }}
                />
                <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                  The unique token used in prompts to invoke your character.
                </span>
              </div>

              {/* Guidelines */}
              <div style={{
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '14px',
                padding: '18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
              }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#e5e7eb' }}>Training Best Practices</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#9ca3af' }}>
                  <CheckCircle2 size={14} color="#4ade80" />
                  <span>Upload images with subject clearly in focus</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#9ca3af' }}>
                  <CheckCircle2 size={14} color="#4ade80" />
                  <span>Vary poses, view angles, and lighting setups</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#9ca3af' }}>
                  <CheckCircle2 size={14} color="#4ade80" />
                  <span>No need to manually resize; AI handles scaling</span>
                </div>
              </div>
            </div>

            {/* Right Media Upload Zone */}
            <div style={{
              backgroundColor: '#16171b',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '24px',
              padding: '36px',
              display: 'flex',
              flexDirection: 'column',
              gap: '24px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#fff' }}>
                  2. Training Dataset
                </h3>
                <span style={{ fontSize: '0.82rem', color: files.length >= 5 ? '#4ade80' : '#fbbf24', fontWeight: 600 }}>
                  {files.length} / 50 Images Uploaded
                </span>
              </div>

              {/* Drag Drop Area */}
              <label style={{
                border: '2px dashed rgba(66, 133, 244, 0.5)',
                borderRadius: '16px',
                padding: '36px 20px',
                textAlign: 'center',
                backgroundColor: 'rgba(66, 133, 244, 0.04)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '12px'
              }}>
                <Upload size={32} color="#60a5fa" />
                <span style={{ fontSize: '0.95rem', fontWeight: 600, color: '#fff' }}>
                  Drag media here to upload, or <span style={{ color: '#60a5fa' }}>Browse Computer</span>
                </span>
                <span style={{ fontSize: '0.78rem', color: '#9ca3af' }}>
                  Supports PNG, WEBP, JPEG up to 25MB each (Minimum 5 images, recommended 15-30)
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/png,image/jpeg,image/webp"
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
              </label>

              {/* Quick Sample Dataset Option */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '12px',
                gap: '12px',
                flexWrap: 'wrap'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ImageIcon size={16} color="#60a5fa" />
                  <span style={{ fontSize: '0.85rem', color: '#e5e7eb' }}>
                    Don't have 10 images handy?
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLoadSampleDataset}
                  style={{
                    backgroundColor: 'rgba(66, 133, 244, 0.15)',
                    border: '1px solid rgba(66, 133, 244, 0.4)',
                    color: '#60a5fa',
                    padding: '6px 14px',
                    borderRadius: '8px',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Sparkles size={14} />
                  <span>Load Sample Dataset (10 Images)</span>
                </button>
              </div>

              {/* Uploaded Thumbnails Grid */}
              {files.length > 0 && (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(70px, 1fr))',
                  gap: '8px',
                  maxHeight: '220px',
                  overflowY: 'auto',
                  paddingRight: '4px'
                }}>
                  {files.map((file, idx) => (
                    <div key={idx} style={{ position: 'relative', aspectRatio: '1/1', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.15)' }}>
                      <img src={file.preview} alt={file.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(idx)}
                        style={{
                          position: 'absolute',
                          top: '2px',
                          right: '2px',
                          background: 'rgba(0,0,0,0.7)',
                          border: 'none',
                          borderRadius: '50%',
                          color: '#ef4444',
                          width: '18px',
                          height: '18px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer'
                        }}
                      >
                        <Trash2 size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Progress bar during training */}
              {isTraining && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#9ca3af' }}>
                    <span>Training LoRA Weights &amp; Feature Anchors...</span>
                    <span>{trainProgress}%</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', backgroundColor: '#0d0e12', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${trainProgress}%`, height: '100%', backgroundColor: '#4285F4', transition: 'width 0.4s ease' }} />
                  </div>
                </div>
              )}

              {/* Start Training Button */}
              <button
                type="button"
                onClick={handleStartTraining}
                disabled={isTraining}
                style={{
                  backgroundColor: isTraining ? '#374151' : '#4285F4',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '16px',
                  fontWeight: 700,
                  fontSize: '1rem',
                  cursor: isTraining ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 8px 24px rgba(66, 133, 244, 0.35)',
                  marginTop: 'auto'
                }}
              >
                <Sparkles size={18} />
                <span>{isTraining ? 'Training Model in Progress...' : 'Start Training Model (100% Free Unlimited)'}</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

