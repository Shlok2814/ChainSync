import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Mail, Eye, EyeOff, KeyRound, AlertCircle } from 'lucide-react';

// ─── Geometry: computed once at module load ───────────────────────────────────

const PHI = (1 + Math.sqrt(5)) / 2; // golden ratio

// Icosahedron — 12 vertices on unit sphere
const ICO_V: [number, number, number][] = (() => {
  const raw: [number, number, number][] = [
    [0, 1, PHI], [0, -1, PHI], [0, 1, -PHI], [0, -1, -PHI],
    [1, PHI, 0], [-1, PHI, 0], [1, -PHI, 0], [-1, -PHI, 0],
    [PHI, 0, 1], [-PHI, 0, 1], [PHI, 0, -1], [-PHI, 0, -1],
  ];
  return raw.map(([x, y, z]) => {
    const l = Math.sqrt(x * x + y * y + z * z);
    return [x / l, y / l, z / l];
  });
})();

// Icosahedron — 30 edges (found by unit-sphere edge-length check)
const ICO_E: [number, number][] = (() => {
  const el = 2 / Math.sqrt(1 + PHI * PHI);
  const out: [number, number][] = [];
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++) {
      const dx = ICO_V[i][0] - ICO_V[j][0];
      const dy = ICO_V[i][1] - ICO_V[j][1];
      const dz = ICO_V[i][2] - ICO_V[j][2];
      if (Math.abs(Math.sqrt(dx * dx + dy * dy + dz * dz) - el) < 0.001)
        out.push([i, j]);
    }
  return out;
})();

// Icosahedron — 20 triangular faces
const ICO_F: [number, number, number][] = (() => {
  const es = new Set(ICO_E.map(([a, b]) => `${a}-${b}`));
  const has = (a: number, b: number) => es.has(`${Math.min(a, b)}-${Math.max(a, b)}`);
  const out: [number, number, number][] = [];
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++) {
      if (!has(i, j)) continue;
      for (let k = j + 1; k < 12; k++)
        if (has(i, k) && has(j, k)) out.push([i, j, k]);
    }
  return out;
})();

