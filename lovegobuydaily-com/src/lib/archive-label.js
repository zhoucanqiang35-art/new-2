// Only confirmed records from qc-preview count toward the QC filter.
// These listing photos are kept separately, even when a warehouse mark is visible.
export function referenceLabel(url,lookup=false){
  if(url?.startsWith('/inspections/seller-'))return 'Archived seller photos for comparing colors and styles. No confirmed warehouse QC.'
  if(url?.startsWith('/inspections/stamp-7846370100-'))return 'Packaging only. The shoes and order are unverified.'
  if(url?.startsWith('/inspections/stamp-'))return 'Archived listing photos with warehouse watermarks. The exact order and variant are unverified.'
  if(url?.startsWith('/inspections/mat-'))return 'Archived listing photos with a measuring mat. The exact order and variant are unverified.'
  if(url?.startsWith('/inspections/weigh-'))return 'Shared weighing photo from multiple listings. The exact order and variant are unverified.'
  if(url?.startsWith('/inspections/shared-'))return 'Shared archive photo. Multiple listings use this image. The exact item is unverified.'
  return lookup?'Archived reference photos · Listing images only. Warehouse origin unverified.':'Listing images only. Warehouse origin unverified.'
}
