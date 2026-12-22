-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_folder_items" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "folder_id" INTEGER NOT NULL,
    "assignment_id" INTEGER NOT NULL,
    CONSTRAINT "folder_items_folder_id_fkey" FOREIGN KEY ("folder_id") REFERENCES "folders" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "folder_items_assignment_id_fkey" FOREIGN KEY ("assignment_id") REFERENCES "assignments" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_folder_items" ("assignment_id", "folder_id", "id") SELECT "assignment_id", "folder_id", "id" FROM "folder_items";
DROP TABLE "folder_items";
ALTER TABLE "new_folder_items" RENAME TO "folder_items";
CREATE UNIQUE INDEX "folder_items_assignment_id_key" ON "folder_items"("assignment_id");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
