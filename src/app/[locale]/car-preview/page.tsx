import { notFound } from 'next/navigation';
import { CarPreview } from './CarPreview';

/** Solo en desarrollo: lienzo de 1600×1000 para generar public/images/auto-3-negro.webp (npm run snapshot:car). */
export default function CarPreviewPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <CarPreview />;
}
