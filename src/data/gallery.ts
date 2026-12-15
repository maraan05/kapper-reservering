import type { GalleryPhoto } from '../types/booking';

/**
 * Client haircut gallery displayed in the Horizontal Snap Carousel on the landing page.
 *
 * When Andrea sends real client photos:
 * 1. Drop optimized images (e.g. .jpg / .webp, ~4:5 portrait) into `public/gallery/`
 *    such as `public/gallery/cut-1.jpg`.
 * 2. Set `imageSrc: '/gallery/cut-1.jpg'` on the matching item below.
 */
export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'cut-1',
    titleNl: 'Mid skin fade',
    titleEn: 'Mid skin fade',
    captionNl: 'Strakke overloop met natuurlijke textuur bovenop',
    captionEn: 'Clean transition with natural texture on top',
    studioSurface: '1',
  },
  {
    id: 'cut-2',
    titleNl: 'Classic taper',
    titleEn: 'Classic taper',
    captionNl: 'Verzorgde zij- en achterkant met zachte lijn',
    captionEn: 'Refined sides and neckline with a soft finish',
    studioSurface: '2',
  },
  {
    id: 'cut-3',
    titleNl: 'Textured crop',
    titleEn: 'Textured crop',
    captionNl: 'Kort geknipt met moderne structuur',
    captionEn: 'Short cut with modern movement and structure',
    studioSurface: '3',
  },
  {
    id: 'cut-4',
    titleNl: 'Baard & contouren',
    titleEn: 'Beard & line-up',
    captionNl: 'Scherpe contouren en strak bijgewerkte baard',
    captionEn: 'Crisp contours and shaped beard trim',
    studioSurface: '1',
  },
  {
    id: 'cut-5',
    titleNl: 'Schaarcoupe',
    titleEn: 'Scissor cut',
    captionNl: 'Volledig met de schaar in model gebracht',
    captionEn: 'Shaped entirely with scissors for natural fall',
    studioSurface: '2',
  },
  {
    id: 'cut-6',
    titleNl: 'Low fade',
    titleEn: 'Low fade',
    captionNl: 'Subtiele overloop met behoud van lengte',
    captionEn: 'Subtle low fade keeping natural volume',
    studioSurface: '3',
  },
];
