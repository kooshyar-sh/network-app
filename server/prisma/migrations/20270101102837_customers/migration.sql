-- AlterTable
ALTER TABLE `contact` ADD COLUMN `goal` ENUM('BUSINESS', 'CUSTOMER') NOT NULL DEFAULT 'BUSINESS',
    ADD COLUMN `repurchaseDays` SMALLINT UNSIGNED NULL,
    MODIFY `status` ENUM('LISTED', 'INVITED', 'PRESENTED', 'FOLLOW_UP', 'JOINED', 'NOT_NOW', 'REJECTED', 'CUSTOMER') NOT NULL DEFAULT 'LISTED';

-- AlterTable
ALTER TABLE `followup` ADD COLUMN `isRepurchase` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `meeting` MODIFY `result` ENUM('PENDING', 'JOINED', 'NEEDS_FOLLOW_UP', 'REJECTED', 'NO_SHOW', 'BOUGHT') NOT NULL DEFAULT 'PENDING';

-- CreateTable
CREATE TABLE `Purchase` (
    `id` CHAR(36) NOT NULL,
    `ownerId` CHAR(36) NOT NULL,
    `contactId` CHAR(36) NOT NULL,
    `items` VARCHAR(500) NOT NULL,
    `amount` INTEGER UNSIGNED NULL,
    `purchasedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    INDEX `Purchase_ownerId_purchasedAt_idx`(`ownerId`, `purchasedAt`),
    INDEX `Purchase_contactId_ownerId_idx`(`contactId`, `ownerId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `Contact_ownerId_goal_idx` ON `Contact`(`ownerId`, `goal`);

-- AddForeignKey
ALTER TABLE `Purchase` ADD CONSTRAINT `Purchase_ownerId_fkey` FOREIGN KEY (`ownerId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Purchase` ADD CONSTRAINT `Purchase_contactId_ownerId_fkey` FOREIGN KEY (`contactId`, `ownerId`) REFERENCES `Contact`(`id`, `ownerId`) ON DELETE RESTRICT ON UPDATE CASCADE;
