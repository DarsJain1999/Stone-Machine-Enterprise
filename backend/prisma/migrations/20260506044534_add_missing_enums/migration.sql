/*
  Warnings:

  - You are about to alter the column `status` on the `decorproject` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Enum(EnumId(1))`.
  - You are about to alter the column `category` on the `machinery` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Enum(EnumId(2))`.

*/
-- AlterTable
ALTER TABLE `decorproject` MODIFY `status` ENUM('ENQUIRY', 'PROCESSING', 'INSTALLING', 'COMPLETED', 'ON_HOLD', 'CANCELLED') NOT NULL DEFAULT 'ENQUIRY';

-- AlterTable
ALTER TABLE `machinery` MODIFY `category` ENUM('ROUTING', 'CUTTING', 'POLISHING', 'LOGISTICS', 'OTHER') NOT NULL DEFAULT 'OTHER';
