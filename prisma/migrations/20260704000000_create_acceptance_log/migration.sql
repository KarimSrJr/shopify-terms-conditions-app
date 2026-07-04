-- CreateTable
CREATE TABLE "AcceptanceLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT NOT NULL,
    "customerId" TEXT,
    "cartToken" TEXT,
    "orderId" TEXT,
    "orderName" TEXT,
    "accepted" BOOLEAN NOT NULL DEFAULT true,
    "agreementText" TEXT,
    "termsUrl" TEXT,
    "page" TEXT,
    "productIds" TEXT,
    "acceptedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE INDEX "AcceptanceLog_shop_idx" ON "AcceptanceLog"("shop");

-- CreateIndex
CREATE INDEX "AcceptanceLog_shop_acceptedAt_idx" ON "AcceptanceLog"("shop", "acceptedAt");
