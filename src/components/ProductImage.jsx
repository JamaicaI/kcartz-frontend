import { useState } from 'react';

// Shows the product photo, or a soft placeholder with the group's initial
export default function ProductImage({ src, name, groupName, small = false }) {
  const [broken, setBroken] = useState(false);
  const className = small ? 'thumb' : 'product-image';
  if (!src || broken) {
    return (
      <div className={`${className} placeholder`} aria-label={name}>
        {(groupName || name || '?').charAt(0)}
      </div>
    );
  }
  return <img className={className} src={src} alt={name} onError={() => setBroken(true)} />;
}
