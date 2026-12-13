-- Posição de cada paciente na fila. A recepção pode mudar arrastando o nome.
ALTER TABLE "Paciente" ADD COLUMN "posicao" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- Quem já está esperando mantém a ordem de antes: prioritários primeiro, depois por chegada.
UPDATE "Paciente" AS p
SET "posicao" = o.n
FROM (
  SELECT "id", ROW_NUMBER() OVER (ORDER BY "prioridade" DESC, "criadoEm" ASC) AS n
  FROM "Paciente"
  WHERE "status" = 'AGUARDANDO'
) AS o
WHERE p."id" = o."id";

DROP INDEX "Paciente_status_prioridade_criadoEm_idx";

CREATE INDEX "Paciente_status_posicao_idx" ON "Paciente"("status", "posicao");
