import { forwardRef } from 'react';

export const CameraFeed = forwardRef<HTMLVideoElement>((_, ref) => (
  <video
    ref={ref}
    autoPlay
    playsInline
    muted
    className="absolute inset-0 h-full w-full -scale-x-100 object-cover"
  />
));

CameraFeed.displayName = 'CameraFeed';