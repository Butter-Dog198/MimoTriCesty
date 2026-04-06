import { useState } from 'react';
import { MapPin, Route, MountainSnow, Trash2, Save, Play, ImagePlus, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { POI, SavedRoute } from './types';
import { compressImage } from './utils';

interface Props {
  mode: 'view' | 'add_poi' | 'routing';
  setMode: (mode: 'view' | 'add_poi' | 'routing') => void;
  
  routeDistance: number | null;
  routeTime: number | null;
  clearRoute: () => void;
  
  savedRoutes: SavedRoute[];
  onSaveRoute: (name: string) => void;
  loadRoute: (route: SavedRoute) => void;
  deleteRoute: (id: string) => void;
  updateRoute: (route: SavedRoute) => void;

  pois: POI[];
  draftPoiLocation: {lat: number, lng: number} | null;
  setDraftPoiLocation: (loc: {lat: number, lng: number} | null) => void;
  onSavePoi: (poi: Omit<POI, 'id'>) => void;
  deletePoi: (id: string) => void;
  updatePoi: (poi: POI) => void;
  onPoiClick: (poi: POI) => void;
}

export default function Sidebar(props: Props) {
  const [tab, setTab] = useState<'plan' | 'places' | 'routes'>('plan');
  
  // Plánování - POI Tvorba
  const [poiName, setPoiName] = useState('');
  const [poiDesc, setPoiDesc] = useState('');
  const [poiNick, setPoiNick] = useState('');
  const [poiSleep, setPoiSleep] = useState(false);
  const [poiFire, setPoiFire] = useState(false);
  const [poiShelter, setPoiShelter] = useState(false);
  
  const handleCreatePoi = () => {
    if (!props.draftPoiLocation) return;
    props.onSavePoi({
      lat: props.draftPoiLocation.lat,
      lng: props.draftPoiLocation.lng,
      name: poiName || 'Neznámé místo',
      description: poiDesc,
      nickname: poiNick,
      canSleep: poiSleep,
      canFire: poiFire,
      hasShelter: poiShelter,
      notes: '',
      photos: []
    });
    setPoiName(''); setPoiDesc(''); setPoiNick(''); setPoiSleep(false); setPoiFire(false); setPoiShelter(false);
  };

  // Trasa Ukládání
  const [routeName, setRouteName] = useState('');

  // Prohlížení detailu u Míst / Tras
  const [selectedPoi, setSelectedPoi] = useState<POI | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<SavedRoute | null>(null);
  
  // Galerie
  const [gallery, setGallery] = useState<{ photos: string[], index: number } | null>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'poi' | 'route') => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    try {
      const b64 = await compressImage(files[0] as File);
      if (type === 'poi' && selectedPoi) {
        const updated = { ...selectedPoi, photos: [...(selectedPoi.photos || []), b64] };
        props.updatePoi(updated);
        setSelectedPoi(updated);
      } else if (type === 'route' && selectedRoute) {
        const updated = { ...selectedRoute, photos: [...(selectedRoute.photos || []), b64] };
        props.updateRoute(updated);
        setSelectedRoute(updated);
      }
    } catch(err) {
      alert("Chyba při zpracování fotky.");
    }
  };
  
  const handleDeletePhoto = (index: number, type: 'poi' | 'route') => {
    if (type === 'poi' && selectedPoi && selectedPoi.photos) {
      const newPhotos = [...selectedPoi.photos];
      newPhotos.splice(index, 1);
      const updated = { ...selectedPoi, photos: newPhotos };
      props.updatePoi(updated);
      setSelectedPoi(updated);
    } else if (type === 'route' && selectedRoute && selectedRoute.photos) {
      const newPhotos = [...selectedRoute.photos];
      newPhotos.splice(index, 1);
      const updated = { ...selectedRoute, photos: newPhotos };
      props.updateRoute(updated);
      setSelectedRoute(updated);
    }
  };

  const handleNotesChange = (val: string, type: 'poi' | 'route') => {
    if (type === 'poi' && selectedPoi) {
      const updated = { ...selectedPoi, notes: val };
      props.updatePoi(updated);
      setSelectedPoi(updated);
    } else if (type === 'route' && selectedRoute) {
      const updated = { ...selectedRoute, notes: val };
      props.updateRoute(updated);
      setSelectedRoute(updated);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.round(seconds / 60);
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${mins} min (${h} h ${m} min)` : `${mins} min`;
  };

  return (
    <>
      <div className="sidebar" style={{ maxHeight: '100%', overflowY: 'auto', paddingRight: '4px' }}>
        <div className="glass-panel" style={{ display: 'flex', borderBottomLeftRadius: 0, borderBottomRightRadius: 0, borderBottom: 'none' }}>
          <button style={{flex:1, borderRadius: 0, borderTopRightRadius: 0, borderRight: 'none', background: tab === 'plan' ? 'var(--color-accent)' : 'transparent', color: tab === 'plan' ? '#000' : 'var(--color-text)' }} onClick={() => setTab('plan')}>Plán</button>
          <button style={{flex:1, borderRadius: 0, borderRight: 'none', background: tab === 'places' ? 'var(--color-accent)' : 'transparent', color: tab === 'places' ? '#000' : 'var(--color-text)' }} onClick={() => { setTab('places'); setSelectedPoi(null); }}>Místa ({props.pois.length})</button>
          <button style={{flex:1, borderRadius: 0, borderTopLeftRadius: 0, background: tab === 'routes' ? 'var(--color-accent)' : 'transparent', color: tab === 'routes' ? '#000' : 'var(--color-text)' }} onClick={() => { setTab('routes'); setSelectedRoute(null); }}>Trasy ({props.savedRoutes.length})</button>
        </div>

        {tab === 'plan' && (
          <>
            <div className="sidebar-panel glass-panel" style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0 }}>
              <h1 className="title" style={{ marginTop: '8px' }}>
                <MountainSnow size={32} /> čundry.cz
              </h1>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <button 
                  className={props.mode === 'add_poi' ? 'primary' : ''} 
                  onClick={() => props.setMode(props.mode === 'add_poi' ? 'view' : 'add_poi')}
                >
                  <MapPin size={20} />
                  {props.mode === 'add_poi' ? 'Nyní klikněte do mapy' : 'Přidat nové místo'}
                </button>
                
                <button 
                  className={props.mode === 'routing' ? 'primary' : ''} 
                  onClick={() => props.setMode(props.mode === 'routing' ? 'view' : 'routing')}
                >
                  <Route size={20} />
                  {props.mode === 'routing' ? 'Klikněte pro Start/Cíl' : 'Naplánovat trasu'}
                </button>
              </div>
            </div>

            {props.mode === 'add_poi' && props.draftPoiLocation && (
              <div className="sidebar-panel glass-panel">
                <h2>Nové místo</h2>
                <label>Název místa *</label>
                <input type="text" value={poiName} onChange={(e) => setPoiName(e.target.value)} placeholder="např. Tajný srub u potoka"/>
                <label>Pár slov</label>
                <textarea rows={2} value={poiDesc} onChange={(e) => setPoiDesc(e.target.value)} />
                <div className="checkbox-group">
                  <label className="checkbox-label"><input type="checkbox" checked={poiSleep} onChange={(e) => setPoiSleep(e.target.checked)}/> 🛌 Dá se tam přespat</label>
                  <label className="checkbox-label"><input type="checkbox" checked={poiFire} onChange={(e) => setPoiFire(e.target.checked)}/> 🔥 Je povolen oheň</label>
                  <label className="checkbox-label"><input type="checkbox" checked={poiShelter} onChange={(e) => setPoiShelter(e.target.checked)}/> 🏠 Přístřešek</label>
                </div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                  <button onClick={() => { props.setDraftPoiLocation(null); props.setMode('view'); }}>Zrušit</button>
                  <button className="primary" onClick={handleCreatePoi}>Uložit místo</button>
                </div>
              </div>
            )}

            {(props.routeDistance !== null || props.mode === 'routing') && (
              <div className="sidebar-panel glass-panel">
                <h2 style={{ fontSize: '1.2rem' }}>Aktivní trasa</h2>
                {props.routeDistance !== null ? (
                  <div>
                    <p>🟢 Vzdálenost: <strong>{(props.routeDistance / 1000).toFixed(1)} km</strong></p>
                    <p>⏱️ Odhadovaný čas: <strong>{formatTime(props.routeTime!)}</strong></p>
                    
                    <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                      <input type="text" placeholder="Pojmenujte trasu" value={routeName} onChange={e => setRouteName(e.target.value)} style={{ marginBottom: 0 }}/>
                      <button className="primary" onClick={() => { if (routeName.trim()) { props.onSaveRoute(routeName); setRouteName(''); } }} disabled={!routeName.trim()}>
                        <Save size={16}/>
                      </button>
                    </div>
                    <button style={{ marginTop: '16px', width: '100%', justifyContent: 'center' }} onClick={props.clearRoute}>
                      <Trash2 size={16}/> Smazat z mapy
                    </button>
                  </div>
                ) : (
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                    Kliknutím do mapy zvolte bod A (Start) a následně bod B (Cíl).
                  </p>
                )}
              </div>
            )}
          </>
        )}

        {tab === 'places' && (
          <div className="sidebar-panel glass-panel" style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0 }}>
            {!selectedPoi ? (
              <>
                <h2 style={{marginTop: '8px'}}>Uložená Místa</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {props.pois.length === 0 && <p style={{color: 'var(--color-text-muted)'}}>Zatím tu nic nemáte.</p>}
                  {props.pois.map(poi => (
                    <div key={poi.id} style={{
                      background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '8px', border: '1px solid var(--color-border)', cursor: 'pointer'
                    }} onClick={() => { setSelectedPoi(poi); props.onPoiClick(poi); }}>
                      <h4 style={{ margin: '0 0 4px 0', color: 'var(--color-accent)' }}>{poi.name}</h4>
                      <p style={{ margin: '0', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                        {(poi.photos && poi.photos.length) || 0} fotek
                      </p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                 <button onClick={() => setSelectedPoi(null)} style={{ background: 'transparent', padding: 0, border: 'none', marginBottom: '16px', justifyContent: 'flex-start', color: 'var(--color-accent)' }}>
                   <ChevronLeft size={20} /> Zpět na seznam
                 </button>
                 <h2 style={{marginTop: 0, color: 'var(--color-accent)'}}>{selectedPoi.name}</h2>
                 <p style={{ fontSize: '0.9rem' }}>{selectedPoi.description}</p>
                 
                 <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0', fontSize: '0.9rem' }}>
                    <li>{selectedPoi.canSleep ? '✅' : '❌'} Otestováno spaní</li>
                    <li>{selectedPoi.canFire ? '✅' : '❌'} Oheň povolen</li>
                    <li>{selectedPoi.hasShelter ? '✅' : '❌'} Přístřešek</li>
                 </ul>

                 <label style={{marginTop: '16px'}}>Osobní poznámky</label>
                 <textarea rows={4} value={selectedPoi.notes || ''} onChange={(e) => handleNotesChange(e.target.value, 'poi')} placeholder="Zápisky o dřevě, vodě, zvěři..."/>

                 <label style={{marginTop: '8px'}}>Fotky</label>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
                   {selectedPoi.photos?.map((p, i) => (
                     <div key={i} style={{ position: 'relative' }}>
                       <img src={p} style={{ width: '100%', height: '100px', objectFit: 'cover', borderRadius: '8px', cursor: 'zoom-in' }} alt="poi" onClick={() => setGallery({ photos: selectedPoi.photos!, index: i })} />
                       <button onClick={() => handleDeletePhoto(i, 'poi')} className="photo-delete-btn"><X size={14}/></button>
                     </div>
                   ))}
                   <label style={{
                     display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.2)',
                     border: '1px dashed var(--color-border)', borderRadius: '8px', cursor: 'pointer', height: '100px'
                   }}>
                     <ImagePlus size={24} color="var(--color-text-muted)"/>
                     <input type="file" accept="image/*" style={{display: 'none'}} onChange={(e) => handlePhotoUpload(e, 'poi')} />
                   </label>
                 </div>

                 <button style={{marginTop: '16px', alignSelf: 'flex-start'}} onClick={() => { props.deletePoi(selectedPoi.id); setSelectedPoi(null); }}>
                   <Trash2 size={16} color="var(--color-danger)" /> Smazat místo
                 </button>
              </div>
            )}
          </div>
        )}

        {tab === 'routes' && (
          <div className="sidebar-panel glass-panel" style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0 }}>
            {!selectedRoute ? (
              <>
                <h2 style={{marginTop: '8px'}}>Uložené Trasy</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {props.savedRoutes.length === 0 && <p style={{color: 'var(--color-text-muted)'}}>Zatím tu nic nemáte.</p>}
                  {props.savedRoutes.map(route => (
                    <div key={route.id} style={{
                      background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '8px', border: '1px solid var(--color-border)', cursor: 'pointer'
                    }} onClick={() => { setSelectedRoute(route); props.loadRoute(route); }}>
                      <h4 style={{ margin: '0 0 4px 0', color: 'var(--color-accent)' }}>{route.name}</h4>
                      <p style={{ margin: '0 0 8px 0', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                        {(route.distance / 1000).toFixed(1)} km • {formatTime(route.time)}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                 <button onClick={() => {
                   setSelectedRoute(null);
                   props.clearRoute();
                 }} style={{ background: 'transparent', padding: 0, border: 'none', marginBottom: '16px', justifyContent: 'flex-start', color: 'var(--color-accent)' }}>
                   <ChevronLeft size={20} /> Zpět a zavřít trasu
                 </button>
                 <h2 style={{marginTop: 0, color: 'var(--color-accent)'}}>{selectedRoute.name}</h2>
                 <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Měří {(selectedRoute.distance/1000).toFixed(1)} km • Čas: {formatTime(selectedRoute.time)}</p>

                 <label style={{marginTop: '16px'}}>Deník trasy</label>
                 <textarea rows={4} value={selectedRoute.notes || ''} onChange={(e) => handleNotesChange(e.target.value, 'route')} placeholder="Zážitky, detaily cesty..."/>

                 <label style={{marginTop: '8px'}}>Fotogalerie</label>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
                   {selectedRoute.photos?.map((p, i) => (
                     <div key={i} style={{ position: 'relative' }}>
                       <img src={p} style={{ width: '100%', height: '100px', objectFit: 'cover', borderRadius: '8px', cursor: 'zoom-in' }} alt="route" onClick={() => setGallery({ photos: selectedRoute.photos!, index: i })} />
                       <button onClick={() => handleDeletePhoto(i, 'route')} className="photo-delete-btn"><X size={14}/></button>
                     </div>
                   ))}
                   <label style={{
                     display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.2)',
                     border: '1px dashed var(--color-border)', borderRadius: '8px', cursor: 'pointer', height: '100px'
                   }}>
                     <ImagePlus size={24} color="var(--color-text-muted)"/>
                     <input type="file" accept="image/*" style={{display: 'none'}} onChange={(e) => handlePhotoUpload(e, 'route')} />
                   </label>
                 </div>

                 <button style={{marginTop: '16px', alignSelf: 'flex-start'}} onClick={() => { props.deleteRoute(selectedRoute.id); setSelectedRoute(null); }}>
                   <Trash2 size={16} color="var(--color-danger)" /> Smazat trasu
                 </button>
              </div>
            )}
          </div>
        )}
      </div>

      {gallery && (
        <div className="gallery-overlay" onClick={() => setGallery(null)}>
          <button style={{ position: 'absolute', top: '24px', right: '24px', background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }} onClick={() => setGallery(null)}>
             <X size={32} />
          </button>
          
          <img src={gallery.photos[gallery.index]} className="gallery-image" onClick={e => e.stopPropagation()} alt="gallery" />
          
          {gallery.photos.length > 1 && (
            <div className="gallery-controls" onClick={e => e.stopPropagation()}>
              <button className="gallery-btn" onClick={() => setGallery({ ...gallery, index: (gallery.index - 1 + gallery.photos.length) % gallery.photos.length })}>
                 <ChevronLeft size={24} />
              </button>
              <span style={{ color: 'white', fontWeight: 600 }}>{gallery.index + 1} / {gallery.photos.length}</span>
              <button className="gallery-btn" onClick={() => setGallery({ ...gallery, index: (gallery.index + 1) % gallery.photos.length })}>
                 <ChevronRight size={24} />
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
