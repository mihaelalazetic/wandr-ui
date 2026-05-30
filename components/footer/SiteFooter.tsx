'use client';

export function SiteFooter() {
  const links = {
    product: [
      { label: 'Features', href: '#' },
      { label: 'Pricing', href: '#' },
      { label: 'FAQ', href: '#' },
    ],
    company: [
      { label: 'About', href: '#' },
      { label: 'Blog', href: '#' },
      { label: 'Contact', href: '#' },
    ],
    legal: [
      { label: 'Privacy', href: '#' },
      { label: 'Terms', href: '#' },
      { label: 'Cookies', href: '#' },
    ],
  };

  return (
    <footer style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', backgroundColor: '#1A1030' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
        {/* Main content */}
        <div style={{ paddingTop: '64px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '48px', marginBottom: '48px' }}>
            {/* Brand */}
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px' }}>wandr</h3>
              <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.5)' }}>
                Plan personalized day-by-day itineraries for any destination.
              </p>
            </div>

            {/* Product */}
            <div>
              <h4 style={{ fontSize: '12px', fontWeight: 'bold', color: '#F2A7C3', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '24px' }}>
                Product
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {links.product.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.5)', textDecoration: 'none', transition: 'color 0.3s' }}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 style={{ fontSize: '12px', fontWeight: 'bold', color: '#F2A7C3', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '24px' }}>
                Company
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {links.company.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.5)', textDecoration: 'none', transition: 'color 0.3s' }}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 style={{ fontSize: '12px', fontWeight: 'bold', color: '#F2A7C3', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '24px' }}>
                Legal
              </h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {links.legal.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.5)', textDecoration: 'none', transition: 'color 0.3s' }}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Divider */}
          <div style={{ height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.1)' }} />
        </div>

        {/* Bottom section */}
        <div style={{ padding: '32px 0', textAlign: 'center' }}>
          <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.25)', margin: 0 }}>
            © {new Date().getFullYear()} wandr. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
