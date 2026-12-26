-- CreateTable
CREATE TABLE `User` (
    `id` CHAR(36) NOT NULL,
    `phone` VARCHAR(15) NOT NULL,
    `passwordHash` VARCHAR(191) NOT NULL,
    `fullName` VARCHAR(100) NOT NULL,
    `inviteCode` VARCHAR(12) NOT NULL,
    `sponsorId` CHAR(36) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `User_phone_key`(`phone`),
    UNIQUE INDEX `User_inviteCode_key`(`inviteCode`),
    INDEX `User_sponsorId_idx`(`sponsorId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Contact` (
    `id` CHAR(36) NOT NULL,
    `ownerId` CHAR(36) NOT NULL,
    `fullName` VARCHAR(100) NOT NULL,
    `phone` VARCHAR(15) NULL,
    `job` VARCHAR(100) NULL,
    `age` TINYINT UNSIGNED NULL,
    `relation` VARCHAR(50) NULL,
    `closeness` TINYINT UNSIGNED NOT NULL,
    `status` ENUM('LISTED', 'INVITED', 'PRESENTED', 'FOLLOW_UP', 'JOINED', 'NOT_NOW', 'REJECTED') NOT NULL DEFAULT 'LISTED',
    `notes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    INDEX `Contact_ownerId_updatedAt_idx`(`ownerId`, `updatedAt`),
    INDEX `Contact_ownerId_status_idx`(`ownerId`, `status`),
    UNIQUE INDEX `Contact_id_ownerId_key`(`id`, `ownerId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Invitation` (
    `id` CHAR(36) NOT NULL,
    `ownerId` CHAR(36) NOT NULL,
    `contactId` CHAR(36) NOT NULL,
    `round` SMALLINT UNSIGNED NOT NULL,
    `result` ENUM('PENDING', 'ACCEPTED', 'DECLINED', 'NO_ANSWER') NOT NULL DEFAULT 'PENDING',
    `invitedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    INDEX `Invitation_ownerId_updatedAt_idx`(`ownerId`, `updatedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Meeting` (
    `id` CHAR(36) NOT NULL,
    `ownerId` CHAR(36) NOT NULL,
    `contactId` CHAR(36) NOT NULL,
    `scheduledAt` DATETIME(3) NOT NULL,
    `result` ENUM('PENDING', 'JOINED', 'NEEDS_FOLLOW_UP', 'REJECTED', 'NO_SHOW') NOT NULL DEFAULT 'PENDING',
    `notes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    INDEX `Meeting_ownerId_updatedAt_idx`(`ownerId`, `updatedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `FollowUp` (
    `id` CHAR(36) NOT NULL,
    `ownerId` CHAR(36) NOT NULL,
    `contactId` CHAR(36) NOT NULL,
    `dueAt` DATETIME(3) NOT NULL,
    `scenario` TEXT NULL,
    `outcome` TEXT NULL,
    `doneAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    INDEX `FollowUp_ownerId_updatedAt_idx`(`ownerId`, `updatedAt`),
    INDEX `FollowUp_ownerId_dueAt_idx`(`ownerId`, `dueAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_sponsorId_fkey` FOREIGN KEY (`sponsorId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Contact` ADD CONSTRAINT `Contact_ownerId_fkey` FOREIGN KEY (`ownerId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Invitation` ADD CONSTRAINT `Invitation_ownerId_fkey` FOREIGN KEY (`ownerId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Invitation` ADD CONSTRAINT `Invitation_contactId_ownerId_fkey` FOREIGN KEY (`contactId`, `ownerId`) REFERENCES `Contact`(`id`, `ownerId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Meeting` ADD CONSTRAINT `Meeting_ownerId_fkey` FOREIGN KEY (`ownerId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Meeting` ADD CONSTRAINT `Meeting_contactId_ownerId_fkey` FOREIGN KEY (`contactId`, `ownerId`) REFERENCES `Contact`(`id`, `ownerId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `FollowUp` ADD CONSTRAINT `FollowUp_ownerId_fkey` FOREIGN KEY (`ownerId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `FollowUp` ADD CONSTRAINT `FollowUp_contactId_ownerId_fkey` FOREIGN KEY (`contactId`, `ownerId`) REFERENCES `Contact`(`id`, `ownerId`) ON DELETE RESTRICT ON UPDATE CASCADE;
