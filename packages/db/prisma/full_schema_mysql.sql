-- CreateTable
CREATE TABLE `accounts` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `type` VARCHAR(191) NOT NULL,
    `provider` VARCHAR(191) NOT NULL,
    `providerAccountId` VARCHAR(191) NOT NULL,
    `refresh_token` TEXT NULL,
    `access_token` TEXT NULL,
    `expires_at` INTEGER NULL,
    `token_type` VARCHAR(191) NULL,
    `scope` VARCHAR(191) NULL,
    `id_token` TEXT NULL,
    `session_state` VARCHAR(191) NULL,

    INDEX `accounts_userId_idx`(`userId`),
    UNIQUE INDEX `accounts_provider_providerAccountId_key`(`provider`, `providerAccountId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sessions` (
    `id` VARCHAR(191) NOT NULL,
    `sessionToken` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `expires` DATETIME(3) NOT NULL,
    `userAgent` VARCHAR(191) NULL,
    `ipAddress` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `sessions_sessionToken_key`(`sessionToken`),
    INDEX `sessions_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `verification_tokens` (
    `identifier` VARCHAR(191) NOT NULL,
    `token` VARCHAR(191) NOT NULL,
    `expires` DATETIME(3) NOT NULL,

    UNIQUE INDEX `verification_tokens_token_key`(`token`),
    UNIQUE INDEX `verification_tokens_identifier_token_key`(`identifier`, `token`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `users` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `emailVerified` DATETIME(3) NULL,
    `name` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `image` VARCHAR(191) NULL,
    `passwordHash` TEXT NULL,
    `googleId` VARCHAR(191) NULL,
    `role` VARCHAR(191) NOT NULL DEFAULT 'user',
    `otpCode` VARCHAR(191) NULL,
    `otpExpires` DATETIME(3) NULL,
    `otpAttempts` INTEGER NOT NULL DEFAULT 0,
    `otpLockedUntil` DATETIME(3) NULL,
    `resetToken` VARCHAR(191) NULL,
    `resetTokenExpires` DATETIME(3) NULL,
    `verificationToken` VARCHAR(191) NULL,
    `verificationTokenExpires` DATETIME(3) NULL,
    `dob` DATETIME(3) NULL,
    `birthLat` DOUBLE NULL,
    `birthLng` DOUBLE NULL,
    `placeOfBirth` VARCHAR(191) NULL,
    `timeOfBirth` VARCHAR(191) NULL,
    `risingSign` VARCHAR(191) NULL,
    `sunSign` VARCHAR(191) NULL,
    `moonSign` VARCHAR(191) NULL,
    `dominantChakra` VARCHAR(191) NULL,
    `acquiredFromLeadId` VARCHAR(191) NULL,
    `firstUtmSource` VARCHAR(191) NULL,
    `firstUtmMedium` VARCHAR(191) NULL,
    `firstUtmCampaign` VARCHAR(191) NULL,
    `firstLandingPath` VARCHAR(191) NULL,
    `firstReferrer` TEXT NULL,
    `firstTrafficChannel` VARCHAR(191) NULL,
    `lastUtmSource` VARCHAR(191) NULL,
    `lastUtmMedium` VARCHAR(191) NULL,
    `lastUtmCampaign` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    UNIQUE INDEX `users_googleId_key`(`googleId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `profiles` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` VARCHAR(191) NOT NULL,
    `timezone` VARCHAR(191) NOT NULL DEFAULT 'Asia/Kolkata',
    `avatarUrl` VARCHAR(191) NULL,
    `bio` TEXT NULL,
    `progress` DOUBLE NOT NULL DEFAULT 0,
    `streakDays` INTEGER NOT NULL DEFAULT 0,
    `onboardingDone` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `profiles_userId_key`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `courses` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `subtitle` VARCHAR(191) NULL,
    `description` TEXT NOT NULL,
    `thumbnailUrl` VARCHAR(191) NULL,
    `thumbnailKey` VARCHAR(191) NULL,
    `trailerYoutubeId` VARCHAR(191) NULL,
    `instructorName` VARCHAR(191) NOT NULL DEFAULT 'Archana & Sejal Jain',
    `level` ENUM('ALL_LEVELS', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED') NOT NULL DEFAULT 'ALL_LEVELS',
    `priceINR` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `salePriceINR` DECIMAL(10, 2) NULL,
    `isPaid` BOOLEAN NOT NULL DEFAULT false,
    `priceCents` INTEGER NULL,
    `isPublished` BOOLEAN NOT NULL DEFAULT false,
    `totalDurationMinutes` INTEGER NOT NULL DEFAULT 0,
    `certificateEnabled` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `courses_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `course_modules` (
    `id` VARCHAR(191) NOT NULL,
    `courseId` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 1,
    `orderIndex` INTEGER NULL DEFAULT 1,
    `durationSec` INTEGER NULL,
    `isPreview` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `course_modules_courseId_sortOrder_idx`(`courseId`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `course_lessons` (
    `id` VARCHAR(191) NOT NULL,
    `moduleId` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `youtubeVideoId` VARCHAR(191) NOT NULL,
    `durationSeconds` INTEGER NOT NULL DEFAULT 0,
    `sortOrder` INTEGER NOT NULL DEFAULT 1,
    `isFreePreview` BOOLEAN NOT NULL DEFAULT false,
    `workbookPdfUrl` VARCHAR(191) NULL,
    `audioDownloadUrl` VARCHAR(191) NULL,
    `reflectionPrompt` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `course_lessons_moduleId_sortOrder_idx`(`moduleId`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `lesson_reflections` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `lessonId` VARCHAR(191) NOT NULL,
    `reflectionText` TEXT NOT NULL,
    `mood` INTEGER NULL,
    `isPrivate` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `lesson_reflections_userId_idx`(`userId`),
    UNIQUE INDEX `lesson_reflections_userId_lessonId_key`(`userId`, `lessonId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `lesson_progress` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `lessonId` VARCHAR(191) NOT NULL,
    `watchTimeSeconds` INTEGER NOT NULL DEFAULT 0,
    `maxWatchTimeSeconds` INTEGER NOT NULL DEFAULT 0,
    `isCompleted` BOOLEAN NOT NULL DEFAULT false,
    `completedAt` DATETIME(3) NULL,
    `lastPlayedPositionSec` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `lesson_progress_userId_isCompleted_idx`(`userId`, `isCompleted`),
    UNIQUE INDEX `lesson_progress_userId_lessonId_key`(`userId`, `lessonId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `course_enrollments` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `courseId` VARCHAR(191) NOT NULL,
    `status` ENUM('ACTIVE', 'COMPLETED', 'EXPIRED', 'CANCELLED') NOT NULL DEFAULT 'ACTIVE',
    `enrolledAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `completedAt` DATETIME(3) NULL,
    `orderId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `course_enrollments_userId_status_idx`(`userId`, `status`),
    UNIQUE INDEX `course_enrollments_userId_courseId_key`(`userId`, `courseId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `course_quizzes` (
    `id` VARCHAR(191) NOT NULL,
    `moduleId` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `passingScorePct` INTEGER NOT NULL DEFAULT 80,
    `questionsJson` JSON NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `course_quizzes_moduleId_idx`(`moduleId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `quiz_submissions` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `quizId` VARCHAR(191) NOT NULL,
    `scorePct` INTEGER NOT NULL,
    `isPassed` BOOLEAN NOT NULL DEFAULT false,
    `submittedAnswersJson` JSON NOT NULL,
    `submittedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `quiz_submissions_userId_quizId_idx`(`userId`, `quizId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `course_certificates` (
    `id` VARCHAR(191) NOT NULL,
    `certificateNumber` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `courseId` VARCHAR(191) NOT NULL,
    `issuedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `pdfUrl` VARCHAR(191) NOT NULL,
    `verificationHash` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `course_certificates_certificateNumber_key`(`certificateNumber`),
    UNIQUE INDEX `course_certificates_verificationHash_key`(`verificationHash`),
    UNIQUE INDEX `course_certificates_userId_courseId_key`(`userId`, `courseId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `course_reviews` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `courseId` VARCHAR(191) NOT NULL,
    `rating` INTEGER NOT NULL,
    `reviewText` TEXT NULL,
    `isFeatured` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `course_reviews_userId_courseId_key`(`userId`, `courseId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `products` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `sku` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NULL,
    `shortDescription` TEXT NULL,
    `description` TEXT NOT NULL,
    `category` VARCHAR(191) NOT NULL DEFAULT 'Crystals',
    `chakraAffinity` VARCHAR(191) NULL,
    `chakraAssociation` VARCHAR(191) NULL,
    `planetaryRuler` VARCHAR(191) NULL,
    `originCountry` VARCHAR(191) NOT NULL DEFAULT 'India',
    `priceINR` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `salePriceINR` DECIMAL(10, 2) NULL,
    `priceCents` INTEGER NOT NULL,
    `compareAtPriceCents` INTEGER NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'INR',
    `images` JSON NULL,
    `stockQuantity` INTEGER NOT NULL DEFAULT 100,
    `inventoryCount` INTEGER NOT NULL DEFAULT 100,
    `weightGrams` INTEGER NULL,
    `dimensionsCm` VARCHAR(191) NULL,
    `activationRitualText` TEXT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `isPublished` BOOLEAN NOT NULL DEFAULT true,
    `productType` VARCHAR(191) NOT NULL DEFAULT 'physical',
    `referenceId` INTEGER NULL,
    `tags` JSON NULL,
    `metadata` JSON NULL,
    `healingProperties` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `products_sku_key`(`sku`),
    UNIQUE INDEX `products_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `orders` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `orderNumber` VARCHAR(191) NULL,
    `userId` VARCHAR(191) NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'PENDING',
    `paymentStatus` VARCHAR(191) NOT NULL DEFAULT 'PENDING',
    `totalAmountINR` DECIMAL(10, 2) NULL,
    `discountAmountINR` DECIMAL(10, 2) NULL DEFAULT 0.00,
    `shippingAmountINR` DECIMAL(10, 2) NULL DEFAULT 0.00,
    `taxAmountINR` DECIMAL(10, 2) NULL DEFAULT 0.00,
    `gstBreakdown` JSON NULL,
    `totalCents` INTEGER NOT NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'INR',
    `paymentGateway` ENUM('CASHFREE', 'RAZORPAY', 'EAZEBUS', 'EASEBUZZ', 'EASEBUZZ_PRIMARY', 'EASEBUZZ_SECONDARY', 'PAY_ON_DELIVERY') NULL DEFAULT 'EASEBUZZ_PRIMARY',
    `gateway` VARCHAR(191) NULL DEFAULT 'EASEBUZZ_PRIMARY',
    `gatewayOrderId` VARCHAR(191) NULL,
    `gatewayPaymentId` VARCHAR(191) NULL,
    `easebuzzOrderId` VARCHAR(191) NULL,
    `easebuzzPaymentId` VARCHAR(191) NULL,
    `eazebusOrderId` VARCHAR(191) NULL,
    `eazebusPaymentId` VARCHAR(191) NULL,
    `paymentMeta` JSON NULL,
    `shippingAddress` JSON NULL,
    `billingAddress` JSON NULL,
    `trackingNumber` VARCHAR(191) NULL,
    `shippingCarrier` VARCHAR(191) NULL,
    `shippedAt` DATETIME(3) NULL,
    `deliveredAt` DATETIME(3) NULL,
    `fulfilledBy` VARCHAR(191) NULL,
    `customerEmail` VARCHAR(191) NULL,
    `customerName` VARCHAR(191) NULL,
    `customerPhone` VARCHAR(191) NULL,
    `activationGuideSent` BOOLEAN NOT NULL DEFAULT false,
    `preSessionBriefId` VARCHAR(191) NULL,
    `paidAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `orders_orderNumber_key`(`orderNumber`),
    UNIQUE INDEX `orders_gatewayOrderId_key`(`gatewayOrderId`),
    UNIQUE INDEX `orders_easebuzzOrderId_key`(`easebuzzOrderId`),
    UNIQUE INDEX `orders_eazebusOrderId_key`(`eazebusOrderId`),
    INDEX `orders_userId_status_idx`(`userId`, `status`),
    INDEX `orders_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `order_items` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `orderId` INTEGER NOT NULL,
    `productId` INTEGER NOT NULL,
    `courseId` VARCHAR(191) NULL,
    `itemType` VARCHAR(191) NOT NULL DEFAULT 'PRODUCT',
    `name` VARCHAR(191) NULL,
    `sku` VARCHAR(191) NULL,
    `title` VARCHAR(191) NULL,
    `unitPriceINR` DECIMAL(10, 2) NULL,
    `quantity` INTEGER NOT NULL DEFAULT 1,
    `totalPriceINR` DECIMAL(10, 2) NULL,
    `priceCents` INTEGER NOT NULL,

    INDEX `order_items_orderId_idx`(`orderId`),
    INDEX `order_items_productId_idx`(`productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `practitioner_profiles` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NULL,
    `slug` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `bio` TEXT NOT NULL,
    `avatarUrl` VARCHAR(191) NULL,
    `specialties` JSON NULL,
    `languages` JSON NULL,
    `experienceYears` INTEGER NOT NULL DEFAULT 10,
    `hourlyRateINR` DECIMAL(10, 2) NOT NULL DEFAULT 3500.00,
    `calBookingUrl` VARCHAR(191) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `rating` DOUBLE NOT NULL DEFAULT 5.0,
    `reviewCount` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `practitioner_profiles_userId_key`(`userId`),
    UNIQUE INDEX `practitioner_profiles_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `service_offerings` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `practitionerId` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `headline` VARCHAR(191) NULL,
    `description` TEXT NOT NULL,
    `serviceType` ENUM('ASTROLOGY_ARCHANA', 'SOMATIC_SEJAL', 'DUAL_SYNERGY', 'MENTORSHIP_INTENSIVE', 'VASTU_CONSULTATION', 'DISCOVERY_CALL') NOT NULL,
    `durationMinutes` INTEGER NOT NULL DEFAULT 60,
    `priceINR` DECIMAL(10, 2) NOT NULL,
    `salePriceINR` DECIMAL(10, 2) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `maxParticipants` INTEGER NOT NULL DEFAULT 1,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `service_offerings_slug_key`(`slug`),
    INDEX `service_offerings_practitionerId_isActive_idx`(`practitionerId`, `isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `service_bookings` (
    `id` VARCHAR(191) NOT NULL,
    `bookingReference` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `serviceOfferingId` VARCHAR(191) NULL,
    `practitionerName` VARCHAR(191) NOT NULL,
    `serviceType` ENUM('ASTROLOGY_ARCHANA', 'SOMATIC_SEJAL', 'DUAL_SYNERGY', 'MENTORSHIP_INTENSIVE', 'VASTU_CONSULTATION', 'DISCOVERY_CALL') NOT NULL,
    `status` ENUM('SCHEDULED', 'COMPLETED', 'RESCHEDULED', 'CANCELLED', 'NO_SHOW') NOT NULL DEFAULT 'SCHEDULED',
    `scheduledStartTime` DATETIME(3) NOT NULL,
    `scheduledEndTime` DATETIME(3) NOT NULL,
    `meetingUrl` VARCHAR(191) NULL,
    `calEventId` VARCHAR(191) NULL,
    `preSessionBriefJson` JSON NULL,
    `practitionerNotes` TEXT NULL,
    `prescriptionJson` JSON NULL,
    `feeINR` DECIMAL(10, 2) NOT NULL,
    `orderId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `service_bookings_bookingReference_key`(`bookingReference`),
    INDEX `service_bookings_userId_status_idx`(`userId`, `status`),
    INDEX `service_bookings_scheduledStartTime_idx`(`scheduledStartTime`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `consents` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` VARCHAR(191) NOT NULL,
    `key` VARCHAR(191) NOT NULL,
    `value` BOOLEAN NOT NULL,
    `version` VARCHAR(191) NOT NULL DEFAULT 'v1',
    `ipAddress` VARCHAR(191) NULL,
    `userAgent` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `consents_userId_idx`(`userId`),
    UNIQUE INDEX `consents_userId_key_key`(`userId`, `key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `events` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `eventId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NULL,
    `anonymousId` VARCHAR(191) NULL,
    `sessionId` VARCHAR(191) NULL,
    `pagePath` VARCHAR(191) NULL,
    `eventName` VARCHAR(191) NOT NULL,
    `payload` JSON NOT NULL,
    `source` VARCHAR(191) NOT NULL DEFAULT 'server',
    `forwarded` BOOLEAN NOT NULL DEFAULT false,
    `ipAddress` VARCHAR(191) NULL,
    `userAgent` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `events_eventId_key`(`eventId`),
    INDEX `events_eventName_createdAt_idx`(`eventName`, `createdAt`),
    INDEX `events_userId_eventName_idx`(`userId`, `eventName`),
    INDEX `events_anonymousId_createdAt_idx`(`anonymousId`, `createdAt`),
    INDEX `events_sessionId_createdAt_idx`(`sessionId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `journals` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NULL,
    `body` TEXT NOT NULL,
    `images` JSON NULL,
    `voiceNoteUrl` VARCHAR(191) NULL,
    `aiReflection` TEXT NULL,
    `practitionerVisible` BOOLEAN NOT NULL DEFAULT true,
    `mood` INTEGER NULL,
    `tags` JSON NULL,
    `isDeleted` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `journals_userId_isDeleted_createdAt_idx`(`userId`, `isDeleted`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `daily_doses` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NULL,
    `chakra` VARCHAR(191) NULL,
    `audioKey` VARCHAR(191) NOT NULL,
    `audioUrl` VARCHAR(191) NULL,
    `promptText` TEXT NOT NULL,
    `durationSec` INTEGER NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `scheduledFor` DATETIME(3) NULL,
    `publishDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `daily_doses_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `daily_dose_completions` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` VARCHAR(191) NOT NULL,
    `doseId` INTEGER NOT NULL,
    `completedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `daily_dose_completions_userId_doseId_key`(`userId`, `doseId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `progress_snapshots` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` VARCHAR(191) NOT NULL,
    `date` DATE NOT NULL,
    `score` DOUBLE NOT NULL,
    `sleepScore` DOUBLE NOT NULL DEFAULT 50,
    `activityScore` DOUBLE NOT NULL DEFAULT 0,
    `journalScore` DOUBLE NOT NULL DEFAULT 0,
    `wellbeingScore` DOUBLE NOT NULL DEFAULT 50,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `progress_snapshots_userId_date_key`(`userId`, `date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `achievements` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` VARCHAR(191) NOT NULL,
    `key` VARCHAR(191) NOT NULL,
    `metadata` JSON NULL,
    `earnedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `achievements_userId_key_key`(`userId`, `key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `health_syncs` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` VARCHAR(191) NOT NULL,
    `provider` VARCHAR(191) NOT NULL,
    `encryptedAccessToken` TEXT NULL,
    `encryptedRefreshToken` TEXT NULL,
    `tokenExpiresAt` DATETIME(3) NULL,
    `lastSyncAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `health_syncs_userId_provider_key`(`userId`, `provider`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `health_metrics` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` VARCHAR(191) NOT NULL,
    `metricDate` DATE NOT NULL,
    `sleepMinutes` INTEGER NULL,
    `sleepScore` INTEGER NULL,
    `steps` INTEGER NULL,
    `workoutMinutes` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `health_metrics_userId_metricDate_key`(`userId`, `metricDate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `daily_dose_overrides` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `practiceType` VARCHAR(191) NOT NULL,
    `instructionText` TEXT NOT NULL,
    `startsAt` DATETIME(3) NOT NULL,
    `durationDays` INTEGER NOT NULL,
    `source` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `daily_dose_deliveries` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `date` DATE NOT NULL,
    `contentJson` TEXT NOT NULL,
    `deliveredAt` DATETIME(3) NULL,
    `openedAt` DATETIME(3) NULL,
    `completedAt` DATETIME(3) NULL,
    `channel` VARCHAR(191) NOT NULL DEFAULT 'whatsapp',
    `deliveryStatus` VARCHAR(191) NOT NULL DEFAULT 'pending',
    `failureReason` VARCHAR(191) NULL,
    `overrideSource` VARCHAR(191) NULL,

    UNIQUE INDEX `daily_dose_deliveries_userId_date_key`(`userId`, `date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_portal_data` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `chakraSelected` VARCHAR(191) NULL,
    `archetypeSelected` VARCHAR(191) NULL,
    `tarotCard` VARCHAR(191) NULL,
    `tarotTheme` VARCHAR(191) NULL,
    `intentionText` TEXT NULL,
    `q1Answer` VARCHAR(191) NULL,
    `q2Answer` VARCHAR(191) NULL,
    `q3Answer` VARCHAR(191) NULL,
    `q4Answer` VARCHAR(191) NULL,
    `q5Answer` VARCHAR(191) NULL,
    `q6Answer` VARCHAR(191) NULL,
    `q7Answer` VARCHAR(191) NULL,
    `nervousSystemScore` VARCHAR(191) NULL,
    `relationshipScore` VARCHAR(191) NULL,
    `childhoodScore` VARCHAR(191) NULL,
    `financialScore` VARCHAR(191) NULL,
    `profileResult` VARCHAR(191) NULL,
    `isOfflineSync` BOOLEAN NOT NULL DEFAULT false,
    `clientRecordedAt` DATETIME(3) NULL,
    `portalCompletedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `user_portal_data_userId_key`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `interaction_telemetry` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NULL,
    `sessionId` VARCHAR(191) NOT NULL,
    `stepNumber` INTEGER NOT NULL,
    `rageClicksCount` INTEGER NOT NULL DEFAULT 0,
    `deadClicksCount` INTEGER NOT NULL DEFAULT 0,
    `hesitationDwellMs` INTEGER NOT NULL DEFAULT 0,
    `cursorVelocityAvg` DOUBLE NULL,
    `inferredState` VARCHAR(191) NULL,
    `payload` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `interaction_telemetry_sessionId_stepNumber_idx`(`sessionId`, `stepNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bookings` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `practitioner` VARCHAR(191) NOT NULL,
    `serviceType` VARCHAR(191) NOT NULL,
    `bookingDatetime` DATETIME(3) NOT NULL,
    `durationMinutes` INTEGER NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
    `amountPaid` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `razorpayPaymentId` VARCHAR(191) NULL,
    `zoomLink` VARCHAR(191) NULL,
    `calendlyEventId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `therapy_sessions` (
    `id` VARCHAR(191) NOT NULL,
    `bookingId` VARCHAR(191) NULL,
    `userId` VARCHAR(191) NOT NULL,
    `practitioner` VARCHAR(191) NOT NULL,
    `sessionDate` DATETIME(3) NOT NULL,
    `keyThemes` JSON NULL,
    `practicesAssigned` JSON NULL,
    `nextSessionRecommendation` TEXT NULL,
    `distressFlag` BOOLEAN NOT NULL DEFAULT false,
    `recordingUrl` VARCHAR(191) NULL,
    `notesSubmittedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `therapy_sessions_bookingId_key`(`bookingId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `packages` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `packageType` VARCHAR(191) NOT NULL,
    `sessionsTotal` INTEGER NOT NULL,
    `sessionsUsed` INTEGER NOT NULL DEFAULT 0,
    `amountPaid` DECIMAL(10, 2) NOT NULL,
    `purchasedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `expiresAt` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `community_members` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `tier` VARCHAR(191) NOT NULL DEFAULT 'free',
    `joinedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `lastActiveAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `circlesAttended` INTEGER NOT NULL DEFAULT 0,
    `challengesCompleted` INTEGER NOT NULL DEFAULT 0,

    UNIQUE INDEX `community_members_userId_key`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `subscriptions` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `plan` VARCHAR(191) NOT NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `startDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `nextBillingDate` DATETIME(3) NOT NULL,
    `razorpaySubscriptionId` VARCHAR(191) NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'active',

    UNIQUE INDEX `subscriptions_userId_key`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `live_circles` (
    `id` VARCHAR(191) NOT NULL,
    `host` VARCHAR(191) NOT NULL,
    `topic` VARCHAR(191) NOT NULL,
    `scheduledAt` DATETIME(3) NOT NULL,
    `zoomLink` VARCHAR(191) NOT NULL,
    `attendeeCount` INTEGER NOT NULL DEFAULT 0,
    `recordingUrl` VARCHAR(191) NULL,
    `recordingAvailableAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `live_circle_rsvps` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `circleId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `live_circle_rsvps_userId_circleId_key`(`userId`, `circleId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `challenges` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `durationDays` INTEGER NOT NULL,
    `profileTargets` JSON NULL,
    `chakraTargets` JSON NULL,
    `startDate` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `challenge_participations` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `challengeId` VARCHAR(191) NOT NULL,
    `enrolledAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `daysCompleted` INTEGER NOT NULL DEFAULT 0,
    `lastCheckInAt` DATE NULL,
    `completedAt` DATETIME(3) NULL,

    UNIQUE INDEX `challenge_participations_userId_challengeId_key`(`userId`, `challengeId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `chakra_reveals` (
    `id` VARCHAR(191) NOT NULL,
    `chakraName` VARCHAR(191) NOT NULL,
    `heading` VARCHAR(191) NOT NULL,
    `sub` VARCHAR(191) NOT NULL,
    `blockedText` TEXT NOT NULL,
    `showsUpAs` TEXT NOT NULL,

    UNIQUE INDEX `chakra_reveals_chakraName_key`(`chakraName`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `archetype_reveals` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `icon` VARCHAR(191) NOT NULL,
    `gift` TEXT NOT NULL,
    `wound` TEXT NOT NULL,
    `showsUpAs` TEXT NOT NULL,

    UNIQUE INDEX `archetype_reveals_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tarot_themes` (
    `id` VARCHAR(191) NOT NULL,
    `themeName` VARCHAR(191) NOT NULL,
    `message` TEXT NOT NULL,
    `cardNames` JSON NULL,

    UNIQUE INDEX `tarot_themes_themeName_key`(`themeName`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `chart_predictions` (
    `id` VARCHAR(191) NOT NULL,
    `placementType` VARCHAR(191) NOT NULL,
    `sign` VARCHAR(191) NOT NULL,
    `predictionText` TEXT NOT NULL,

    UNIQUE INDEX `chart_predictions_placementType_sign_key`(`placementType`, `sign`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pattern_questions` (
    `id` VARCHAR(191) NOT NULL,
    `questionId` VARCHAR(191) NOT NULL,
    `questionText` TEXT NOT NULL,
    `dimension` VARCHAR(191) NOT NULL,
    `options` JSON NOT NULL,

    UNIQUE INDEX `pattern_questions_questionId_key`(`questionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pattern_scorings` (
    `id` VARCHAR(191) NOT NULL,
    `questionId` VARCHAR(191) NOT NULL,
    `answer` VARCHAR(191) NOT NULL,
    `dimension` VARCHAR(191) NOT NULL,
    `dimensionValue` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `pattern_scorings_questionId_answer_key`(`questionId`, `answer`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pattern_profiles` (
    `id` VARCHAR(191) NOT NULL,
    `profileName` VARCHAR(191) NOT NULL,
    `nsMatch` VARCHAR(191) NOT NULL,
    `relMatch` VARCHAR(191) NOT NULL,
    `childhoodMatch` VARCHAR(191) NOT NULL,
    `profileText` TEXT NOT NULL,

    UNIQUE INDEX `pattern_profiles_profileName_key`(`profileName`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `reels` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `creatorName` VARCHAR(191) NOT NULL,
    `creatorHandle` VARCHAR(191) NULL,
    `muxAssetId` VARCHAR(191) NOT NULL,
    `healingModality` VARCHAR(191) NOT NULL,
    `profileTags` JSON NULL,
    `chakraTag` VARCHAR(191) NULL,
    `durationSeconds` INTEGER NOT NULL,
    `isPublished` BOOLEAN NOT NULL DEFAULT false,
    `publishedAt` DATETIME(3) NULL,
    `approvedBy` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `content_views` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NULL,
    `contentType` VARCHAR(191) NOT NULL,
    `contentId` VARCHAR(191) NOT NULL,
    `viewedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `completionPercent` DOUBLE NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cosmic_notes` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `body` TEXT NOT NULL,
    `weekOf` DATE NOT NULL,
    `isPublished` BOOLEAN NOT NULL DEFAULT false,
    `publishedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `daily_check_ins` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `date` DATE NOT NULL,
    `consciousThoughts` TEXT NULL,
    `gratitude` TEXT NULL,
    `affirmationsDone` BOOLEAN NOT NULL DEFAULT false,
    `routinesDone` BOOLEAN NOT NULL DEFAULT false,
    `habitNote` TEXT NULL,
    `beliefNote` TEXT NULL,
    `journalNote` TEXT NULL,
    `emotions` JSON NULL,
    `oneChange` TEXT NULL,
    `appreciation` TEXT NULL,
    `completedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `daily_check_ins_userId_date_idx`(`userId`, `date`),
    UNIQUE INDEX `daily_check_ins_userId_date_key`(`userId`, `date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `client_homework` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'assigned',
    `assignedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `dueAt` DATETIME(3) NULL,
    `submissionText` TEXT NULL,
    `submissionUrl` VARCHAR(191) NULL,
    `submittedAt` DATETIME(3) NULL,
    `reviewNote` TEXT NULL,
    `reviewedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `client_homework_userId_status_idx`(`userId`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `community_circles` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `description` TEXT NOT NULL,
    `iconUrl` VARCHAR(191) NULL,
    `coverImageUrl` VARCHAR(191) NULL,
    `isPrivate` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `community_circles_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `circle_members` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `circleId` VARCHAR(191) NOT NULL,
    `joinedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `circle_members_userId_circleId_key`(`userId`, `circleId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `circle_posts` (
    `id` VARCHAR(191) NOT NULL,
    `circleId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NULL,
    `content` TEXT NOT NULL,
    `mediaUrls` JSON NULL,
    `likesCount` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `circle_posts_circleId_createdAt_idx`(`circleId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `circle_comments` (
    `id` VARCHAR(191) NOT NULL,
    `postId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `content` TEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `circle_comments_postId_createdAt_idx`(`postId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `webhook_event_logs` (
    `id` VARCHAR(191) NOT NULL,
    `gateway` VARCHAR(191) NOT NULL,
    `eventId` VARCHAR(191) NOT NULL,
    `eventType` VARCHAR(191) NOT NULL,
    `payload` JSON NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'PROCESSED',
    `processedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `webhook_event_logs_eventId_key`(`eventId`),
    INDEX `webhook_event_logs_gateway_eventId_idx`(`gateway`, `eventId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pre_session_briefs` (
    `id` VARCHAR(191) NOT NULL,
    `bookingId` VARCHAR(191) NULL,
    `orderId` VARCHAR(191) NULL,
    `userId` VARCHAR(191) NOT NULL,
    `practitionerName` VARCHAR(191) NOT NULL,
    `serviceType` VARCHAR(191) NOT NULL,
    `astrologicalSummary` JSON NOT NULL,
    `somaticSummary` JSON NOT NULL,
    `clientIntakeSummary` JSON NOT NULL,
    `sessionFocusThemes` JSON NULL,
    `recommendedRemedies` JSON NULL,
    `googleCalendarEventId` VARCHAR(191) NULL,
    `isDelivered` BOOLEAN NOT NULL DEFAULT false,
    `deliveredAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `pre_session_briefs_bookingId_key`(`bookingId`),
    INDEX `pre_session_briefs_userId_idx`(`userId`),
    INDEX `pre_session_briefs_practitionerName_idx`(`practitionerName`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `content_buckets` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `modality` VARCHAR(191) NOT NULL,
    `nervousState` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `targetState` VARCHAR(191) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `content_buckets_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bucket_items` (
    `id` VARCHAR(191) NOT NULL,
    `bucketId` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NULL,
    `modality` VARCHAR(191) NULL,
    `nervousState` VARCHAR(191) NULL,
    `chakra` VARCHAR(191) NULL,
    `archetype` VARCHAR(191) NULL,
    `moonSign` VARCHAR(191) NULL,
    `durationMinutes` INTEGER NOT NULL DEFAULT 3,
    `durationSec` INTEGER NOT NULL DEFAULT 180,
    `frequencyHz` INTEGER NULL,
    `frequencyName` VARCHAR(191) NULL,
    `audioUrl` VARCHAR(191) NULL,
    `audioKey` VARCHAR(191) NULL,
    `instruction` TEXT NOT NULL,
    `affirmation` TEXT NULL,
    `cbtReframe` TEXT NULL,
    `microHabit` TEXT NULL,
    `contraindications` TEXT NULL,
    `ayushComplianceNotice` TEXT NULL,
    `metadata` JSON NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `bucket_items_slug_key`(`slug`),
    INDEX `bucket_items_bucketId_isActive_idx`(`bucketId`, `isActive`),
    INDEX `bucket_items_chakra_archetype_nervousState_idx`(`chakra`, `archetype`, `nervousState`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sanctuary_routine_items` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NULL,
    `updatedByCoachId` VARCHAR(191) NULL,
    `period` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `timeLabel` VARCHAR(191) NOT NULL,
    `description` TEXT NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `sanctuary_routine_items_userId_isActive_idx`(`userId`, `isActive`),
    INDEX `sanctuary_routine_items_period_sortOrder_idx`(`period`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sanctuary_routine_completions` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `routineItemId` VARCHAR(191) NOT NULL,
    `dateKey` VARCHAR(191) NOT NULL,
    `completedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `sanctuary_routine_completions_userId_dateKey_idx`(`userId`, `dateKey`),
    UNIQUE INDEX `sanctuary_routine_completions_userId_routineItemId_dateKey_key`(`userId`, `routineItemId`, `dateKey`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sanctuary_food_guides` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NULL,
    `updatedByCoachId` VARCHAR(191) NULL,
    `dosha` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `subtitle` TEXT NULL,
    `favorItems` JSON NULL,
    `avoidItems` JSON NULL,
    `guidelines` JSON NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `sanctuary_food_guides_userId_isActive_idx`(`userId`, `isActive`),
    INDEX `sanctuary_food_guides_dosha_sortOrder_idx`(`dosha`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sanctuary_resources` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NULL,
    `updatedByCoachId` VARCHAR(191) NULL,
    `type` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `category` VARCHAR(191) NOT NULL,
    `description` TEXT NOT NULL,
    `durationLabel` VARCHAR(191) NOT NULL,
    `chakraTag` VARCHAR(191) NULL,
    `mediaUrl` TEXT NULL,
    `contentBody` LONGTEXT NULL,
    `isPublished` BOOLEAN NOT NULL DEFAULT true,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `sanctuary_resources_isPublished_type_idx`(`isPublished`, `type`),
    INDEX `sanctuary_resources_userId_idx`(`userId`),
    INDEX `sanctuary_resources_chakraTag_idx`(`chakraTag`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `client_profiles` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `primaryDosha` VARCHAR(191) NULL,
    `nervousSystemBaseline` VARCHAR(191) NULL,
    `healingGoals` TEXT NULL,
    `intakeNotes` TEXT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'active',
    `onboardedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `client_profiles_userId_key`(`userId`),
    INDEX `client_profiles_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `client_coach_assignments` (
    `id` VARCHAR(191) NOT NULL,
    `clientId` VARCHAR(191) NOT NULL,
    `practitionerId` VARCHAR(191) NOT NULL,
    `role` VARCHAR(191) NOT NULL DEFAULT 'primary',
    `status` VARCHAR(191) NOT NULL DEFAULT 'active',
    `isPrimary` BOOLEAN NOT NULL DEFAULT true,
    `notes` TEXT NULL,
    `assignedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `client_coach_assignments_practitionerId_status_idx`(`practitionerId`, `status`),
    INDEX `client_coach_assignments_clientId_status_idx`(`clientId`, `status`),
    UNIQUE INDEX `client_coach_assignments_clientId_practitionerId_key`(`clientId`, `practitionerId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_lifecycle_summaries` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `joinedAt` DATETIME(3) NOT NULL,
    `firstSeenAt` DATETIME(3) NULL,
    `firstActiveAt` DATETIME(3) NULL,
    `lastActiveAt` DATETIME(3) NULL,
    `activeSpanDays` INTEGER NOT NULL DEFAULT 0,
    `tenureDays` INTEGER NOT NULL DEFAULT 0,
    `activeEpisodeCount` INTEGER NOT NULL DEFAULT 0,
    `longestDormancyDays` INTEGER NOT NULL DEFAULT 0,
    `currentStatus` VARCHAR(191) NOT NULL DEFAULT 'active',
    `totalOrdersCount` INTEGER NOT NULL DEFAULT 0,
    `totalBookingsCount` INTEGER NOT NULL DEFAULT 0,
    `totalSubscriptionsCount` INTEGER NOT NULL DEFAULT 0,
    `totalCoursesCount` INTEGER NOT NULL DEFAULT 0,
    `lifetimeRevenueINR` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `lifetimeRevenueCents` INTEGER NOT NULL DEFAULT 0,
    `refundedINR` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `netLtvINR` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `ltv1YrINR` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `ltv3YrINR` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `ltv5YrINR` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `firstUtmSource` VARCHAR(191) NULL,
    `firstUtmMedium` VARCHAR(191) NULL,
    `firstUtmCampaign` VARCHAR(191) NULL,
    `firstLandingPath` VARCHAR(191) NULL,
    `firstReferrer` TEXT NULL,
    `firstTrafficChannel` VARCHAR(191) NULL,
    `lastUtmSource` VARCHAR(191) NULL,
    `lastUtmMedium` VARCHAR(191) NULL,
    `lastUtmCampaign` VARCHAR(191) NULL,
    `baselineProgressScore` DOUBLE NULL,
    `latestProgressScore` DOUBLE NULL,
    `progressDelta` DOUBLE NULL,
    `updatedAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `user_lifecycle_summaries_userId_key`(`userId`),
    INDEX `user_lifecycle_summaries_currentStatus_lastActiveAt_idx`(`currentStatus`, `lastActiveAt`),
    INDEX `user_lifecycle_summaries_netLtvINR_idx`(`netLtvINR`),
    INDEX `user_lifecycle_summaries_activeEpisodeCount_idx`(`activeEpisodeCount`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_active_episodes` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `episodeNumber` INTEGER NOT NULL,
    `startedAt` DATETIME(3) NOT NULL,
    `endedAt` DATETIME(3) NOT NULL,
    `durationDays` INTEGER NOT NULL DEFAULT 1,
    `gapFromPrevDays` INTEGER NULL,
    `triggerSource` VARCHAR(191) NULL,
    `revenueINR` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `actionsCount` INTEGER NOT NULL DEFAULT 1,
    `startProgressScore` DOUBLE NULL,
    `endProgressScore` DOUBLE NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `user_active_episodes_userId_startedAt_idx`(`userId`, `startedAt`),
    UNIQUE INDEX `user_active_episodes_userId_episodeNumber_key`(`userId`, `episodeNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_revenue_ledger` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `episodeId` VARCHAR(191) NULL,
    `sourceType` VARCHAR(191) NOT NULL,
    `sourceId` VARCHAR(191) NOT NULL,
    `amountINR` DECIMAL(12, 2) NOT NULL,
    `amountCents` INTEGER NOT NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'INR',
    `occurredAt` DATETIME(3) NOT NULL,
    `yearsSinceJoin` DOUBLE NOT NULL DEFAULT 0,
    `metadata` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `user_revenue_ledger_userId_occurredAt_idx`(`userId`, `occurredAt`),
    INDEX `user_revenue_ledger_episodeId_idx`(`episodeId`),
    UNIQUE INDEX `user_revenue_ledger_sourceType_sourceId_key`(`sourceType`, `sourceId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_sessions` (
    `id` VARCHAR(191) NOT NULL,
    `sessionId` VARCHAR(191) NOT NULL,
    `anonymousId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NULL,
    `ipAddress` VARCHAR(191) NULL,
    `userAgent` TEXT NULL,
    `deviceType` VARCHAR(191) NULL,
    `browser` VARCHAR(191) NULL,
    `os` VARCHAR(191) NULL,
    `country` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `landingPath` VARCHAR(191) NULL,
    `referrer` TEXT NULL,
    `utmSource` VARCHAR(191) NULL,
    `utmMedium` VARCHAR(191) NULL,
    `utmCampaign` VARCHAR(191) NULL,
    `utmTerm` VARCHAR(191) NULL,
    `utmContent` VARCHAR(191) NULL,
    `utmId` VARCHAR(191) NULL,
    `fbclid` VARCHAR(191) NULL,
    `gclid` VARCHAR(191) NULL,
    `ttclid` VARCHAR(191) NULL,
    `msclkid` VARCHAR(191) NULL,
    `fbp` VARCHAR(191) NULL,
    `fbc` VARCHAR(191) NULL,
    `gaClientId` VARCHAR(191) NULL,
    `trafficChannel` VARCHAR(191) NULL,
    `pageViewsCount` INTEGER NOT NULL DEFAULT 0,
    `eventsCount` INTEGER NOT NULL DEFAULT 0,
    `startedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `lastSeenAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `user_sessions_sessionId_key`(`sessionId`),
    INDEX `user_sessions_anonymousId_startedAt_idx`(`anonymousId`, `startedAt`),
    INDEX `user_sessions_ipAddress_startedAt_idx`(`ipAddress`, `startedAt`),
    INDEX `user_sessions_userId_lastSeenAt_idx`(`userId`, `lastSeenAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `page_views` (
    `id` VARCHAR(191) NOT NULL,
    `sessionId` VARCHAR(191) NULL,
    `anonymousId` VARCHAR(191) NULL,
    `userId` VARCHAR(191) NULL,
    `path` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NULL,
    `referrer` TEXT NULL,
    `ipAddress` VARCHAR(191) NULL,
    `scrollDepthPct` INTEGER NOT NULL DEFAULT 0,
    `dwellMs` INTEGER NOT NULL DEFAULT 0,
    `clicksCount` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `page_views_userId_createdAt_idx`(`userId`, `createdAt`),
    INDEX `page_views_anonymousId_createdAt_idx`(`anonymousId`, `createdAt`),
    INDEX `page_views_ipAddress_createdAt_idx`(`ipAddress`, `createdAt`),
    INDEX `page_views_path_createdAt_idx`(`path`, `createdAt`),
    INDEX `page_views_sessionId_idx`(`sessionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_devices` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `deviceFingerprint` VARCHAR(191) NOT NULL,
    `deviceName` VARCHAR(191) NULL,
    `deviceType` VARCHAR(191) NULL,
    `browser` VARCHAR(191) NULL,
    `os` VARCHAR(191) NULL,
    `userAgent` TEXT NULL,
    `lastIpAddress` VARCHAR(191) NULL,
    `firstSeenAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `lastSeenAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `loginCount` INTEGER NOT NULL DEFAULT 1,
    `isTrusted` BOOLEAN NOT NULL DEFAULT true,

    INDEX `user_devices_userId_lastSeenAt_idx`(`userId`, `lastSeenAt`),
    INDEX `user_devices_lastIpAddress_idx`(`lastIpAddress`),
    UNIQUE INDEX `user_devices_userId_deviceFingerprint_key`(`userId`, `deviceFingerprint`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `site_pages` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `seoTitle` VARCHAR(191) NULL,
    `seoDescription` TEXT NULL,
    `ogImageUrl` TEXT NULL,
    `isPublished` BOOLEAN NOT NULL DEFAULT true,
    `updatedBy` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `site_pages_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `page_sections` (
    `id` VARCHAR(191) NOT NULL,
    `pageId` VARCHAR(191) NOT NULL,
    `sectionKey` VARCHAR(191) NOT NULL,
    `heading` VARCHAR(191) NULL,
    `subheading` TEXT NULL,
    `bodyText` LONGTEXT NULL,
    `ctaLabel` VARCHAR(191) NULL,
    `ctaHref` VARCHAR(191) NULL,
    `imageUrl` TEXT NULL,
    `videoUrl` TEXT NULL,
    `mediaJson` JSON NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `isVisible` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `page_sections_pageId_sortOrder_idx`(`pageId`, `sortOrder`),
    UNIQUE INDEX `page_sections_pageId_sectionKey_key`(`pageId`, `sectionKey`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `site_facts` (
    `id` VARCHAR(191) NOT NULL,
    `pageId` VARCHAR(191) NULL,
    `factKey` VARCHAR(191) NOT NULL,
    `label` VARCHAR(191) NOT NULL,
    `value` VARCHAR(191) NOT NULL,
    `unit` VARCHAR(191) NULL,
    `description` TEXT NULL,
    `category` VARCHAR(191) NOT NULL DEFAULT 'general',
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `site_facts_factKey_key`(`factKey`),
    INDEX `site_facts_pageId_sortOrder_idx`(`pageId`, `sortOrder`),
    INDEX `site_facts_category_isActive_idx`(`category`, `isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `media_assets` (
    `id` VARCHAR(191) NOT NULL,
    `key` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `type` VARCHAR(191) NOT NULL,
    `url` TEXT NOT NULL,
    `altText` VARCHAR(191) NULL,
    `mimeType` VARCHAR(191) NULL,
    `width` INTEGER NULL,
    `height` INTEGER NULL,
    `durationSec` INTEGER NULL,
    `folder` VARCHAR(191) NOT NULL DEFAULT 'general',
    `uploadedBy` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `media_assets_key_key`(`key`),
    INDEX `media_assets_type_folder_idx`(`type`, `folder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `leads` (
    `id` VARCHAR(191) NOT NULL,
    `externalId` VARCHAR(191) NULL,
    `leadType` VARCHAR(191) NOT NULL DEFAULT 'lead_magnet',
    `status` VARCHAR(191) NOT NULL DEFAULT 'submitted',
    `name` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `whatsapp` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `goal` VARCHAR(191) NULL,
    `concerns` JSON NULL,
    `message` TEXT NULL,
    `tool` VARCHAR(191) NULL,
    `result` TEXT NULL,
    `source` VARCHAR(191) NULL,
    `pagePath` VARCHAR(191) NULL,
    `landingPath` VARCHAR(191) NULL,
    `utmSource` VARCHAR(191) NULL,
    `utmMedium` VARCHAR(191) NULL,
    `utmCampaign` VARCHAR(191) NULL,
    `utmTerm` VARCHAR(191) NULL,
    `utmContent` VARCHAR(191) NULL,
    `utmId` VARCHAR(191) NULL,
    `fbclid` VARCHAR(191) NULL,
    `gclid` VARCHAR(191) NULL,
    `ttclid` VARCHAR(191) NULL,
    `msclkid` VARCHAR(191) NULL,
    `fbp` VARCHAR(191) NULL,
    `fbc` VARCHAR(191) NULL,
    `gaClientId` VARCHAR(191) NULL,
    `referrer` TEXT NULL,
    `trafficChannel` VARCHAR(191) NULL,
    `anonymousId` VARCHAR(191) NULL,
    `sessionId` VARCHAR(191) NULL,
    `ipAddress` VARCHAR(191) NULL,
    `userAgent` TEXT NULL,
    `convertedUserId` VARCHAR(191) NULL,
    `convertedAt` DATETIME(3) NULL,
    `firstOrderId` INTEGER NULL,
    `formData` JSON NULL,
    `metadata` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `leads_externalId_key`(`externalId`),
    INDEX `leads_email_createdAt_idx`(`email`, `createdAt`),
    INDEX `leads_phone_idx`(`phone`),
    INDEX `leads_status_leadType_createdAt_idx`(`status`, `leadType`, `createdAt`),
    INDEX `leads_anonymousId_idx`(`anonymousId`),
    INDEX `leads_convertedUserId_idx`(`convertedUserId`),
    INDEX `leads_trafficChannel_utmSource_idx`(`trafficChannel`, `utmSource`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `crm_message_logs` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NULL,
    `leadId` VARCHAR(191) NULL,
    `orderId` INTEGER NULL,
    `channel` VARCHAR(191) NOT NULL,
    `direction` VARCHAR(191) NOT NULL DEFAULT 'outbound',
    `recipient` VARCHAR(191) NOT NULL,
    `subject` VARCHAR(191) NULL,
    `body` TEXT NOT NULL,
    `templateKey` VARCHAR(191) NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'sent',
    `providerMessageId` VARCHAR(191) NULL,
    `sentBy` VARCHAR(191) NULL,
    `metadata` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `crm_message_logs_userId_createdAt_idx`(`userId`, `createdAt`),
    INDEX `crm_message_logs_leadId_createdAt_idx`(`leadId`, `createdAt`),
    INDEX `crm_message_logs_channel_status_idx`(`channel`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `order_fulfillment_logs` (
    `id` VARCHAR(191) NOT NULL,
    `orderId` INTEGER NOT NULL,
    `stage` VARCHAR(191) NOT NULL,
    `carrier` VARCHAR(191) NULL,
    `trackingNumber` VARCHAR(191) NULL,
    `note` TEXT NULL,
    `updatedBy` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `order_fulfillment_logs_orderId_createdAt_idx`(`orderId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `accounts` ADD CONSTRAINT `accounts_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sessions` ADD CONSTRAINT `sessions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `profiles` ADD CONSTRAINT `profiles_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `course_modules` ADD CONSTRAINT `course_modules_courseId_fkey` FOREIGN KEY (`courseId`) REFERENCES `courses`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `course_lessons` ADD CONSTRAINT `course_lessons_moduleId_fkey` FOREIGN KEY (`moduleId`) REFERENCES `course_modules`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `lesson_reflections` ADD CONSTRAINT `lesson_reflections_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `lesson_reflections` ADD CONSTRAINT `lesson_reflections_lessonId_fkey` FOREIGN KEY (`lessonId`) REFERENCES `course_lessons`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `lesson_progress` ADD CONSTRAINT `lesson_progress_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `lesson_progress` ADD CONSTRAINT `lesson_progress_lessonId_fkey` FOREIGN KEY (`lessonId`) REFERENCES `course_lessons`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `course_enrollments` ADD CONSTRAINT `course_enrollments_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `course_enrollments` ADD CONSTRAINT `course_enrollments_courseId_fkey` FOREIGN KEY (`courseId`) REFERENCES `courses`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `course_quizzes` ADD CONSTRAINT `course_quizzes_moduleId_fkey` FOREIGN KEY (`moduleId`) REFERENCES `course_modules`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quiz_submissions` ADD CONSTRAINT `quiz_submissions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quiz_submissions` ADD CONSTRAINT `quiz_submissions_quizId_fkey` FOREIGN KEY (`quizId`) REFERENCES `course_quizzes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `course_certificates` ADD CONSTRAINT `course_certificates_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `course_certificates` ADD CONSTRAINT `course_certificates_courseId_fkey` FOREIGN KEY (`courseId`) REFERENCES `courses`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `course_reviews` ADD CONSTRAINT `course_reviews_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `course_reviews` ADD CONSTRAINT `course_reviews_courseId_fkey` FOREIGN KEY (`courseId`) REFERENCES `courses`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `orders` ADD CONSTRAINT `orders_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `practitioner_profiles` ADD CONSTRAINT `practitioner_profiles_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `service_offerings` ADD CONSTRAINT `service_offerings_practitionerId_fkey` FOREIGN KEY (`practitionerId`) REFERENCES `practitioner_profiles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `service_bookings` ADD CONSTRAINT `service_bookings_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `service_bookings` ADD CONSTRAINT `service_bookings_serviceOfferingId_fkey` FOREIGN KEY (`serviceOfferingId`) REFERENCES `service_offerings`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `consents` ADD CONSTRAINT `consents_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `events` ADD CONSTRAINT `events_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `journals` ADD CONSTRAINT `journals_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `daily_dose_completions` ADD CONSTRAINT `daily_dose_completions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `daily_dose_completions` ADD CONSTRAINT `daily_dose_completions_doseId_fkey` FOREIGN KEY (`doseId`) REFERENCES `daily_doses`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `progress_snapshots` ADD CONSTRAINT `progress_snapshots_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `achievements` ADD CONSTRAINT `achievements_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `health_syncs` ADD CONSTRAINT `health_syncs_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `health_metrics` ADD CONSTRAINT `health_metrics_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `daily_dose_overrides` ADD CONSTRAINT `daily_dose_overrides_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `daily_dose_deliveries` ADD CONSTRAINT `daily_dose_deliveries_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_portal_data` ADD CONSTRAINT `user_portal_data_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `interaction_telemetry` ADD CONSTRAINT `interaction_telemetry_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bookings` ADD CONSTRAINT `bookings_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `therapy_sessions` ADD CONSTRAINT `therapy_sessions_bookingId_fkey` FOREIGN KEY (`bookingId`) REFERENCES `bookings`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `therapy_sessions` ADD CONSTRAINT `therapy_sessions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `packages` ADD CONSTRAINT `packages_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `community_members` ADD CONSTRAINT `community_members_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `subscriptions` ADD CONSTRAINT `subscriptions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `live_circle_rsvps` ADD CONSTRAINT `live_circle_rsvps_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `live_circle_rsvps` ADD CONSTRAINT `live_circle_rsvps_circleId_fkey` FOREIGN KEY (`circleId`) REFERENCES `live_circles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `challenge_participations` ADD CONSTRAINT `challenge_participations_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `challenge_participations` ADD CONSTRAINT `challenge_participations_challengeId_fkey` FOREIGN KEY (`challengeId`) REFERENCES `challenges`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `content_views` ADD CONSTRAINT `content_views_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `daily_check_ins` ADD CONSTRAINT `daily_check_ins_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `client_homework` ADD CONSTRAINT `client_homework_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `circle_members` ADD CONSTRAINT `circle_members_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `circle_members` ADD CONSTRAINT `circle_members_circleId_fkey` FOREIGN KEY (`circleId`) REFERENCES `community_circles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `circle_posts` ADD CONSTRAINT `circle_posts_circleId_fkey` FOREIGN KEY (`circleId`) REFERENCES `community_circles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `circle_posts` ADD CONSTRAINT `circle_posts_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `circle_comments` ADD CONSTRAINT `circle_comments_postId_fkey` FOREIGN KEY (`postId`) REFERENCES `circle_posts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `circle_comments` ADD CONSTRAINT `circle_comments_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pre_session_briefs` ADD CONSTRAINT `pre_session_briefs_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bucket_items` ADD CONSTRAINT `bucket_items_bucketId_fkey` FOREIGN KEY (`bucketId`) REFERENCES `content_buckets`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sanctuary_routine_items` ADD CONSTRAINT `sanctuary_routine_items_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sanctuary_routine_completions` ADD CONSTRAINT `sanctuary_routine_completions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sanctuary_routine_completions` ADD CONSTRAINT `sanctuary_routine_completions_routineItemId_fkey` FOREIGN KEY (`routineItemId`) REFERENCES `sanctuary_routine_items`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sanctuary_food_guides` ADD CONSTRAINT `sanctuary_food_guides_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sanctuary_resources` ADD CONSTRAINT `sanctuary_resources_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `client_profiles` ADD CONSTRAINT `client_profiles_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `client_coach_assignments` ADD CONSTRAINT `client_coach_assignments_clientId_fkey` FOREIGN KEY (`clientId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `client_coach_assignments` ADD CONSTRAINT `client_coach_assignments_practitionerId_fkey` FOREIGN KEY (`practitionerId`) REFERENCES `practitioner_profiles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_lifecycle_summaries` ADD CONSTRAINT `user_lifecycle_summaries_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_active_episodes` ADD CONSTRAINT `user_active_episodes_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_revenue_ledger` ADD CONSTRAINT `user_revenue_ledger_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_revenue_ledger` ADD CONSTRAINT `user_revenue_ledger_episodeId_fkey` FOREIGN KEY (`episodeId`) REFERENCES `user_active_episodes`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_sessions` ADD CONSTRAINT `user_sessions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `page_views` ADD CONSTRAINT `page_views_sessionId_fkey` FOREIGN KEY (`sessionId`) REFERENCES `user_sessions`(`sessionId`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `page_views` ADD CONSTRAINT `page_views_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_devices` ADD CONSTRAINT `user_devices_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `page_sections` ADD CONSTRAINT `page_sections_pageId_fkey` FOREIGN KEY (`pageId`) REFERENCES `site_pages`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `site_facts` ADD CONSTRAINT `site_facts_pageId_fkey` FOREIGN KEY (`pageId`) REFERENCES `site_pages`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `leads` ADD CONSTRAINT `leads_convertedUserId_fkey` FOREIGN KEY (`convertedUserId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `crm_message_logs` ADD CONSTRAINT `crm_message_logs_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `crm_message_logs` ADD CONSTRAINT `crm_message_logs_leadId_fkey` FOREIGN KEY (`leadId`) REFERENCES `leads`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `order_fulfillment_logs` ADD CONSTRAINT `order_fulfillment_logs_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

