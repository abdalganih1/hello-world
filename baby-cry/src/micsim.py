"""Simulated "played from a phone speaker into another phone mic" chains (speaker EQ + clipping, room reverb,
background noise, codec, optional voice-processing noise suppression + AGC) for testing the known-recordings matcher."""
import numpy as np, scipy.signal as S, subprocess
SR=8000
def room_ir(rt60, drr_db, rng):
    n=int(rt60*SR*1.2); t=np.arange(n)/SR
    tail=rng.standard_normal(n)*np.exp(-6.9*t/rt60); tail[:int(0.003*SR)]=0
    # early reflections
    for d,g in [(0.004,0.6),(0.007,0.45),(0.011,0.35),(0.016,0.3)]: tail[int(d*SR)]+=g*rng.choice([-1,1])
    tail*= 10**(-drr_db/20)/np.sqrt(np.sum(tail**2)); ir=tail; ir[0]=1.0; return ir
def pink(n,rng):
    w=rng.standard_normal(n); b,a=[0.049922035,-0.095993537,0.050612699,-0.004408786],[1,-2.494956002,2.017265875,-0.522189400]
    return S.lfilter(b,a,w)
def codec(y, c):
    args={'aac':['-c:a','aac','-b:a','48k','-f','adts'],'opus':['-c:a','libopus','-b:a','24k','-f','ogg']}[c]
    enc=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar','8000','-ac','1','-i','-','-ar','48000']+args+['-'],input=y.astype(np.float32).tobytes(),capture_output=True).stdout
    out=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','-','-ac','1','-ar','8000','-f','f32le','-'],input=enc,capture_output=True).stdout,np.float32)
    return out[:len(y)] if len(out)>=len(y) else np.pad(out,(0,len(y)-len(out)))
PRESETS={
 'phone_near': dict(hp=500, rt60=0.4, drr=6, snr=20, clip=1.5, codec='aac'),
 'phone_room': dict(hp=700, rt60=0.6, drr=0, snr=12, clip=2.5, codec='aac'),
 'phone_far':  dict(hp=800, rt60=0.9, drr=-4, snr=8, clip=3.0, codec='opus'),
}
def phone(y, preset, seed=0):
    p=PRESETS[preset]; rng=np.random.default_rng(seed)
    b,a=S.butter(3,p['hp'],'high',fs=SR); z=S.lfilter(b,a,y)
    b,a=S.iirpeak(2600,2,fs=SR); z=z+0.8*S.lfilter(b,a,z)
    z=z/ (np.max(np.abs(z))+1e-9); z=np.tanh(p['clip']*z)/np.tanh(p['clip'])
    z=S.fftconvolve(z,room_ir(p['rt60'],p['drr'],rng))[:len(y)]
    n=pink(len(z),rng); z=z+n*np.sqrt(np.mean(z**2))/np.sqrt(np.mean(n**2))/10**(p['snr']/20)
    z=z*0.3/np.max(np.abs(z)); return codec(z.astype(np.float32),p['codec'])

def ns_agc(y, strength=1.0, seed=0):
    """crude voice-processing: spectral-gate noise suppression + fast AGC (iOS/WebRTC-like)."""
    f,t,Z=S.stft(y,SR,nperseg=256,noverlap=192); P=np.abs(Z)**2
    noise=np.percentile(P,20,axis=1,keepdims=True)
    G=np.maximum(1-strength*2.5*noise/(P+1e-12),0.08); G=S.lfilter([0.5],[1,-0.5],G,axis=1)
    _,z=S.istft(Z*G,SR,nperseg=256,noverlap=192); z=z[:len(y)]
    env=np.sqrt(S.lfilter([0.01],[1,-0.99],z**2)+1e-8); g=np.clip(0.1/env,0.2,20); g=S.lfilter([0.02],[1,-0.98],g)
    z=np.tanh(2*z*g)/2; return np.pad(z,(0,len(y)-len(z))).astype(np.float32)
def phone_vp(y, preset, seed=0): return ns_agc(phone(y,preset,seed))
