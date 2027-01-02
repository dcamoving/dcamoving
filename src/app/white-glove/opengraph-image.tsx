import { ImageResponse } from 'next/og';

export const alt = 'White-Glove & Luxury Estate Moving | DCA Moving Toronto & GTA';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

function StarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="#FBBF24">
      <path d="M10 1l2.39 4.84L17.3 6.7l-3.65 3.56.86 5.02L10 13l-4.51 2.37.86-5.02L2.7 6.8l4.91-.86L10 1z" />
    </svg>
  );
}

export default function WhiteGloveOpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #020617 0%, #0F172A 60%, #1E293B 100%)',
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Eyebrow */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '2px', background: '#F59E0B' }} />
            <span
              style={{
                color: '#F59E0B',
                fontSize: '22px',
                fontWeight: 700,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
              }}
            >
              Private Client Services
            </span>
          </div>
          <div style={{ display: 'flex', fontSize: '28px', fontWeight: 800 }}>
            <span>DCA&nbsp;</span>
            <span style={{ color: '#F59E0B' }}>Moving</span>
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              fontSize: '64px',
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: '-0.02em',
            }}
          >
            <span>White-Glove &amp; Luxury</span>
            <span style={{ color: '#FBBF24' }}>Estate Relocations.</span>
          </div>
          <div
            style={{
              fontSize: '26px',
              color: '#CBD5E1',
              maxWidth: '940px',
              lineHeight: 1.45,
            }}
          >
            Museum-grade fine art crating, antique logistics, multi-residence transitions,
            and dedicated executive oversight across Toronto &amp; the GTA.
          </div>
        </div>

        {/* Bottom Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(245, 158, 11, 0.35)',
            paddingTop: '24px',
            fontSize: '22px',
            color: '#E2E8F0',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <span>Absolute Discretion</span>
            <span style={{ color: '#F59E0B' }}>•</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <StarIcon />
              <span>5.0 on Google · 200+ Reviews</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '24px', color: '#FBBF24', fontWeight: 700 }}>
            <span>(416) 832-7474</span>
            <span style={{ color: '#FFFFFF' }}>dcamoving.ca/white-glove</span>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
