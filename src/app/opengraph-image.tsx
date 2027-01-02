import { ImageResponse } from 'next/og';

export const alt = "DCA Moving — Toronto's Top-Rated Movers | 5.0 Google Reviews";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

function StarIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="#FBBF24">
      <path d="M10 1l2.39 4.84L17.3 6.7l-3.65 3.56.86 5.02L10 13l-4.51 2.37.86-5.02L2.7 6.8l4.91-.86L10 1z" />
    </svg>
  );
}

export default function OpenGraphImage() {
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
          background: 'linear-gradient(135deg, #071A33 0%, #0B2545 58%, #132E52 100%)',
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Row: Brand & 5.0 Google Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '14px',
                background: '#FF7A1A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '30px',
                fontWeight: 800,
                color: '#0B2545',
              }}
            >
              D
            </div>
            <div style={{ display: 'flex', fontSize: '36px', fontWeight: 800, letterSpacing: '-0.02em' }}>
              <span>DCA&nbsp;</span>
              <span style={{ color: '#FF7A1A' }}>Moving</span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              background: 'rgba(255, 255, 255, 0.12)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              borderRadius: '999px',
              padding: '12px 24px',
              fontSize: '22px',
              fontWeight: 700,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <StarIcon />
              <StarIcon />
              <StarIcon />
              <StarIcon />
              <StarIcon />
            </div>
            <span>5.0 on Google · 200+ Reviews</span>
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              fontSize: '68px',
              fontWeight: 800,
              lineHeight: 1.06,
              letterSpacing: '-0.03em',
            }}
          >
            <span>Toronto&apos;s Top-Rated Movers.</span>
            <span style={{ color: '#FF7A1A' }}>Zero Damage. Zero Drama.</span>
          </div>
          <div
            style={{
              fontSize: '27px',
              color: 'rgba(255, 255, 255, 0.82)',
              maxWidth: '960px',
              lineHeight: 1.4,
            }}
          >
            Owner-operated residential &amp; luxury estate moving across Toronto &amp; the GTA.
            Free in-home estimates by Denis himself.
          </div>
        </div>

        {/* Bottom Contact Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '2px solid rgba(255, 122, 26, 0.45)',
            paddingTop: '24px',
            fontSize: '24px',
            fontWeight: 600,
            color: 'rgba(255, 255, 255, 0.9)',
          }}
        >
          <div style={{ display: 'flex', gap: '28px' }}>
            <span>Fully Insured</span>
            <span style={{ color: '#FF7A1A' }}>•</span>
            <span>Serving the GTA Since 2017</span>
          </div>
          <div style={{ display: 'flex', gap: '24px', color: '#FF7A1A', fontWeight: 800 }}>
            <span>(416) 832-7474</span>
            <span style={{ color: '#FFFFFF' }}>dcamoving.ca</span>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
