// Twitter/X share image for /invite — reuses the Open Graph renderer. The
// route-segment config must be declared locally so Next can statically parse it.
export { default } from './opengraph-image';

export const runtime = 'nodejs';
export const alt = 'Шинэ жилийн үдэшлэг — Гэр бүлийн урилга';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/jpeg';
