'use client';

import { useState } from 'react';
import { imageUrl } from '@/lib/api';

export function Gallery({ images, title }: { images: number[]; title: string }) {
  const [current, setCurrent] = useState(0);
  if (!images.length) return <div className="gallery"><div className="main">Sin fotos cargadas</div></div>;
  return (
    <div className="gallery">
      <div className="main">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl(images[current])} alt={`${title} — foto ${current + 1}`} />
      </div>
      {images.length > 1 && (
        <div className="thumbs">
          {images.map((id, i) => (
            <button key={id} type="button" aria-label={`Ver foto ${i + 1}`} aria-current={i === current} onClick={() => setCurrent(i)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl(id)} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
