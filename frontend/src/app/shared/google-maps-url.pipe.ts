import { inject, Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

const GOOGLE_MAPS_EMBED_PREFIX = 'https://maps.google.com/maps?q=';
const GOOGLE_MAPS_EMBED_SUFFIX = '&output=embed';
const GOOGLE_MAPS_SEARCH_PREFIX = 'https://www.google.com/maps/search/?api=1&query=';

export function buildGoogleMapsQuery(
  address: string | null | undefined,
  city?: string | null | undefined,
): string | null {
  const trimmedAddress = (address ?? '').trim();
  if (!trimmedAddress) {
    return null;
  }
  const trimmedCity = (city ?? '').trim();
  return trimmedCity ? `${trimmedAddress}, ${trimmedCity}` : trimmedAddress;
}

export function buildGoogleMapsSearchUrl(
  address: string | null | undefined,
  city?: string | null | undefined,
): string | null {
  const query = buildGoogleMapsQuery(address, city);
  if (!query) {
    return null;
  }
  return `${GOOGLE_MAPS_SEARCH_PREFIX}${encodeURIComponent(query)}`;
}

@Pipe({
  name: 'googleMapsEmbed',
  standalone: true,
})
export class GoogleMapsEmbedPipe implements PipeTransform {
  private readonly sanitizer = inject(DomSanitizer);

  transform(
    address: string | null | undefined,
    city?: string | null | undefined,
  ): SafeResourceUrl | null {
    const query = buildGoogleMapsQuery(address, city);
    if (!query) {
      return null;
    }

    const embedUrl = `${GOOGLE_MAPS_EMBED_PREFIX}${encodeURIComponent(query)}${GOOGLE_MAPS_EMBED_SUFFIX}`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(embedUrl);
  }
}