// Octahedron — 6 vertices, 12 edges
const OCT_V: [number, number, number][] = [
  [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
];
const OCT_E: [number, number][] = [
  [0, 2], [0, 3], [0, 4], [0, 5],
  [1, 2], [1, 3], [1, 4], [1, 5],
  [2, 4], [2, 5], [3, 4], [3, 5],
];

// ─── 3D helpers ───────────────────────────────────────────────────────────────

function rotXY(x: number, y: number, z: number, rx: number, ry: number): [number, number, number] {
  const cY = Math.cos(ry), sY = Math.sin(ry);
  const x1 = x * cY + z * sY, z1 = -x * sY + z * cY;
  const cX = Math.cos(rx), sX = Math.sin(rx);
  return [x1, y * cX - z1 * sX, y * sX + z1 * cX];
}

function persp(x: number, y: number, z: number, cx: number, cy: number, s: number) {
  const fov = 4.5, f = fov / (fov + z * 0.5);
  return { sx: cx + x * s * f, sy: cy + y * s * f, f, z };
}

// ─── Component ────────────────────────────────────────────────────────────────

export const Login: React.FC = () => {
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPwd,  setShowPwd]  = useState(false);
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const [mounted,  setMounted]  = useState(false);
  const [ripples,  setRipples]  = useState<Array<{ id: number; x: number; y: number }>>([]);

  const { login } = useAuth();
  const navigate  = useNavigate();
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const rafRef     = useRef(0);
  const mouseRef   = useRef({ x: 0.5, y: 0.5 });
  const rotSmooth  = useRef({ x: 0, y: 0 });
  const baseAngle  = useRef(0);
  const timeRef    = useRef(0);
  const rippleId   = useRef(0);

  // ── Auth ────────────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/api/v1/auth/login', { email, password });
      login(res.data.accessToken, { email, role: res.data.role });
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const addRipple = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const id   = rippleId.current++;
    setRipples(r => [...r, { id, x: e.clientX - rect.left, y: e.clientY - rect.top }]);
    setTimeout(() => setRipples(r => r.filter(x => x.id !== id)), 700);
  };

  // ── Entrance ────────────────────────────────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  // ── Mouse ───────────────────────────────────────────────────────────────────
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight };
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  // ── Canvas 3D ───────────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);

    const animate = () => {
      const W = canvas.width, H = canvas.height;
      const cx = W * 0.5, cy = H * 0.5;
      const t  = timeRef.current;

      // Breathing scale
      const breathe = 1 + 0.038 * Math.sin(t * 0.65);
      const s       = Math.min(W, H) * 0.72 * breathe;   // icosahedron radius
      const sOct    = s * 0.46;                            // octahedron radius (inner)

      // Smooth parallax lerp
      rotSmooth.current.x += ((mouseRef.current.y - 0.5) * 0.95 - rotSmooth.current.x) * 0.04;
      rotSmooth.current.y += ((mouseRef.current.x - 0.5) * 1.4  - rotSmooth.current.y) * 0.04;

      const rx  = rotSmooth.current.x;
      const ry  = baseAngle.current + rotSmooth.current.y;
      // Octahedron counter-rotates
      const rxO = rotSmooth.current.x * 0.7 + baseAngle.current * 0.45;
      const ryO = -baseAngle.current * 1.55 + rotSmooth.current.y;

      // ── Background ────────────────────────────────────────────────────────
      ctx.clearRect(0, 0, W, H);
      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, W * 0.78);
      bg.addColorStop(0,    '#07102c');
      bg.addColorStop(0.55, '#03060e');
      bg.addColorStop(1,    '#010204');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Dot grid
      ctx.fillStyle = 'rgba(55,115,195,0.025)';
      const gap = 52;
      for (let gx = gap; gx < W; gx += gap)
        for (let gy = gap; gy < H; gy += gap) {
          ctx.beginPath(); ctx.arc(gx, gy, 0.65, 0, Math.PI * 2); ctx.fill();
        }

      // ── Project icosahedron ────────────────────────────────────────────────
      const iP = ICO_V.map(([x, y, z]) => {
        const [a, b, c] = rotXY(x, y, z, rx, ry);
        return persp(a, b, c, cx, cy, s);
      });

      // ── Icosahedron faces (painter's, very subtle fill) ────────────────────
      const faces = ICO_F.map(([a, b, c]) => {
        // Normal Z (backface culling approximation via cross product Z)
        const [ax, ay] = [iP[a].sx - cx, iP[a].sy - cy];
        const [bx, by] = [iP[b].sx - cx, iP[b].sy - cy];
        const [ccx, ccy] = [iP[c].sx - cx, iP[c].sy - cy];
        const e1x = bx - ax, e1y = by - ay;
        const e2x = ccx - ax, e2y = ccy - ay;
        const nz = e1x * e2y - e1y * e2x; // 2D cross product (positive = front)
        const avgZ = (iP[a].z + iP[b].z + iP[c].z) / 3;
        return { a, b, c, nz, avgZ };
      }).sort((a, b) => a.avgZ - b.avgZ);

      for (const { a, b, c, nz } of faces) {
        const depth = Math.max(0, nz);
        if (depth < 1) continue; // skip back-facing
        const alpha = 0.008 + (depth / 50000) * 0.05;
        ctx.beginPath();
        ctx.moveTo(iP[a].sx, iP[a].sy);
        ctx.lineTo(iP[b].sx, iP[b].sy);
        ctx.lineTo(iP[c].sx, iP[c].sy);
        ctx.closePath();
        ctx.fillStyle = `rgba(80,170,240,${Math.min(alpha, 0.06)})`;
        ctx.fill();
      }

      // ── Icosahedron edges ─────────────────────────────────────────────────
      for (const [a, b] of ICO_E) {
        const pa = iP[a], pb = iP[b];
        const dA = (pa.z + 1) / 2, dB = (pb.z + 1) / 2;
        const avgD = (dA + dB) / 2;
        const hue  = 188 + avgD * 28;

        const gr = ctx.createLinearGradient(pa.sx, pa.sy, pb.sx, pb.sy);
        gr.addColorStop(0, `hsla(${hue},90%,65%,${0.15 + dA * 0.75})`);
        gr.addColorStop(1, `hsla(${hue},90%,65%,${0.15 + dB * 0.75})`);

        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);
        ctx.strokeStyle = gr;
        ctx.lineWidth   = 0.8 + avgD * 2.8;
        ctx.stroke();
      }

      // ── Icosahedron vertices (glowing dots, no labels) ─────────────────────
      for (const { sx, sy, z } of iP) {
        const d = (z + 1) / 2;
        const r = 1.8 + d * 3.2;
        // Halo
        ctx.beginPath();
        ctx.arc(sx, sy, r * 3.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99,179,237,${0.03 + d * 0.1})`;
        ctx.fill();
        // Core
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(210,240,255,${0.35 + d * 0.65})`;
        ctx.fill();
      }

      // ── Inner octahedron edges ─────────────────────────────────────────────
      const oP = OCT_V.map(([x, y, z]) => {
        const [a, b, c] = rotXY(x, y, z, rxO, ryO);
        return persp(a, b, c, cx, cy, sOct);
      });

      for (const [a, b] of OCT_E) {
        const pa = oP[a], pb = oP[b];
        const dA = (pa.z + 1) / 2, dB = (pb.z + 1) / 2;
        const avgD = (dA + dB) / 2;

        const gr = ctx.createLinearGradient(pa.sx, pa.sy, pb.sx, pb.sy);
        gr.addColorStop(0, `hsla(268,75%,72%,${0.12 + dA * 0.7})`);
        gr.addColorStop(1, `hsla(268,75%,72%,${0.12 + dB * 0.7})`);

        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);
        ctx.strokeStyle = gr;
        ctx.lineWidth   = 0.6 + avgD * 2.0;
        ctx.stroke();
      }

      // ── Octahedron vertices ───────────────────────────────────────────────
      for (const { sx, sy, z } of oP) {
        const d = (z + 1) / 2;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.2 + d * 2.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(185,155,255,${0.3 + d * 0.7})`;
        ctx.fill();
      }

      // ── Central pulse glow ────────────────────────────────────────────────
      const pr = s * 0.07 * (1 + 0.35 * Math.sin(t * 2.8));
      const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, pr * 4);
      cg.addColorStop(0,   `rgba(120,200,255,${0.5 + 0.2 * Math.sin(t * 2.8)})`);
      cg.addColorStop(0.4, 'rgba(99,179,237,0.12)');
      cg.addColorStop(1,   'rgba(99,179,237,0)');
      ctx.beginPath();
      ctx.arc(cx, cy, pr * 4, 0, Math.PI * 2);
      ctx.fillStyle = cg;
      ctx.fill();
      // Bright center core
      ctx.beginPath();
      ctx.arc(cx, cy, pr * 0.9, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(220,245,255,0.95)';
      ctx.fill();

      timeRef.current  += 0.012;
      baseAngle.current += 0.004;
      rafRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => { cancelAnimationFrame(rafRef.current); window.removeEventListener('resize', resize); };
  }, []);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      <style>{`
        .cs-card {
          opacity:0;
          transform:translateY(52px) scale(0.96);
          transition:opacity .9s cubic-bezier(.22,1,.36,1),transform .9s cubic-bezier(.22,1,.36,1);
        }
        .cs-card.cs-in {
          opacity:1; transform:translateY(0) scale(1);
          animation:csBorder 4s ease-in-out infinite;
        }
        @keyframes csBorder {
          0%,100%{box-shadow:0 0 0 1px rgba(99,179,237,.18),0 32px 90px rgba(0,0,0,.65),0 0 55px rgba(49,130,206,.07);}
          50%    {box-shadow:0 0 0 1px rgba(99,179,237,.40),0 32px 90px rgba(0,0,0,.65),0 0 80px rgba(99,179,237,.16);}
        }
        .cs-f1{opacity:0;animation:csUp .6s .40s cubic-bezier(.22,1,.36,1) forwards;}
        .cs-f2{opacity:0;animation:csUp .6s .55s cubic-bezier(.22,1,.36,1) forwards;}
        .cs-f3{opacity:0;animation:csUp .6s .70s cubic-bezier(.22,1,.36,1) forwards;}
        .cs-f4{opacity:0;animation:csUp .6s .83s cubic-bezier(.22,1,.36,1) forwards;}
        @keyframes csUp{from{opacity:0;transform:translateY(20px);}to{opacity:1;transform:translateY(0);}}

        @keyframes csIconPulse{0%,100%{filter:drop-shadow(0 0 7px rgba(99,179,237,.7));}50%{filter:drop-shadow(0 0 20px rgba(99,179,237,1));}}
        .cs-icon{animation:csIconPulse 2.6s ease-in-out infinite;}

        .cs-input{
          width:100%;box-sizing:border-box;
          background:rgba(6,14,42,.72);
          border:1px solid rgba(99,179,237,.14);
          border-radius:13px;color:#e2e8f0;
          font-size:.87rem;font-family:Inter,system-ui,sans-serif;
          padding:.78rem 1rem .78rem 2.75rem;
          outline:none;
          transition:border-color .22s,box-shadow .22s,background .22s;
        }
        .cs-input::placeholder{color:rgba(100,116,139,.5);}
        .cs-input:focus{
          background:rgba(10,22,60,.8);
          border-color:rgba(99,179,237,.52);
          box-shadow:0 0 0 3px rgba(99,179,237,.1),0 0 22px rgba(99,179,237,.06);
        }
        .cs-input-pr{padding-right:3rem;}

        .cs-btn{
          position:relative;overflow:hidden;width:100%;
          padding:.9rem 1rem;border:none;border-radius:14px;
          background:linear-gradient(135deg,#2b6cb0 0%,#4299e1 52%,#63b3ed 100%);
          color:#fff;font-size:.9rem;font-weight:700;letter-spacing:.025em;
          font-family:Inter,system-ui,sans-serif;cursor:pointer;
          box-shadow:0 6px 28px rgba(66,153,225,.38);
          transition:transform .13s,box-shadow .13s;
        }
        .cs-btn:not(:disabled):hover {transform:scale(1.025);box-shadow:0 8px 36px rgba(66,153,225,.52);}
        .cs-btn:not(:disabled):active{transform:scale(0.97); box-shadow:0 2px 12px rgba(66,153,225,.3);}
        .cs-btn:disabled{opacity:.52;cursor:not-allowed;}

        .cs-ripple{
          position:absolute;border-radius:50%;
          background:rgba(255,255,255,.28);pointer-events:none;
          transform:translate(-50%,-50%) scale(0);
          animation:csRipple .7s ease-out forwards;
        }
        @keyframes csRipple{to{transform:translate(-50%,-50%) scale(14);opacity:0;}}

        .cs-spin{animation:csSpin .85s linear infinite;}
        @keyframes csSpin{to{transform:rotate(360deg);}}

        .cs-err{animation:csShake .4s ease;}
        @keyframes csShake{0%,100%{transform:translateX(0);}20%,60%{transform:translateX(-5px);}40%,80%{transform:translateX(5px);}}
      `}</style>

      {/* 3D Canvas */}
      <canvas ref={canvasRef} style={{ position:'fixed', inset:0, width:'100%', height:'100%', zIndex:0, display:'block' }} />

      {/* Login wrapper */}
      <div style={{ position:'relative', zIndex:10, minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'1.25rem' }}>

        {/* Glass card */}
        <div
          className={`cs-card ${mounted ? 'cs-in' : ''}`}
          style={{
            width:'100%', maxWidth:'428px',
            background:'rgba(7,14,42,.64)',
            backdropFilter:'blur(28px)', WebkitBackdropFilter:'blur(28px)',
            border:'1px solid rgba(99,179,237,.18)',
            borderRadius:'28px', padding:'2.6rem 2.4rem',
          }}
        >
          {/* Brand */}
          <div className="cs-f1" style={{ textAlign:'center', marginBottom:'2.2rem' }}>
            <div style={{ marginBottom:'1rem', display:'flex', justifyContent:'center' }}>
              <svg className="cs-icon" width="48" height="48" viewBox="0 0 48 48" fill="none">
                <rect x="2"  y="16" width="18" height="16" rx="8" stroke="#63b3ed" strokeWidth="2.5" fill="rgba(99,179,237,.08)"/>
                <rect x="6"  y="20" width="10" height="8"  rx="4" fill="rgba(99,179,237,.18)"/>
                <rect x="28" y="16" width="18" height="16" rx="8" stroke="#4299e1" strokeWidth="2.5" fill="rgba(66,153,225,.08)"/>
                <rect x="32" y="20" width="10" height="8"  rx="4" fill="rgba(66,153,225,.18)"/>
                <line x1="20" y1="24" x2="28" y2="24" stroke="#63b3ed" strokeWidth="2.5" strokeLinecap="round"/>
                <circle cx="24" cy="24" r="2.2" fill="#63b3ed" opacity=".85"/>
              </svg>
            </div>
            <h1 style={{ margin:0, lineHeight:1.05, fontSize:'2.1rem', fontWeight:900, letterSpacing:'-.04em', color:'#fff' }}>
              Chain<span style={{ color:'#63b3ed' }}>Sync</span>
            </h1>
            <p style={{ marginTop:'.45rem', fontSize:'.65rem', fontWeight:700, letterSpacing:'.16em', textTransform:'uppercase', color:'rgba(148,163,184,.65)' }}>
              Enterprise Supply Chain Platform
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1.1rem' }}>
            {error && (
              <div className="cs-err" style={{ display:'flex', alignItems:'flex-start', gap:'.55rem', padding:'.78rem 1rem', background:'rgba(245,101,101,.1)', border:'1px solid rgba(245,101,101,.22)', borderRadius:'13px', color:'#fc8181', fontSize:'.78rem', fontWeight:600 }}>
                <AlertCircle style={{ width:15, height:15, flexShrink:0, marginTop:1 }} />
                {error}
              </div>
            )}

            {/* Email */}
            <div className="cs-f2">
              <label style={{ display:'block', fontSize:'.63rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'.13em', color:'rgba(148,163,184,.62)', marginBottom:'.44rem' }}>
                Authorized Email
              </label>
              <div style={{ position:'relative' }}>
                <Mail style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', width:15, height:15, color:'rgba(99,179,237,.42)', pointerEvents:'none' }} />
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@chainsync.in" className="cs-input" />
              </div>
            </div>

            {/* Password */}
            <div className="cs-f3">
              <label style={{ display:'block', fontSize:'.63rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'.13em', color:'rgba(148,163,184,.62)', marginBottom:'.44rem' }}>
                Security Password
              </label>
              <div style={{ position:'relative' }}>
                <KeyRound style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', width:15, height:15, color:'rgba(99,179,237,.42)', pointerEvents:'none' }} />
                <input
                  type={showPwd ? 'text' : 'password'} required
                  value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••" className="cs-input cs-input-pr"
                />
                <button
                  type="button" onClick={() => setShowPwd(v => !v)}
                  style={{ position:'absolute', right:11, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', padding:4, cursor:'pointer', display:'flex', color:'rgba(99,179,237,.4)', transition:'color .2s' }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'rgba(99,179,237,.85)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'rgba(99,179,237,.4)')}
                >
                  {showPwd ? <EyeOff style={{ width:15, height:15 }} /> : <Eye style={{ width:15, height:15 }} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <div className="cs-f4" style={{ marginTop:'.4rem' }}>
              <button type="submit" disabled={loading} className="cs-btn" onClick={addRipple}>
                {ripples.map(r => (
                  <span key={r.id} className="cs-ripple" style={{ left:r.x, top:r.y, width:28, height:28 }} />
                ))}
                {loading ? (
                  <span style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'.5rem' }}>
                    <svg className="cs-spin" width="17" height="17" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,.25)" strokeWidth="3"/>
                      <path d="M12 2a10 10 0 0 1 10 10" stroke="#fff" strokeWidth="3" strokeLinecap="round"/>
                    </svg>
                    Authenticating…
                  </span>
                ) : (
                  <span style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'.4rem' }}>
                    Access Dashboard
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </span>
                )}
              </button>
            </div>
          </form>

          <div style={{ marginTop:'1.6rem', paddingTop:'1.2rem', borderTop:'1px solid rgba(99,179,237,.07)', textAlign:'center' }}>
            <p style={{ fontSize:'.62rem', color:'rgba(100,116,139,.65)', fontWeight:500 }}>
              ChainSync secure single-operator administration terminal
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
