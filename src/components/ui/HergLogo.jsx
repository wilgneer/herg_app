/**
 * HERG logo using the real image asset.
 * withBg is kept for API compatibility but the image already has the black background.
 */
export default function HergLogo({ size = 48 }) {
  return (
    <img
      src="/logo.png"
      alt="HERG"
      width={size}
      height={size}
      style={{ borderRadius: '22%', display: 'block', objectFit: 'cover' }}
      draggable={false}
    />
  );
}
