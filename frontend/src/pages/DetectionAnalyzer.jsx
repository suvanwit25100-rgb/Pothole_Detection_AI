import React, { useState, useRef } from 'react';
import { UploadCloud, CheckCircle, AlertTriangle, Loader, Server, MapPin } from 'lucide-react';
import { fetchApi } from '../utils/api';

const DetectionAnalyzer = () => {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [gpsLocation, setGpsLocation] = useState(null);
  const [isVideo, setIsVideo] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const imageRef = useRef(null);
  const videoRef = useRef(null);

  const requestLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        position => setGpsLocation({ lat: position.coords.latitude, lng: position.coords.longitude }),
        error => console.warn("Location permission denied", error)
      );
    }
  };

  const handleDragOver = (e) => { e.preventDefault(); };
  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  };
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
  };

  const handleFile = (selectedFile) => {
    setFile(selectedFile);
    setIsVideo(selectedFile.type.startsWith('video/'));
    setPreviewUrl(URL.createObjectURL(selectedFile));
    setResults(null);
    requestLocation();
  };

  const runAnalysis = async () => {
    if (!file) return;
    
    setIsAnalyzing(true);
    setResults(null);
    
    const formData = new FormData();
    formData.append("file", file);
    if (gpsLocation) {
      formData.append("latitude", gpsLocation.lat);
      formData.append("longitude", gpsLocation.lng);
    }

    try {
      const data = await fetchApi('/potholes/upload', {
        method: 'POST',
        body: formData
      });
      setResults(data);
    } catch (error) {
      console.error("Error analyzing image:", error);
      alert(error.message || "Failed to analyze image. Does the image have EXIF GPS data?");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const renderBoundingBoxes = () => {
    if (!results || !results.ai_result || !results.ai_result.potholes || !imageRef.current) return null;
    
    const { naturalWidth, naturalHeight, clientWidth, clientHeight } = imageRef.current;
    if (!naturalWidth || !naturalHeight) return null;
    
    const scaleX = clientWidth / naturalWidth;
    const scaleY = clientHeight / naturalHeight;

    return (results.ai_result.potholes || []).map((det, idx) => {
      const { bbox_xyxy } = det;
      if (!bbox_xyxy) return null;
      const [x1, y1, x2, y2] = bbox_xyxy;
      
      return (
        <div
          key={idx}
          style={{
            position: 'absolute',
            left: `${x1 * scaleX}px`,
            top: `${y1 * scaleY}px`,
            width: `${(x2 - x1) * scaleX}px`,
            height: `${(y2 - y1) * scaleY}px`,
            border: `2px solid ${det.severity === 'high' ? 'red' : 'orange'}`,
            backgroundColor: `${det.severity === 'high' ? 'rgba(255,0,0,0.1)' : 'rgba(255,165,0,0.1)'}`,
            pointerEvents: 'none'
          }}
        >
          <span style={{ 
            backgroundColor: det.severity === 'high' ? 'red' : 'orange', 
            color: 'white', 
            fontSize: '11px', 
            padding: '1px 4px',
            position: 'absolute',
            top: '-20px',
            left: '-2px',
            whiteSpace: 'nowrap'
          }}>
             {det.severity.toUpperCase()} ({Math.round(det.confidence * 100)}%)
          </span>
        </div>
      );
    });
  };

  const renderVideoOverlay = () => {
    if (!results || !results.ai_result || !results.ai_result.potholes || !videoRef.current) return null;
    
    const { videoWidth, videoHeight, clientWidth, clientHeight } = videoRef.current;
    if (!videoWidth || !videoHeight) return null;

    const scaleX = clientWidth / videoWidth;
    const scaleY = clientHeight / videoHeight;

    // Filter detections active near current timestamp (with 0.5s tolerance for 2fps sampling)
    const activeDetections = results.ai_result.potholes.filter(det => 
       Math.abs(currentTime - det.timestamp_s) < 0.3
    );

    return activeDetections.map((det, idx) => {
      const [x1, y1, x2, y2] = det.bbox_xyxy;
      return (
        <div
          key={`${det.frame_index}-${idx}`}
          style={{
            position: 'absolute',
            left: `${x1 * scaleX}px`,
            top: `${y1 * scaleY}px`,
            width: `${(x2-x1) * scaleX}px`,
            height: `${(y2-y1) * scaleY}px`,
            border: `2px solid ${det.severity === 'high' ? 'red' : 'orange'}`,
            backgroundColor: `${det.severity === 'high' ? 'rgba(255,0,0,0.1)' : 'rgba(255,165,0,0.1)'}`,
            pointerEvents: 'none',
            zIndex: 10
          }}
        >
          <span style={{ 
            backgroundColor: det.severity === 'high' ? 'red' : 'orange', 
            color: 'white', 
            fontSize: '10px', 
            padding: '1px 4px',
            position: 'absolute',
            top: '-18px',
            left: '-2px',
            whiteSpace: 'nowrap'
          }}>
            {det.severity === 'high' ? 'CRITICAL' : 'MODERATE'} ({Math.round(det.confidence * 100)}%)
          </span>
        </div>
      );
    });
  };

  return (
    <div className="animate-fade">
      <header style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.75rem', color: 'var(--primary-blue)', marginBottom: '0.25rem' }}>Detection Analyzer</h2>
        <p style={{ color: 'var(--text-muted)' }}>Upload drone/satellite/citizen imagery for AI inference and automated reporting.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div className="card">
          <h3 style={{ marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
            Input Telemetry
          </h3>
          
          <div 
            className="uploader-area"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => document.getElementById('file-upload').click()}
          >
            <UploadCloud size={48} style={{ margin: '0 auto 1rem', color: 'var(--primary-blue)' }} />
            <p style={{ fontSize: '1.1rem', fontWeight: 500, color: 'var(--text-dark)' }}>Drag & Drop Media Here</p>
            <p style={{ fontSize: '0.9rem' }}>or click to browse local files (JPG, PNG, MP4, MOV)</p>
            <input 
              id="file-upload" 
              type="file" 
              accept="image/*,video/*" 
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
          </div>

          <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: gpsLocation ? 'green' : 'var(--text-muted)' }}>
             <MapPin size={18} />
             <span style={{ fontSize: '0.9rem' }}>
               {gpsLocation ? `Device Location Acquired: ${gpsLocation.lat.toFixed(4)}, ${gpsLocation.lng.toFixed(4)}` : "No device GPS (will attempt EXIF extraction)"}
             </span>
          </div>

          {previewUrl && (
            <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
              <button 
                className="btn btn-primary" 
                onClick={runAnalysis}
                disabled={isAnalyzing}
                style={{ width: '100%' }}
              >
                {isAnalyzing ? <><Loader className="animate-spin" size={18} /> Analyzing via YOLO...</> : <><Server size={18} /> Run AI Analysis</>}
              </button>
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
            Analysis & Auto-Action
          </h3>
          
          {previewUrl ? (
            <div>
              <div style={{ position: 'relative', display: 'inline-block', width: '100%', borderRadius: '4px', overflow: 'hidden' }}>
                {isVideo ? (
                  <div style={{ position: 'relative', width: '100%' }}>
                    <video 
                      ref={videoRef}
                      src={previewUrl} 
                      controls
                      onTimeUpdate={(e) => setCurrentTime(e.target.currentTime)}
                      style={{ width: '100%', borderRadius: '4px', display: 'block' }}
                      onLoadedMetadata={() => { if (results) setResults({...results}); }}
                    />
                    {!isAnalyzing && results && renderVideoOverlay()}
                  </div>
                ) : (
                  <>
                    <img 
                      ref={imageRef}
                      src={previewUrl} 
                      alt="Preview" 
                      style={{ width: '100%', height: 'auto', display: 'block' }} 
                      onLoad={() => { if (results) setResults({...results}); }}
                    />
                    {!isAnalyzing && results && renderBoundingBoxes()}
                  </>
                )}
              </div>

              {results && results.status === "SUCCESS" && (
                <div style={{ marginTop: '1.5rem', backgroundColor: '#F8FAFC', padding: '1rem', borderRadius: '4px', border: '1px solid #E2E8F0' }}>
                  <h4 style={{ color: 'var(--primary-blue)', marginBottom: '0.5rem' }}>Detection Summary</h4>
                  <p>Total Potholes Found: <strong>{isVideo ? results.ai_result.total_detections : results.ai_result.potholes.length}</strong></p>
                  {isVideo && <p>Confidence-Weighted Clusters: <strong>{results.ai_result.potholes.length}</strong></p>}
                  <p>Location: <strong>{results.location.road_name}, {results.location.city}</strong></p>
                  
                  {results.location_warning && (
                     <div style={{ marginTop: '0.5rem', padding: '0.5rem', backgroundColor: '#FEF3C7', color: '#92400E', borderRadius: '4px', fontSize: '0.8rem', border: '1px solid #FCD34D' }}>
                       📍 Demo Mode: {results.location_warning}
                     </div>
                  )}
                  
                  {results.ai_result.warning && (
                     <div style={{ marginTop: '1rem', padding: '0.75rem', backgroundColor: '#FFF3CD', color: '#856404', borderRadius: '4px', fontSize: '0.9rem' }}>
                       ⚠️ {results.ai_result.warning}
                     </div>
                  )}

                  <h4 style={{ color: 'var(--primary-blue)', marginTop: '1.5rem', marginBottom: '0.5rem' }}>Loop Closure Status</h4>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', backgroundColor: '#E8F5E9', padding: '1rem', borderRadius: '4px', border: '1px solid #C8E6C9' }}>
                    <CheckCircle color="var(--status-low)" size={24} style={{ flexShrink: 0 }} />
                    <div>
                      <strong style={{ color: 'var(--status-low)', display: 'block' }}>Grievance Auto-Filed via API</strong>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Ticket #PG-COMP-2026-{results.complaint_id} generated and routed to PWD for road {results.location.road_name}.</span>
                    </div>
                  </div>
                </div>
              )}

              {results && results.status === "NO_POTHOLE_DETECTED" && (
                <div style={{ marginTop: '1.5rem', backgroundColor: '#F8FAFC', padding: '1rem', borderRadius: '4px', border: '1px solid #E2E8F0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem' }}>
                    <AlertTriangle color="var(--text-muted)" size={20} />
                    <span style={{ fontSize: '0.9rem' }}>No severe anomalies detected. Logging standard telemetry.</span>
                  </div>
                </div>
              )}

              {isAnalyzing && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', marginTop: '1rem' }}>
                  <Loader className="animate-spin" size={20} color="var(--primary-blue)" />
                  <span style={{ fontSize: '0.9rem' }}>Evaluating SLA routing rules...</span>
                </div>
              )}
            </div>
          ) : (
             <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
               Awaiting imagery for analysis.
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DetectionAnalyzer;
