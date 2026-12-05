export const pageSize = 25;
export const productBucketCount = 32;

export function productBucket(id) {
  return Number(id) % productBucketCount;
}
