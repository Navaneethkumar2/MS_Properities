ALTER TABLE "Plot"
ADD COLUMN "sizeSqYards" DECIMAL(12,2),
ADD COLUMN "pricePerSqYard" DECIMAL(14,2);

UPDATE "Plot" AS p
SET "sizeSqYards" = ROUND((p."length" * p."width") / 9, 2),
    "pricePerSqYard" = v."pricePerSqYard"
FROM "Venture" AS v
WHERE v."id" = p."ventureId";
