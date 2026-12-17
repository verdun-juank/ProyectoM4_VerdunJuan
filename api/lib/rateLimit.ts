import { FieldValue, Timestamp } from 'firebase-admin/firestore';

import { adminDb } from './firebaseAdmin';

const MAX_REQUESTS = 5;
const WINDOW_MS = 60 * 1000;

export async function checkRateLimit(
  userId: string
): Promise<boolean> {
  const rateLimitRef = adminDb
    .collection('emailRateLimits')
    .doc(userId);

  return adminDb.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(rateLimitRef);

    const now = Date.now();

    if (!snapshot.exists) {
      transaction.set(rateLimitRef, {
        count: 1,
        windowStartedAt: Timestamp.fromMillis(now),
        updatedAt: FieldValue.serverTimestamp(),
      });

      return true;
    }

    const data = snapshot.data();

    const count = data?.count;
    const windowStartedAt = data?.windowStartedAt;

    if (
      typeof count !== 'number' ||
      !(windowStartedAt instanceof Timestamp)
    ) {
      transaction.set(rateLimitRef, {
        count: 1,
        windowStartedAt: Timestamp.fromMillis(now),
        updatedAt: FieldValue.serverTimestamp(),
      });

      return true;
    }

    const elapsedTime = now - windowStartedAt.toMillis();

    if (elapsedTime >= WINDOW_MS) {
      transaction.set(rateLimitRef, {
        count: 1,
        windowStartedAt: Timestamp.fromMillis(now),
        updatedAt: FieldValue.serverTimestamp(),
      });

      return true;
    }

    if (count >= MAX_REQUESTS) {
      return false;
    }

    transaction.update(rateLimitRef, {
      count: count + 1,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return true;
  });
}