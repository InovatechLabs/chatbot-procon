UPDATE "InstitutionSettings"
SET "hours" = 'De segunda a sexta-feira, das 08h às 16h.',
    "version" = "version" + 1,
    "updatedAt" = CURRENT_TIMESTAMP
WHERE "id" = 'main' AND "hours" = 'consulte pelo telefone';
