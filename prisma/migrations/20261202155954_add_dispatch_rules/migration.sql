-- CreateTable
CREATE TABLE "ExpedicaoRule" (
    "id" TEXT NOT NULL,
    "cepInicio" TEXT NOT NULL,
    "cepFInal" TEXT NOT NULL,
    "position" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "user_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ExpedicaoRule_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "ExpedicaoRule" ADD CONSTRAINT "ExpedicaoRule_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
