-- Fix OrderItem.productId / ServiceBooking.userId nullability for guest & non-product checkouts,
-- add missing Course FK on OrderItem, standardize onDelete behaviors, and add hot-path indexes.

-- 1. OrderItem: allow nullable productId for COURSE/SERVICE items and add Course FK
ALTER TABLE `order_items` DROP FOREIGN KEY `order_items_productId_fkey`;
ALTER TABLE `order_items` MODIFY COLUMN `productId` INTEGER NULL;
CREATE INDEX `order_items_courseId_idx` ON `order_items`(`courseId`);
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_courseId_fkey` FOREIGN KEY (`courseId`) REFERENCES `courses`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- 2. ServiceBooking: allow nullable userId for guest checkouts & add orderId index
ALTER TABLE `service_bookings` DROP FOREIGN KEY `service_bookings_userId_fkey`;
ALTER TABLE `service_bookings` MODIFY COLUMN `userId` VARCHAR(191) NULL;
CREATE INDEX `service_bookings_orderId_idx` ON `service_bookings`(`orderId`);
ALTER TABLE `service_bookings` ADD CONSTRAINT `service_bookings_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- 3. Standardize onDelete: CASCADE on user-owned / child tables
ALTER TABLE `daily_dose_completions` DROP FOREIGN KEY `daily_dose_completions_doseId_fkey`;
ALTER TABLE `daily_dose_completions` ADD CONSTRAINT `daily_dose_completions_doseId_fkey` FOREIGN KEY (`doseId`) REFERENCES `daily_doses`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `bookings` DROP FOREIGN KEY `bookings_userId_fkey`;
ALTER TABLE `bookings` ADD CONSTRAINT `bookings_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `therapy_sessions` DROP FOREIGN KEY `therapy_sessions_userId_fkey`;
ALTER TABLE `therapy_sessions` ADD CONSTRAINT `therapy_sessions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `packages` DROP FOREIGN KEY `packages_userId_fkey`;
ALTER TABLE `packages` ADD CONSTRAINT `packages_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `subscriptions` DROP FOREIGN KEY `subscriptions_userId_fkey`;
ALTER TABLE `subscriptions` ADD CONSTRAINT `subscriptions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `challenge_participations` DROP FOREIGN KEY `challenge_participations_userId_fkey`;
ALTER TABLE `challenge_participations` ADD CONSTRAINT `challenge_participations_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `challenge_participations` DROP FOREIGN KEY `challenge_participations_challengeId_fkey`;
ALTER TABLE `challenge_participations` ADD CONSTRAINT `challenge_participations_challengeId_fkey` FOREIGN KEY (`challengeId`) REFERENCES `challenges`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- 4. Add hot-path query indexes
CREATE INDEX `daily_dose_overrides_userId_startsAt_idx` ON `daily_dose_overrides`(`userId`, `startsAt`);
CREATE INDEX `daily_dose_deliveries_userId_deliveryStatus_idx` ON `daily_dose_deliveries`(`userId`, `deliveryStatus`);
CREATE INDEX `bookings_userId_status_idx` ON `bookings`(`userId`, `status`);
CREATE INDEX `bookings_bookingDatetime_idx` ON `bookings`(`bookingDatetime`);
CREATE INDEX `therapy_sessions_userId_sessionDate_idx` ON `therapy_sessions`(`userId`, `sessionDate`);
CREATE INDEX `packages_userId_idx` ON `packages`(`userId`);
CREATE INDEX `reels_isPublished_createdAt_idx` ON `reels`(`isPublished`, `createdAt`);
CREATE INDEX `content_views_userId_viewedAt_idx` ON `content_views`(`userId`, `viewedAt`);
CREATE INDEX `content_views_contentType_contentId_idx` ON `content_views`(`contentType`, `contentId`);
CREATE INDEX `cosmic_notes_isPublished_weekOf_idx` ON `cosmic_notes`(`isPublished`, `weekOf`);
